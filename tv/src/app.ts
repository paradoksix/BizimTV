import { type ErrorCode, SourceError } from "../../src/core/errors.ts";
import type { Channel, Fetch, Source } from "../../src/core/types.ts";
import { connect, Library, streams, tvFetch } from "./library.ts";
import { actionOf, Navigator } from "./navigation.ts";
import { acknowledge, newDeviceKey } from "./pairing.ts";
import { fetchPicture, Light, Pictures } from "./pictures.ts";
import { samsung } from "./platform.ts";
import { Player, type PlayerState } from "./player.ts";
import { liveScreen } from "./screens/live.ts";
import { manualScreen } from "./screens/manual.ts";
import { pairingScreen } from "./screens/pairing.ts";
import { playerScreen } from "./screens/player.ts";
import { installTrial } from "./trial.ts";
import type { LiveList, SavedAccount } from "./types.ts";
import { indexedStore, type Store, Vault } from "./vault.ts";

const REFRESH_MS = 12 * 3_600_000;
const LINK_MS = 30_000;
/** Sağlayıcıya ulaşılamadıysa liste bu aralıkla yeniden denenir; TV açılırken ağ geç gelebilir. */
const RETRY_MS = 60_000;
/** TV uyanınca ağ hemen gelmez; en çok bu kadar beklenir. */
const WAKE_MS = 15_000;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const serverFetch: Fetch = (url, init) => fetch(url, init);

/** Depo açılamazsa uygulama yine çalışır; kayıt uygulama kapanınca gider. */
function memoryStore(): Store {
  const all = new Map<string, unknown>();
  return { get: async (key) => all.get(key), put: async (key, value) => void all.set(key, value), delete: async (key) => void all.delete(key) };
}

async function main(): Promise<void> {
  const platform = samsung();
  const root = document.getElementById("app")!;
  const vault = await Vault.open(indexedStore()).catch(() => Vault.open(memoryStore()));
  const pictures = new Pictures<ImageBitmap>(fetchPicture, (picture) => picture.close());
  const light = new Light(document.getElementById("isiklar")!);

  /** Kullanılan hesap. Yenisi gelince nesne de değişir; eskisinin geç biten işleri böyle ayrılır. */
  let account: { saved: SavedAccount; library?: Library; problem?: ErrorCode; busy: boolean } | undefined;
  let current: Channel | undefined;
  let state: PlayerState = { kind: "idle" };
  let resume = false;
  /** Uyanışta ağ beklenirken açılacak yayın; vazgeçilince boşalır. */
  let waking: Channel | undefined;
  let retrying: ReturnType<typeof setTimeout> | undefined;

  const navigator = new Navigator(root, () => {
    player.close();
    platform.exit();
  });

  // Yayın

  const player = new Player(platform.av, (next) => {
    const wasPlaying = state.kind === "playing";
    state = next;
    const playing = next.kind === "playing";
    document.body.classList.toggle("oynuyor", playing);
    if (playing !== wasPlaying) platform.screenSaver(!playing);
    full.state(next);
    if (!playing || !account || !current) return;
    const { saved, library } = account;
    const format = streams(saved.source, library!.account!, current, saved.format)[next.index]?.format;
    if (format && format !== saved.format) void keep(account, { format });
  });

  const full = playerScreen({
    pictures,
    light,
    single: () => account?.library?.account?.maxConnections === 1,
    onRetry: () => current && play(current),
    onLeave: () => navigator.back(),
    // Açılırken vazgeçildiyse yayın başlamasın; oynuyorsa listenin arkasında sürer.
    onHidden: () => {
      waking = undefined;
      if (state.kind !== "playing") player.close();
    },
  });

  function play(channel: Channel): void {
    if (!account?.library?.account) return;
    waking = undefined;
    current = channel;
    full.channel(channel);
    const { saved, library } = account;
    player.open(streams(saved.source, library.account!, channel, saved.format).map(({ url }) => url));
  }

  document.addEventListener("visibilitychange", async () => {
    if (document.hidden) {
      resume = state.kind === "playing" || state.kind === "opening" || waking !== undefined;
      waking = undefined;
      player.close();
      return;
    }
    if (!resume || !current) return;
    resume = false;
    const channel = (waking = current);
    full.channel(channel);
    full.state({ kind: "opening" });
    for (let waited = 0; waited < WAKE_MS && !platform.online(); waited += 200) await wait(200);
    // Beklerken başka kanal seçilmiş ya da vazgeçilmiş olabilir.
    if (waking === channel) play(channel);
  });

  // Hesap

  const live = liveScreen({
    view: () => ({
      ...(account?.library ? { categories: account.library.categories } : {}),
      ...(account?.library?.at ? { at: account.library.at } : {}),
      ...((account?.library?.problem ?? account?.problem) ? { problem: (account.library?.problem ?? account.problem)! } : {}),
      busy: account?.busy ?? false,
    }),
    pictures,
    light,
    playing: () => state.kind === "playing",
    onOpen: (channel) => {
      const same = current?.id === channel.id && state.kind === "playing";
      if (!same) play(channel);
      navigator.open(full);
    },
    onRetry: () => account && void refresh(account),
    onChangeAccount: () => navigator.open(pairing()),
  });

  /** Hesaba alan ekler. Bu arada hesap değiştiyse eskisi yenisinin üstüne yazılmaz. */
  async function keep(mine: NonNullable<typeof account>, change: Partial<SavedAccount>): Promise<void> {
    if (account !== mine) return;
    mine.saved = { ...mine.saved, ...change };
    await vault.write("hesap", mine.saved).catch(() => {});
  }

  function library(mine: NonNullable<typeof account>, saved: LiveList): Library {
    return new Library({
      source: mine.saved.source,
      saved,
      fetch: tvFetch,
      now: Date.now,
      save: async (list) => {
        if (account === mine) await vault.write("liste", list);
      },
      onChange: () => account === mine && live.update(),
    });
  }

  /** Listeyi yeniler. Hesap daha hiç okunamadıysa ilk bağlantıyı kurar. */
  async function refresh(mine: NonNullable<typeof account>): Promise<void> {
    if (mine.busy) return;
    mine.busy = true;
    clearTimeout(retrying);
    try {
      if (mine.library) {
        await mine.library.refresh();
        return;
      }
      delete mine.problem;
      live.update();
      const { source, list } = await connect(mine.saved.source, tvFetch, Date.now());
      if (account !== mine) return;
      await keep(mine, { source });
      mine.library = library(mine, list);
      await vault.write("liste", list).catch(() => {});
    } catch (error) {
      mine.problem = error instanceof SourceError ? error.code : "bad_response";
    } finally {
      mine.busy = false;
      if (account === mine) {
        live.update();
        if ((mine.library?.problem ?? mine.problem) === "unreachable") retrying = setTimeout(() => account === mine && void refresh(mine), RETRY_MS);
      }
    }
  }

  /** "Aldım" der; sunucuya ulaşılana kadar dener. Denmezse TV yedeğe bağlanmaz ve sayfa bunu sorun sayar. */
  async function link(mine: NonNullable<typeof account>): Promise<void> {
    while (account === mine && mine.saved.linked === undefined) {
      const linked = await acknowledge(SERVER, deviceKey, serverFetch);
      if (linked !== undefined) return keep(mine, { linked });
      await wait(LINK_MS);
    }
  }

  function start(saved: SavedAccount, list?: LiveList): void {
    player.close();
    current = undefined;
    const mine: NonNullable<typeof account> = (account = { saved, busy: false });
    if (list) mine.library = library(mine, list);
    live.update();
    navigator.replace(live);
    void refresh(mine);
    void link(mine);
  }

  /** Yeni hesap. Önce kasaya yazılır: uygulama o anda kapansa da hesap kaybolmaz. */
  async function accept(saved: SavedAccount): Promise<void> {
    // Eski hesabın listesi önce gider: arada kapanırsa yeni hesapla eski kanallar görünmesin.
    await vault.remove("liste").catch(() => {});
    await vault.write("hesap", saved);
    start(saved);
  }

  const pairing = (reason?: string) => pairingScreen({
    server: SERVER,
    deviceKey,
    model: platform.model(),
    fetch: serverFetch,
    onShown: () => light.off(),
    ...(reason ? { reason } : {}),
    onAccount: (source) => accept({ source }),
    onManual: () => navigator.open(manualScreen({
      // Depoya yazılamasa da yazılan hesap kullanılır.
      onAccount: (source: Source) => void accept({ source, linked: false }).catch(() => start({ source, linked: false })),
    })),
  });

  // Açılış

  if (TRIAL) installTrial({ press: (action) => navigator.press(action, false), source: () => account?.saved.source });

  document.addEventListener("keydown", (event) => {
    const action = actionOf(event.keyCode);
    if (!action) return;
    event.preventDefault();
    navigator.press(action, event.repeat);
  });

  const deviceKey = (await vault.read("cihaz")) ?? newDeviceKey();
  await vault.write("cihaz", deviceKey).catch(() => {});
  const saved = await vault.read("hesap");
  if (saved) start(saved, await vault.read("liste"));
  else navigator.replace(pairing(vault.lost ? "Kayıtlı bilgiler açılamadı, hesabı yeniden gönderin." : undefined));
  setInterval(() => account && void refresh(account), REFRESH_MS);
}

void main();
