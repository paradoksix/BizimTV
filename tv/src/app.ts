import { type ErrorCode, SourceError } from "../../src/core/errors.ts";
import type { Channel, Fetch, Kind, Source, Title } from "../../src/core/types.ts";
import { fileUrl, type Episode } from "../../src/core/library.ts";
import { Backup } from "./backup.ts";
import { Broadcast } from "./broadcast.ts";
import { reconnectingText, STALLED_TEXT } from "./messages.ts";
import { Film } from "./film.ts";
import { checkText, Guide } from "./guide.ts";
import { Journal, plainCode, type Where } from "./journal.ts";
import { COLORS, MAX_ORDER } from "./merge.ts";
import { placed, withAbsent } from "./layout.ts";
import { connect, Library, recorded, SECTIONS, streams, tvFetch } from "./library.ts";
import { actionOf, inField, KEYS, Navigator } from "./navigation.ts";
import { acknowledge, newDeviceKey, newProfileId } from "./pairing.ts";
import { fetchPicture, fetchPoster, Light, Pictures } from "./pictures.ts";
import { samsung } from "./platform.ts";
import { Profiles } from "./profiles.ts";
import type { Shape } from "./player.ts";
import { aboutScreen } from "./screens/about.ts";
import { categoryScreen } from "./screens/category.ts";
import { hasFocus, showCrash } from "./screens/crash.ts";
import { diagnosisScreen, type LastStream } from "./screens/diagnosis.ts";
import { groupsScreen } from "./screens/groups.ts";
import { filmScreen } from "./screens/film.ts";
import { homeScreen } from "./screens/home.ts";
import { type LiveView, liveScreen } from "./screens/live.ts";
import { manualScreen } from "./screens/manual.ts";
import type { Hint, Tabs } from "./screens/menu.ts";
import { pairingScreen } from "./screens/pairing.ts";
import { peopleScreen, personScreen } from "./screens/people.ts";
import { playerScreen } from "./screens/player.ts";
import { searchScreen } from "./screens/search.ts";
import type { Arranging } from "./screens/arranging.ts";
import { bufferSec, leadMs, needsLink, settingsScreen, shiftMin } from "./screens/settings.ts";
import { listed, shelvesScreen } from "./screens/shelves.ts";
import { POSTER, titleParts } from "./screens/poster.ts";
import { episodeName, titleScreen } from "./screens/title.ts";
import { choiceOf, preferred, recall, type Track } from "./tracks.ts";
import { installTrial, listenTo } from "./trial.ts";
import type { Archive, LiveList, Picked, Progress, SavedAccount, Section } from "./types.ts";
import { indexedStore, type Store, Vault } from "./vault.ts";
import { type Continued, findEpisode, isDone, type ListedTitle, nextEpisode, resumePoint, Viewer } from "./viewer.ts";
import { Zap } from "./zap.ts";

const REFRESH_MS = 12 * 3_600_000;
const LINK_MS = 30_000;
/** Sağlayıcıya ulaşılamadıysa liste bu aralıkla yeniden denenir; TV açılırken ağ geç gelebilir. */
const RETRY_MS = 60_000;
/** Okunamayan film ya da dizi listesi için. Bazı sağlayıcılarda bu liste hiç yoktur; sık sorulmaz. */
const ARCHIVE_RETRY_MS = 10 * 60_000;
const PROBE_TIMEOUT_MS = 5_000;
/** Yeni gelen hesapta ana sayfa yedeği en çok bu kadar bekler. */
const RESTORE_MS = 8_000;
/** Ana sayfaya ya da uygulamaya dönünce yedek en sık bu aralıkla yeniden okunur. */
const REREAD_MS = 5 * 60_000;
/** Her şey silinirken sunucudan ayrılma isteği en çok bu kadar beklenir. */
const UNLINK_MS = 4_000;
/** Oynamaya başlayan yayının teknik bilgisine bu kadar sonra bir kez daha bakılır. */
const SAMPLE_MS = 5_000;
/** Açılış bu kadarda bitmezse neden beklendiği yazılır. Kayıtlı listeyle TV'de 1,3 saniye sürüyordu. */
const STARTUP_SEC = 20;
/** Ekranda art arda bu kadar bakışta odak yoksa kumanda işe yaramıyordur: 2 saniye. */
const LOST_LOOKS = 4;
const LOOK_MS = 500;
/** Yeniden başladıktan sonra bu kadar geçmeden yine çökerse kayıtları silmek de önerilir. */
const AGAIN_MS = 60_000;
/** Kayıtların silinmesi en çok bu kadar beklenir; süren büyük bir yazış önce biter. */
const WIPE_MS = 15_000;
/** Çıkarken son değişikliğin gitmesi en çok bu kadar beklenir. */
const LEAVE_MS = 1_000;

const episodeText = (episode: Episode): string => [episodeName(episode), episode.title].filter(Boolean).join(" · ");
/** Ana sayfadaki yeni filmler. */
const FRESH = 20;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const serverFetch: Fetch = (url, init) => fetch(url, init);
/** Hata da olsa yanıt internetin olduğunu gösterir. Sağlayıcı yanıt vermeyince internetin olup olmadığı buradan anlaşılır. */
const probe = () => fetch(`${SERVER}/tv/yokla`, { cache: "no-store", signal: AbortSignal.timeout(PROBE_TIMEOUT_MS) }).then(() => true, () => false);

/** Depo açılamazsa uygulama yine çalışır; kayıt uygulama kapanınca gider. */
function memoryStore(): Store {
  const all = new Map<string, unknown>();
  return { get: async (key) => all.get(key), put: async (key, value) => void all.set(key, value), delete: async (key) => void all.delete(key), clear: async () => all.clear() };
}

/** Kasa ve içindekiler. Depo açılmazsa ekran boş kalmasın diye bellekteki boş bir kasayla sürülür (`temporary`). */
async function openVault() {
  const open = async (store: Store, temporary = false) => {
    const vault = await Vault.open(store);
    return { vault, temporary, known: { device: await vault.read("cihaz"), saved: await vault.read("hesap"), list: await vault.read("liste"), archive: await vault.read("arsiv"), viewer: await vault.read("izleyen"), settings: await vault.read("ayarlar"), shared: await vault.read("ortak"), parts: await vault.read("profiller"), active: await vault.read("acik"), journal: await vault.read("gunluk") } };
  };
  try {
    return await open(indexedStore());
  } catch {
    return open(memoryStore(), true);
  }
}

/** Uygulama yarıda kalsa da hata ekranının kullandıkları. */
const running: {
  vault?: Vault;
  /** Depo açılamadı; kasa bellektedir. */
  temporary?: boolean;
  journal?: Journal;
  /** Açık yayını kapatır. */
  quiet?(): void;
  /** Yayın bütün ekranda; odak olmaması olağandır. */
  watching?(): boolean;
  /** Odağı olan bir ekrana döner. */
  recover?(): void;
} = {};

/** TV'deki her şeyi siler. Başaramazsa ya da uzun sürerse hata verir; hesap sessizce TV'de kalmasın. */
async function wipe(): Promise<void> {
  const { vault, temporary } = running;
  const work = async () => {
    await vault?.clear();
    // Kasa bellekteyse asıl depo yerinde duruyordur.
    if (!vault || temporary) await indexedStore().clear();
  };
  await Promise.race([work(), wait(WIPE_MS).then(() => Promise.reject(new Error("süre")))]);
}

/** Hatanın yalnızca adı alınır; iletisi adres taşıyabilir. */
const nameOf = (error: unknown): string => plainCode((error as { name?: unknown } | null | undefined)?.name);

/** Hata ekranından yeniden başlatıldığı an. Yalnızca saattir; uygulama kapanınca silinir. */
const restartedAt = {
  read(): number {
    try {
      return Number(sessionStorage.getItem("yeniden"));
    } catch {
      return 0;
    }
  },
  write(at: number): void {
    try {
      sessionStorage.setItem("yeniden", String(at));
    } catch {
      // Yazılamazsa silme seçeneği çıkmaz; yeniden başlatma yine çalışır.
    }
  },
};

let crashed = false;

/** Uygulama sürdürülemiyor; boş ekran yerine nedeni görünür. */
function crash(code: string): void {
  if (crashed) return;
  crashed = true;
  const { vault, journal, quiet } = running;
  try {
    quiet?.();
  } catch {
    // Kapatılamayan yayın, hata ekranını engellemesin.
  }
  journal?.flush();
  showCrash({
    code,
    again: Date.now() - restartedAt.read() < AGAIN_MS,
    // Süren kayıtlar yarıda kalmasın; yavaş depo da yeniden başlatmayı engellemesin.
    onRestart: () => void Promise.race([vault?.settled, wait(LEAVE_MS)]).then(() => {
      restartedAt.write(Date.now());
      location.reload();
    }),
    onErase: wipe,
  });
}

let suspect = "NO_FOCUS";
let looking: ReturnType<typeof setInterval> | undefined;

/**
 * Bir hatadan ya da tuştan sonra ekranda odak kaldı mı diye bakar. Kalmadıysa önce ana sayfaya dönülür; o da
 * odaksızsa uygulama sürdürülemiyordur. `code`: o zaman yazılacak olan. Süren bakışı yeni hata ya da tuş ertelemez.
 */
function look(code = suspect): void {
  suspect = code;
  if (looking !== undefined || crashed) return;
  let empty = 0;
  let recovered = false;
  const stop = () => {
    clearInterval(looking);
    looking = undefined;
  };
  looking = setInterval(() => {
    if (document.hidden) return;
    if (hasFocus() || (running.watching?.() ?? true)) {
      suspect = "NO_FOCUS";
      return stop();
    }
    if (++empty < LOST_LOOKS) return;
    if (!recovered) {
      if (suspect === "NO_FOCUS") running.journal?.add("uygulama", suspect);
      [recovered, empty] = [true, 0];
      running.recover?.();
      return;
    }
    stop();
    crash(suspect);
  }, LOOK_MS);
}

/** Yakalanmamış hata. Uygulama çoğunlukla sürer; yalnızca günlüğe düşer. */
function stray(error: unknown): void {
  const code = nameOf(error);
  running.journal?.add("uygulama", code);
  look(code);
}

async function main(): Promise<void> {
  const platform = TRIAL ? listenTo(samsung()) : samsung();
  const root = document.getElementById("app")!;
  const { vault, known, temporary } = await openVault();
  const pictures = new Pictures(fetchPicture, ({ bitmap }) => bitmap.close());
  const posterPictures = new Pictures(fetchPoster, ({ bitmap }) => bitmap.close());
  const light = new Light(document.getElementById("isiklar")!);
  const journal = new Journal(known.journal, { now: Date.now, save: (all) => void vault.write("gunluk", all).catch(() => {}) });
  Object.assign(running, { vault, journal, temporary });
  let diagnosis: ReturnType<typeof diagnosisScreen> | undefined;

  /** Günlüğe düşer; tanılama açıksa orada da görünür. */
  function trouble(where: Where, code: string): void {
    journal.add(where, code);
    if (diagnosis && !diagnosis.el.hidden) diagnosis.update();
  }

  /** Kullanılan hesap. Yenisi gelince nesne de değişir; eskisinin geç biten işleri böyle ayrılır. */
  let account: { saved: SavedAccount; library?: Library; problem?: ErrorCode; busy: boolean; /** Film ve diziler okunuyor. */ reading?: boolean } | undefined;
  let retrying: ReturnType<typeof setTimeout> | undefined;
  let archiving: ReturnType<typeof setTimeout> | undefined;
  /** Ekranda kod var. O sırada "aldım" denirse sunucu o kodu bırakılmış sayar. */
  let pairingOpen = false;

  let saverOff = false;
  const names = platform.keys(KEYS);
  const has = (key: string) => [...names.values()].includes(key);

  const deviceKey = known.device ?? newDeviceKey();

  /** Oynayan filmin yeri yazılıyor; yedeğe seyrek gider. */
  let placing = false;
  /** Yeni gelen hesabın yedeği bekleniyor. */
  let restoring = false;
  let holding: ReturnType<typeof setTimeout> | undefined;

  /** Oynatma bitene kadar bekletilen işler. */
  let waiting: (() => void)[] = [];
  /** Yedeğin son okunduğu an. */
  let readAt = 0;
  const isIdle = () => film.state.kind === "idle" && broadcast.state.kind === "idle";
  /** Film kapanırken kalınan yer yazılır; iş ondan sonra sürer. */
  function settleWaiting(): void {
    queueMicrotask(() => {
      if (!isIdle()) return;
      const all = waiting;
      waiting = [];
      for (const go of all) go();
    });
  }

  const backup: Backup = new Backup({
    server: SERVER,
    deviceKey,
    fetch: serverFetch,
    now: Date.now,
    local: () => profiles.parts,
    idle: () => new Promise((resolve) => {
      waiting = [...waiting, resolve];
      settleWaiting();
    }),
    onRemote: (theirs, more) => profiles.absorb(theirs, more),
    onState: (state) => {
      if (state.kind === "refused") trouble("yedek", state.code);
      showOptions();
    },
  });

  const { shared, parts, active, viewer: oldViewer, settings: oldSettings } = known;
  const profiles = new Profiles({
    ...(shared ? { shared } : {}), ...(parts ? { parts } : {}), ...(active === undefined ? {} : { active }),
    ...(oldViewer ? { viewer: oldViewer } : {}), ...(oldSettings ? { settings: oldSettings } : {}),
  }, {
    now: Date.now,
    newId: newProfileId,
    save: (change) => {
      if (change.parts) void vault.write("profiller", change.parts).catch(() => {});
      if (change.shared) void vault.write("ortak", change.shared).catch(() => {});
      if (change.active !== undefined) void vault.write("acik", change.active).catch(() => {});
      backup.changed(placing);
    },
    onChange: () => {
      viewer.load(profiles.part);
      relayout();
      // Yedekten başka bir görüntü biçimi gelmiş olabilir.
      const { shape = "auto" } = profiles.settings;
      broadcast.shape(shape);
      film.shape(shape);
      reshift();
      refreshed();
      askWho();
    },
  });
  // Eski kayıtlar ancak yenileri yazılınca silinir.
  if (oldViewer || oldSettings) void Promise.all([vault.write("ortak", profiles.parts.shared), vault.write("profiller", profiles.parts.profiles)])
    .then(() => Promise.all([vault.remove("izleyen"), vault.remove("ayarlar")]))
    .catch(() => {});

  /** Yetişkin kategorileri en son açıktı. */
  let grown = profiles.layout.adult;

  const viewer = new Viewer(profiles.part, {
    now: Date.now,
    adult: () => profiles.layout.adult,
    save: (data) => profiles.keep(data),
    onChange: refreshed,
  });

  /** Öteki TV'de izlenenler görünsün. Oynarken okunmaz; son okuma yeniyse yinelenmez. */
  function reread(): void {
    if (!account || needsLink(backup.state) || !isIdle() || Date.now() - readAt < REREAD_MS) return;
    readAt = Date.now();
    void backup.start();
  }

  /** Kayıtları, listenin değişen bölümlerine yeniden bağlar. */
  function bind(source: Source, one: Library, sections: readonly Section[]): void {
    if (sections.includes("live")) viewer.bind(source, one.categories, one.hidden, one.adult);
    if (!sections.some((section) => section !== "live")) return;
    viewer.bindTitles([...one.shelves("movie"), ...one.shelves("series")], [...one.hiddenShelves("movie"), ...one.hiddenShelves("series")], [...one.adultShelves("movie"), ...one.adultShelves("series")]);
  }

  /** Kategori seçimi değişmiş olabilir: kullanıcı değiştirdi, profil değişti ya da yedek geldi. Yalnızca değişen bölüm yeniden kurulur. */
  function relayout(): void {
    const shut = grown && !profiles.layout.adult;
    grown = profiles.layout.adult;
    if (account?.library) {
      bind(account.saved.source, account.library, account.library.arrange(profiles.layout));
      if (broadcast.held && isShut(broadcast.held)) broadcast.close();
    }
    if (shut) leaveAdult();
  }

  /** Film kapalı bir yetişkin rafında. */
  const isShutTitle = ({ id }: Title): boolean =>
    account?.library?.adultShelves(id.startsWith("d") ? "series" : "movie").some(({ titles }) => titles.some((title) => title.id === id)) ?? false;

  /** Yetişkin kategorileri kapandı, belki öteki TV'den. Kapanmadan açılmış ekran içeriğini tutar; onda kalınmaz. */
  function leaveAdult(): void {
    finder.forget();
    const open = [detail, category, finder].some((screen) => screen && isOpen(screen));
    // Yayın Ana Ekran'a çıkılınca kapanmış, dönünce açılacaktı.
    const played = (isOpen(theatre) && watching && isShutTitle(watching.title)) || (isOpen(full) && !broadcast.held);
    if (open || played) navigator.replace(home);
  }

  /** Kanal kapalı bir yetişkin kategorisinde: görünmez ve açılmaz. */
  const isShut = ({ id }: Channel): boolean => account?.library?.adult.some(({ channels }) => channels.some((channel) => channel.id === id)) ?? false;

  const previous = (): Channel | undefined => (broadcast.previous && !isShut(broadcast.previous) ? broadcast.previous : undefined);

  /** Listeler, favoriler ya da kalınan yerler değişti. Açık olmayan raflar gösterilirken yenilenir. */
  function refreshed(): void {
    live.update();
    for (const screen of [home, films, series]) if (!screen.el.hidden && screen.el.isConnected) screen.update();
    if (!people.el.hidden && people.el.isConnected) people.update();
    showOptions();
    for (const screen of [detail, category, grouping]) if (screen && !screen.el.hidden) screen.update();
  }

  const isOpen = ({ el }: { el: HTMLElement }): boolean => el.isConnected && !el.hidden;

  /** Ayarlar açıksa yedeğin ve listelerin durumu yenilenir. */
  function showOptions(): void {
    if (!options.el.hidden && options.el.isConnected) options.update();
  }

  const single = () => account?.library?.account?.maxConnections === 1;

  const navigator = new Navigator(root, () => {
    broadcast.close();
    film.close();
    journal.flush();
    void Promise.race([Promise.all([backup.flush(), vault.settled]), wait(LEAVE_MS)]).finally(() => platform.exit());
  });

  // Yayın

  const guide = new Guide({ fetch: tvFetch, now: Date.now, shiftMin: () => shiftMin(profiles.settings), onTrouble: (code) => trouble("program", code) });
  let shifted = shiftMin(profiles.settings);

  /** Program saati değiştiyse eski saatler unutulur, açık ekran yeniden sorar. */
  function reshift(): void {
    const shift = shiftMin(profiles.settings);
    if (shift === shifted) return;
    shifted = shift;
    guide.clear();
    live.tell();
    home.tell();
  }

  const programmes = async (channel: Channel) => (account ? guide.of(account.saved.source, channel) : []);

  /** Oynayan kanala dil tercihi uygulandı. */
  let sounding = false;

  const broadcast: Broadcast = new Broadcast({
    av: platform.av,
    online: platform.online,
    probe,
    bufferSec: () => bufferSec(profiles.settings),
    urls: (channel) => {
      const { saved, library } = account ?? {};
      return saved && library?.account ? streams(saved.source, library.account, channel, saved.format) : [];
    },
    single,
    onState: (state) => {
      showPicture();
      if (state.kind === "playing" && !sounding) {
        began(broadcast.format);
        const track = preferred(broadcast.audio(), profiles.settings.audio);
        if (track) broadcast.select(track);
      }
      sounding = state.kind === "playing";
      full.state(state);
      live.status();
    },
    onFormat: (format) => void (account && format !== account.saved.format && keep(account, { format })),
    onWatched: (channel) => viewer.watched(channel),
    onTrouble: (code) => trouble("canli", code),
  });

  broadcast.shape(profiles.settings.shape ?? "auto");

  /** Tanılamada yazar. */
  let lastStream: LastStream | undefined;
  let sampling: ReturnType<typeof setTimeout> | undefined;

  function sample(): void {
    const facts = { ...broadcast.facts(), ...film.facts() };
    if (lastStream) lastStream = { ...lastStream, ...facts };
  }

  /** Yeni bir yayın oynamaya başladı. Çözünürlük ilk karelerden sonra belli olabilir; bir kez daha bakılır. */
  function began(format: string | undefined): void {
    lastStream = format ? { format } : {};
    sample();
    clearTimeout(sampling);
    sampling = setTimeout(sample, SAMPLE_MS);
  }

  const onShape = (shape: Shape) => {
    broadcast.shape(shape);
    film.shape(shape);
    profiles.setting({ shape });
  };

  /**
   * Görüntü sayfanın altındadır, oynarken zemin saydamdır. İnternet beklenirken, duraklayınca ve durunca ekranda
   * sabit yazı kalır; ekran koruyucu açılsın. İki oynatıcıya birlikte bakılır: biri kapanırken öteki oynuyor olabilir.
   */
  function showPicture(): void {
    settleWaiting();
    const states = [broadcast.state, film.state];
    document.body.classList.toggle("oynuyor", states.some(({ kind }) => kind === "playing"));
    const awake = states.some((state) => state.kind === "opening" || (state.kind === "playing" && !("paused" in state && state.paused)) || (state.kind === "reconnecting" && !state.offline));
    if (awake !== saverOff) platform.screenSaver(!(saverOff = awake));
  }

  /** Yayın listenin arkasındayken söylenecek olan. */
  function lostText(): string | undefined {
    const { state } = broadcast;
    if (state.kind === "reconnecting") return reconnectingText(state.offline);
    if (state.kind === "playing" && state.stalled) return STALLED_TEXT;
    return state.kind === "stopped" ? state.text : undefined;
  }

  /** Oynayan kanal yeniden açılmaz. */
  function watch(channel: Channel): void {
    film.close();
    const { state } = broadcast;
    if (!(state.kind === "playing" && state.channel.id === channel.id)) broadcast.open(channel);
  }

  const zap = new Zap({
    list: () => live.channels,
    // Gizli kategorideki favorinin numarası da ekranda yazar.
    all: () => [...(account?.library?.categories.flatMap(({ channels }) => channels) ?? []), ...viewer.favorites.flatMap(({ channel }) => channel ?? [])],
    current: () => (broadcast.state.kind === "idle" ? undefined : broadcast.state.channel),
    onPreview: (view) => full.preview(view),
    onOpen: watch,
  });

  const full = playerScreen({
    pictures,
    light,
    zap,
    isFavorite: (channel) => viewer.isFavorite(channel),
    onFavorite: (channel) => {
      const on = viewer.toggle(channel);
      // Açık listeden çıkan kanalda CH'nin ilerleyeceği yer kalmaz; kendi kategorisine geçilir.
      if (!on && !live.channels.some(({ id }) => id === channel.id)) live.reveal(channel, true);
      return on;
    },
    programmes,
    hasPrevious: () => previous() !== undefined,
    onPrevious: () => {
      const channel = previous();
      zap.cancel();
      if (channel) watch(channel);
    },
    shape: () => profiles.settings.shape ?? "auto",
    onShape,
    audio: () => broadcast.audio(),
    chosenAudio: () => broadcast.chosenAudio(),
    onAudio: (track) => {
      broadcast.select(track);
      if (track.language) profiles.setting({ audio: track.language });
    },
    // Yayın sürerken liste onun üstünde açılır ve Geri yayına döner; yoksa listeye dönülür.
    onList: () => {
      const { state } = broadcast;
      if (state.kind !== "idle") live.reveal(state.channel);
      if (state.kind === "playing") navigator.open(live);
      else navigator.over(live);
    },
    onRetry: () => broadcast.retry(),
    onLeave: () => navigator.back(),
    // Açılırken vazgeçildiyse yayın başlamasın; oynuyorsa listenin arkasında sürer.
    onHidden: () => {
      zap.cancel();
      if (broadcast.state.kind !== "playing") broadcast.close();
      void backup.flush();
    },
  });

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      broadcast.wake();
      film.wake();
      reread();
      return;
    }
    zap.cancel();
    broadcast.sleep();
    // Kimse yokken sıradaki bölüm açılmaz.
    if (theatre.cancel()) navigator.back();
    film.sleep();
    journal.flush();
    void backup.flush();
  });

  // Film

  /** Oynayan film ya da bölüm. */
  let watching: {
    title: Title;
    episode?: Episode;
    /** Bölümler okunabildiyse sıradaki; son bölümde `undefined`. */
    next?: { episode: Episode | undefined };
    /** Seçilen ses ve altyazı; kalınan yerle birlikte saklanır, sonraki bölümde de geçerlidir. */
    picked: Picked;
    /** Bilinmiyorsa 0. */
    total: number;
    /** Sıradaki bölümün kartı kapatıldı. */
    dismissed?: boolean;
  } | undefined;
  /** Yeni açıldı; dil tercihi daha uygulanmadı. */
  let fresh = false;

  const film: Film = new Film({
    av: platform.av,
    online: platform.online,
    probe,
    single,
    bufferSec: () => bufferSec(profiles.settings),
    onState: (state) => {
      showPicture();
      if (state.kind === "playing" && fresh) {
        fresh = false;
        began(watching!.episode?.ext ?? watching!.title.ext ?? "mp4");
        speak();
      }
      theatre.state(state);
      if (state.kind === "ended") ended();
    },
    onPlace: (ms, total) => {
      if (!watching) return;
      watching.total = total;
      savePlace(ms, total);
    },
    onSubtitle: (text) => theatre.subtitle(text),
    onTrouble: (code) => trouble("film", code),
  });
  film.shape(profiles.settings.shape ?? "auto");

  const tracksOf = (type: Track["type"]) => film.tracks().filter((track) => track.type === type);

  function savePlace(ms: number, total: number): void {
    const { title, episode, picked } = watching!;
    placing = true;
    viewer.saveProgress(title, ms, total, episode && { id: episode.id, season: episode.season, episode: episode.episode, ext: episode.ext }, picked);
    placing = false;
  }

  /** Bu filmde seçilen ses ve altyazı, yoksa hatırlanan dil. */
  function speak(): void {
    const { audio, subtitle } = watching!.picked;
    const tracks = [recall(tracksOf("AUDIO"), audio, profiles.settings.audio), subtitle === null ? undefined : recall(tracksOf("TEXT"), subtitle, profiles.settings.subtitle)];
    for (const track of tracks) if (track) film.select(track);
  }

  /** "6. bölüm · Adı"; sezon değişiyorsa o da yazar. */
  function nextText(): string {
    const { episode: now, next } = watching!;
    const { season, episode, title } = next!.episode!;
    return [`${season === now!.season ? "" : `${season}. sezon `}${episode}. bölüm`, title].filter(Boolean).join(" · ");
  }

  /** Bölümün bitmesine ayarlanan süre kala sıradaki bölüm. Duraklayınca ve geri sarınca sayım da durur ve geri gider. */
  function upcoming(): { title: string; seconds: number } | undefined {
    const { state } = film;
    if (!(profiles.settings.auto ?? true) || !watching?.next?.episode || state.kind !== "playing" || state.total === 0) return undefined;
    const left = state.total - state.ms;
    if (left > leadMs(profiles.settings)) watching.dismissed = false;
    return left > leadMs(profiles.settings) || watching.dismissed ? undefined : { title: nextText(), seconds: Math.max(0, Math.ceil(left / 1_000)) };
  }

  function playNext(): void {
    const { title, next, picked } = watching ?? {};
    if (title && next?.episode) play(title, 0, next.episode, picked);
  }

  function ended(): void {
    const { title, episode, next, total, dismissed } = watching ?? {};
    if (episode && next?.episode) {
      if (!(profiles.settings.auto ?? true) || dismissed) return navigator.back();
      // Süresi bilinmeyen bölümde sayım önceden yapılamamıştır.
      return total ? playNext() : theatre.offer(nextText(), leadMs(profiles.settings));
    }
    // Bölümler okunamadıysa son bölüm olduğu bilinmez; dizi "devam et"te kalır.
    if (title && episode && next) viewer.finish(title);
    navigator.back();
  }

  const theatre = filmScreen({
    light,
    onToggle: () => {
      film.toggle();
      if (film.state.kind === "playing" && film.state.paused) void backup.flush();
    },
    onSeek: (ms) => film.seekBy(ms),
    onGo: (ms) => film.seekTo(ms),
    onRetry: () => film.retry(),
    onLeave: () => navigator.back(),
    onHidden: () => {
      film.close();
      watching = undefined;
      void backup.flush();
    },
    onFavorite: () => viewer.toggleTitle(watching!.title),
    shape: () => profiles.settings.shape ?? "auto",
    onShape,
    tracks: () => film.tracks(),
    chosen: (type) => film.chosen(type),
    hasNext: () => watching?.next?.episode !== undefined,
    onNext: playNext,
    upcoming,
    onSkip: () => {
      // Jeneriği geçilen bölüm izlenmiştir; uzun sayımda %95'e varmamış olabilir.
      const { total } = watching!;
      film.close();
      savePlace(total, total);
      playNext();
    },
    onDismiss: () => (watching!.dismissed = true),
    look: () => profiles.settings.look,
    onLook: (look) => profiles.setting({ look }),
    onTrack: (type, track) => {
      film.select(track);
      const choice = track && choiceOf(tracksOf(type), track);
      watching!.picked = { ...watching!.picked, ...(type === "TEXT" ? { subtitle: choice ?? null } : choice ? { audio: choice } : {}) };
      if (type === "AUDIO") {
        if (track?.language) profiles.setting({ audio: track.language });
      } else if (!track) {
        profiles.setting({ subtitle: undefined });
      } else if (track.language) {
        profiles.setting({ subtitle: track.language });
      }
    },
  });

  const pickedIn = ({ audio, subtitle }: Partial<Progress> = {}): Picked => ({ ...(audio ? { audio } : {}), ...(subtitle !== undefined ? { subtitle } : {}) });

  /** Filmi ya da bölümü açar. Hesap tek bağlantılı olabilir; önce canlı yayın tam kapanır. */
  function play(title: Title, from: number, episode?: Episode, picked: Picked = pickedIn(viewer.progressOf(title))): void {
    const source = account?.saved.source;
    const library = account?.library;
    if (source?.kind !== "xtream" || !library) return;
    zap.cancel();
    broadcast.close();
    film.close();
    const mine: NonNullable<typeof watching> = (watching = { title, picked, total: 0, ...(episode ? { episode } : {}) });
    if (episode) void library.info(title).then(({ episodes = [] }) => {
      const now = findEpisode(episodes, episode);
      // Bölüm listede yoksa son bölüm olduğu da bilinemez.
      if (!now || watching !== mine) return;
      // Kayıttaki dosya numarası eskimiş: aynı bölüm yeni numarasıyla açılır.
      if (now.id !== episode.id) return play(title, from, now, picked);
      mine.next = { episode: nextEpisode(episodes, now) };
    }, () => {});
    fresh = true;
    const { name } = titleParts({ name: title.name, title, kind: episode ? "series" : "movie" });
    theatre.show({
      name,
      ...(episode ? { episode: episodeText(episode) } : {}),
      ...(title.poster ? { poster: posterPictures.want(title.poster, POSTER.width, POSTER.height) } : {}),
    });
    if (theatre.el.hidden || !theatre.el.isConnected) navigator.open(theatre);
    film.open(episode ? fileUrl(source, `${title.id}-${episode.id}`, episode.ext) : fileUrl(source, title.id, title.ext ?? "mp4"), from);
  }

  // Hesap

  /** Oynatıcıyı öne getirir; liste onun üstünde açıldıysa ona dönülür. */
  const showPlayer = () => void (navigator.returnTo(full) || navigator.open(full));

  const COLOR_KEYS: [string, Hint][] = [["ColorF0Red", { color: "kirmizi", label: "Gizle" }], ["ColorF1Green", { color: "yesil", label: "Sırala" }], ["ColorF2Yellow", { color: "sari", label: "Favori" }], ["ColorF3Blue", { color: "mavi", label: "Ara" }]];
  const hints = COLOR_KEYS.flatMap(([key, hint]) => (has(key) ? [hint] : []));

  /** Görünen ve kullanıcının gizlediği raflar. */
  const shelfCount = (kind: Kind) => (account?.library?.shelves(kind).length ?? 0) + (account?.library?.hiddenShelves(kind).length ?? 0);

  let grouping: ReturnType<typeof groupsScreen> | undefined;

  /** Ayarlar > Kategoriler. */
  function openGroups(section: Section = "live"): void {
    // Seçimin yazılacağı profil belli olmalı.
    if (profiles.needsChoice) return navigator.replace(people);
    grouping = groupsScreen({
      section,
      light,
      sections: () => SECTIONS.filter((one) => one === "live" || (account?.library?.order(one).length ?? 0) > 0),
      groups: (one) => account?.library?.groups(one) ?? [],
      arranging,
      adult: () => profiles.layout.adult,
      onAdult: (on) => {
        if (!on) return showAdult(false);
        navigator.ask({
          title: "Yetişkin kategorileri gösterilsin mi?",
          text: `Profillerin şifresi yoktur; evdeki herkes açabilir. Yalnızca “${profiles.active.name}” profilinde görünür.`,
          action: "Göster",
          run: () => showAdult(true),
        });
      },
      profile,
    });
    navigator.open(grouping);
  }

  function showAdult(adult: boolean): void {
    profiles.setting({ adult });
    rearranged();
  }

  const profile = () => ({ name: profiles.active.name, count: profiles.list.length });

  function rearranged(): void {
    relayout();
    refreshed();
  }

  /** Açık profilin bir bölümdeki kategorilerini düzenler. */
  const arranging = (section: Section): Arranging => {
    /** `seen`: atlanmayacak komşular. */
    const place = (id: string, by: number, seen: readonly { id: string }[]) => {
      const order = account?.library?.order(section) ?? [];
      const known = new Set(seen.map((group) => group.id));
      const next = placed(order, id, by, new Set(order.filter((other) => !known.has(other))));
      // Yerinden oynamadıysa sıra elle dizilmiş sayılmaz; sağlayıcının sırası izlenmeye devam eder.
      if (next.every((other, i) => other === order[i])) return;
      profiles.arrange(section, "manual", withAbsent(next, profiles.layout.manual[section], MAX_ORDER));
      rearranged();
    };
    return {
      ready: () => !profiles.needsChoice,
      sort: () => profiles.layout.sort[section],
      dealt: () => profiles.layout.manual[section].length > 0,
      onSort: (sort) => {
        profiles.arrange(section, sort);
        rearranged();
      },
      onMove: (id, by) => place(id, by, account?.library?.groups(section).filter(({ hidden }) => !hidden) ?? []),
      onPlace: (id, by) => place(id, by, account?.library?.groups(section) ?? []),
      onHide: (ids, on) => {
        profiles.hide(ids, on);
        rearranged();
      },
      onAll: () => openGroups(section),
    };
  };

  const tabs: Tabs = {
    // Rafları gizlenen sekme kalkmaz; yeniden açmanın yolu oradan da geçer.
    offered: (tab) => (tab === "movie" || tab === "series" ? shelfCount(tab) > 0 : tab === "home" || account?.library !== undefined),
    go: (tab) => {
      if (tab === "search") return search();
      const screen = { home, live, movie: films, series, settings: options }[tab];
      if (!navigator.returnTo(screen)) navigator.over(screen);
    },
    profile: () => profiles.active,
    people: () => navigator.open(people),
  };

  // Profiller

  const people = peopleScreen({
    list: () => profiles.list,
    active: () => profiles.active,
    full: () => profiles.full,
    light,
    onPick: ({ id }) => {
      if (id !== profiles.active.id || profiles.needsChoice) {
        // Kalınan yer eski profile yazılır, ondan sonra geçilir.
        broadcast.forget();
        film.close();
        profiles.open(id);
        live.reset();
        void backup.flush();
      }
      navigator.replace(home);
    },
    onEdit: (mark) => navigator.open(personScreen({
      ...(mark ? { mark } : {}),
      removable: profiles.list.length > 1,
      color: COLORS.find((color) => !profiles.list.some((one) => one.color === color)) ?? COLORS[0]!,
      onSave: (name, color) => {
        if (mark) profiles.edit(mark.id, name, color);
        else people.select(profiles.add(name, color)?.id ?? profiles.active.id);
        navigator.back();
      },
      onRemove: () => {
        if (mark!.id === profiles.active.id) broadcast.forget();
        profiles.remove(mark!.id);
        navigator.back();
      },
      ask: (question) => navigator.ask(question),
    })),
  });

  /** Yedekten birden çok profil geldiyse hangisi olduğu sorulur; seçilmeden ana sayfaya dönülmez. */
  function askWho(): void {
    if (profiles.needsChoice && !restoring && home.el.isConnected && !home.el.hidden) navigator.replace(people);
  }

  function search(): void {
    finder.ask();
    navigator.open(finder);
  }

  let detail: ReturnType<typeof titleScreen> | undefined;
  let category: ReturnType<typeof categoryScreen> | undefined;

  function openTitle(title: Title): void {
    const library = account?.library;
    if (!library) return;
    const kind: Kind = title.id.startsWith("d") ? "series" : "movie";
    detail = titleScreen({
      title,
      kind,
      info: async () => {
        const details = await library.info(title);
        // Dizi yenilenmiş ama yeni bölümü yokmuş; bir sonraki yenilenişe kadar "devam et"ten çıkar. Bölümler boş geldiyse bu bilinmez.
        const entry = viewer.continuing.find(({ title: one }) => one?.id === title.id);
        if (entry?.progress.over && details.episodes?.length && !resumePoint(details.episodes, entry.progress)) viewer.finish(title);
        return details;
      },
      onPlay: (from, episode) => play(title, from, episode),
      progress: () => viewer.progressOf(title),
      isFavorite: () => viewer.isFavoriteTitle(title),
      onFavorite: () => void viewer.toggleTitle(title),
      isWatched: (id) => viewer.isWatched(id),
      onWatched: (on) => viewer.markWatched(title.id, title.name, on),
      pictures: posterPictures,
      light,
      playing: () => broadcast.state.kind === "playing",
    });
    navigator.open(detail);
  }

  const placeOf = ({ title }: ListedTitle) => title && viewer.progressOf(title);
  const isWatched = ({ title }: ListedTitle) => title !== undefined && viewer.isWatched(title.id);

  /** Listede olmayan kayıt yalnızca çıkarılabilir. */
  const favorTitle = (entry: ListedTitle): void => void (entry.title ? viewer.toggleTitle(entry.title) : viewer.remove(entry));

  const shelvesOf = (kind: Kind) => shelvesScreen({
    kind,
    tabs,
    shelves: () => account?.library?.shelves(kind) ?? [],
    continuing: () => viewer.continuing.filter((entry) => entry.kind === kind),
    favorites: () => viewer.favoriteTitles(kind),
    problem: () => account?.library?.archiveProblem(kind) ?? false,
    allHidden: () => shelfCount(kind) > 0 && account!.library!.shelves(kind).length === 0,
    pictures: posterPictures,
    light,
    playing: () => broadcast.state.kind === "playing",
    placeOf,
    isWatched,
    hints,
    onOpen: openTitle,
    onMore: ({ hide, ...page }) => {
      category = categoryScreen({
        ...page,
        unit: kind === "movie" ? "film" : "dizi",
        ...(hide ? { onHide: () => {
          // Sayfa açıkken yedekten profiller gelmiş, hangisi olduğu daha seçilmemiş olabilir.
          if (profiles.needsChoice) return;
          navigator.back();
          hide();
        } } : {}),
        pictures: posterPictures,
        light,
        playing: () => broadcast.state.kind === "playing",
        placeOf,
        isWatched,
        onOpen: openTitle,
        onFavorite: favorTitle,
        onSearch: search,
        onLeave: () => navigator.back(),
      });
      navigator.open(category);
    },
    onFavorite: favorTitle,
    onSearch: search,
    onRetry: () => account && void readArchive(account),
    arranging: arranging(kind),
  });
  const films = shelvesOf("movie");
  const series = shelvesOf("series");

  const options = settingsScreen({
    tabs,
    light,
    settings: () => profiles.settings,
    onChange: (change) => {
      profiles.setting(change);
      reshift();
    },
    lists: () => {
      const { library, problem = library?.problem, busy = false, reading = false } = account ?? {};
      return {
        ...(library?.at ? { at: library.at } : {}),
        busy: busy || reading,
        ...(problem ? { problem } : {}),
        unread: [...(library?.archiveProblem("movie") ? ["Film"] : []), ...(library?.archiveProblem("series") ? ["Dizi"] : [])],
      };
    },
    onRefresh: () => account && void refresh(account),
    profile,
    onPeople: () => navigator.open(people),
    onGroups: () => openGroups(),
    backup: () => backup.state,
    wasLinked: () => account?.saved.linked === true,
    onBackup: () => {
      if (needsLink(backup.state)) navigator.open(pairing({ backupOnly: true }));
      else void backup.start();
    },
    onAccount: () => navigator.open(pairing()),
    onRemoveAccount: () => navigator.ask({
      title: "Hesap silinsin mi?",
      text: "TV’deki IPTV hesabı ve kanal listesi silinir. Favoriler ve profiller kalır.",
      action: "Sil",
      run: removeAccount,
    }),
    onErase: () => navigator.ask({
      title: "Her şey silinsin mi?",
      text: "TV’deki hesap, profiller ve bütün kayıtlar silinir. Sunucudaki yedek silinmez; onu telefondaki sayfadan silebilirsiniz.",
      action: "Sil",
      run: () => void eraseAll(),
    }),
    version: VERSION,
    onAbout: () => navigator.open(aboutScreen({ version: VERSION, model: platform.model(), fonts: FONT_LICENSES }, () => navigator.back())),
    onDiagnosis: () => navigator.open(diagnosis = diagnosisScreen({
      light,
      version: VERSION,
      model: platform.model(),
      firmware: platform.firmware(),
      freeMemoryMb: platform.freeMemoryMb,
      stream: () => {
        sample();
        return lastStream;
      },
      events: () => journal.all,
      online: platform.online,
      check: () => (checking ??= checkGuide().finally(() => (checking = undefined))),
    })),
  });

  /** Süren sınama; ekrandan çıkıp dönünce ikincisi başlamaz. */
  let checking: Promise<string | undefined> | undefined;

  /** Önce favoriler, sonra son izlenenler, sonra ilk kategori sorulur. */
  async function checkGuide(): Promise<string | undefined> {
    if (!account) return undefined;
    const { source } = account.saved;
    const listed = [...viewer.favorites, ...viewer.recent].flatMap(({ channel }) => channel ?? []);
    const channels = new Map([...listed, ...(account.library?.categories[0]?.channels ?? [])].map((channel) => [channel.id, channel]));
    const result = await guide.check(source, [...channels.values()]);
    if (!result) return undefined;
    // Hiçbirine ulaşılamadıysa sorun sağlayıcıda olmayabilir.
    if (result.failed > 0 && result.failed === result.asked && !(await probe())) return "İnternet bağlantısı yok";
    return checkText(result, source.kind);
  }

  const finder = searchScreen({
    channels: () => account?.library?.categories.flatMap(({ name, channels }) => channels.map((channel) => ({ channel, category: name }))) ?? [],
    titles: (kind) => listed(kind, account?.library?.shelves(kind).flatMap(({ titles }) => titles) ?? []),
    pictures,
    posters: posterPictures,
    light,
    playing: () => broadcast.state.kind === "playing",
    placeOf,
    isWatched,
    onTitle: openTitle,
    onFavorite: favorTitle,
    // CH bundan sonra kanalın kendi kategorisinde ilerler.
    onOpen: (channel) => {
      live.reveal(channel, true);
      watch(channel);
      showPlayer();
    },
    tabs,
  });

  function view(): LiveView {
    const { library, problem = library?.problem, busy = false } = account ?? {};
    const lost = lostText();
    return {
      ...(library ? { categories: library.categories } : {}),
      favorites: viewer.favorites,
      recent: viewer.recent,
      ...(library?.at ? { at: library.at } : {}),
      ...(problem ? { problem } : {}),
      ...(lost ? { lost } : {}),
      busy,
      restoring,
    };
  }

  /** Yarım kalanı açar. Biten bölümden sonra sıradaki sorulur; bilinemezse ayrıntı açılır. */
  async function resume({ title, progress }: Continued): Promise<void> {
    if (!title) return;
    const { episode, ms } = progress;
    if (!episode) return play(title, ms);
    if (!isDone(progress) && episode.id) return play(title, ms, { ...episode, title: "" });
    const mine = account;
    const point = await account?.library?.info(title).then(({ episodes = [] }) => resumePoint(episodes, progress), () => undefined);
    // Beklerken başka ekrana geçilmiş, hesap değişmiş ya da Ana Ekran'a çıkılmış olabilir.
    if (home.el.hidden || document.hidden || account !== mine) return;
    if (point) play(title, point.from, point.episode);
    else openTitle(title);
  }

  const home = homeScreen({
    tabs,
    view,
    continuing: () => viewer.continuing,
    fresh: () => listed("movie", account?.library?.fresh(FRESH) ?? []),
    latest: () => viewer.latest,
    programmes,
    background: async (title) => (await account?.library?.info(title).catch(() => undefined))?.background,
    logos: pictures,
    posters: posterPictures,
    light,
    placeOf,
    isWatched,
    onShown: () => {
      zap.cancel();
      broadcast.close();
      // Ekran daha açılırken değiştirilemez.
      queueMicrotask(askWho);
      reread();
    },
    onTitle: openTitle,
    onContinue: resume,
    onChannel: (channel, favorite) => {
      if (favorite) live.revealFavorite(channel);
      else live.reveal(channel, true);
      watch(channel);
      showPlayer();
    },
    onBrowse: () => tabs.go("live"),
    onFavorite: (item) => ("kind" in item ? favorTitle(item) : void viewer.toggle(item)),
    onSearch: search,
    onRetry: () => account && void refresh(account),
    onChangeAccount: () => navigator.open(pairing()),
    onGroups: () => openGroups(),
  });

  const live = liveScreen({
    view,
    pictures,
    light,
    playing: () => broadcast.state.kind === "playing",
    current: () => (broadcast.state.kind === "idle" || broadcast.state.kind === "stopped" ? undefined : broadcast.state.channel),
    isFavorite: (channel) => viewer.isFavorite(channel),
    programmes,
    tabs,
    hints,
    onSearch: search,
    onFavorite: (entry) => void (entry.channel ? viewer.toggle(entry.channel) : viewer.remove(entry)),
    onOpen: (channel) => {
      watch(channel);
      showPlayer();
    },
    onRetry: () => {
      if (lostText()) {
        broadcast.retry();
        showPlayer();
      } else if (account) {
        void refresh(account);
      }
    },
    onChangeAccount: () => navigator.open(pairing()),
    arranging: arranging("live"),
  });

  /** Hesaba alan ekler. Bu arada hesap değiştiyse eskisi yenisinin üstüne yazılmaz. */
  async function keep(mine: NonNullable<typeof account>, change: Partial<SavedAccount>): Promise<void> {
    if (account !== mine) return;
    mine.saved = { ...mine.saved, ...change };
    await vault.write("hesap", mine.saved).catch(() => {});
  }

  function library(mine: NonNullable<typeof account>, saved: LiveList, savedArchive?: Archive): Library {
    const { source } = mine.saved;
    const one = new Library({
      source,
      saved,
      ...(savedArchive ? { savedArchive } : {}),
      fetch: tvFetch,
      now: Date.now,
      save: async (list) => {
        if (account === mine) await vault.write("liste", list);
      },
      saveArchive: async (archive) => {
        if (account === mine) await vault.write("arsiv", archive);
      },
      onChange: () => {
        if (account !== mine) return;
        bind(source, one, SECTIONS);
        refreshed();
      },
    });
    one.arrange(profiles.layout);
    bind(source, one, SECTIONS);
    return one;
  }

  /** Listeyi yeniler. Hesap daha hiç okunamadıysa ilk bağlantıyı kurar. */
  async function refresh(mine: NonNullable<typeof account>): Promise<void> {
    if (mine.busy) return;
    mine.busy = true;
    clearTimeout(retrying);
    try {
      if (mine.library) {
        live.status();
        refreshed();
        await mine.library.refresh();
      } else {
        delete mine.problem;
        refreshed();
        const { source, list } = await connect(mine.saved.source, tvFetch, Date.now());
        if (account !== mine) return;
        await keep(mine, { source });
        // Beklerken hesap silinmiş ya da değişmiş olabilir; listesi kasaya yazılmaz.
        if (account !== mine) return;
        mine.library = library(mine, list);
        await vault.write("liste", recorded(list)).catch(() => {});
      }
    } catch (error) {
      mine.problem = error instanceof SourceError ? error.code : "bad_response";
    } finally {
      mine.busy = false;
      if (account === mine) {
        const problem = mine.library?.problem ?? mine.problem;
        if (problem) trouble("liste", problem);
        refreshed();
        if (problem === "unreachable") retrying = setTimeout(() => account === mine && void refresh(mine), RETRY_MS);
      }
    }
    void readArchive(mine);
  }

  /** Film ve diziler kanalları bekletmez, yenilendiği de söylenmez. */
  async function readArchive(mine: NonNullable<typeof account>): Promise<void> {
    if (account !== mine || !mine.library) return;
    clearTimeout(archiving);
    const { library } = mine;
    mine.reading = true;
    showOptions();
    await library.refreshArchive();
    mine.reading = false;
    showOptions();
    const unread = [...(library.archiveProblem("movie") ? ["film"] : []), ...(library.archiveProblem("series") ? ["dizi"] : [])];
    if (account !== mine || unread.length === 0) return;
    trouble("arsiv", `${unread.join("_")}_okunamadi`);
    archiving = setTimeout(() => void readArchive(mine), ARCHIVE_RETRY_MS);
  }

  /** Yeni gelen hesapta ana sayfa yedeği bekler. */
  function hold(): void {
    restoring = true;
    clearTimeout(holding);
    holding = setTimeout(release, RESTORE_MS);
  }

  function release(): void {
    if (!restoring) return;
    restoring = false;
    refreshed();
    askWho();
  }

  /** TV sunucuya bağlanınca yedeği okur. Hiç bağlanmamış TV'de sunucu "tanımıyorum" der, yedek kapalı kalır. */
  async function connectBackup(mine: NonNullable<typeof account>): Promise<void> {
    await link(mine);
    if (account !== mine) return;
    readAt = Date.now();
    await backup.start();
    release();
  }

  /** "Aldım" der; sunucuya ulaşılana kadar dener. Denmezse TV yedeğe bağlanmaz ve sayfa bunu sorun sayar. */
  async function link(mine: NonNullable<typeof account>): Promise<void> {
    while (account === mine && mine.saved.linked === undefined) {
      const linked = pairingOpen ? undefined : await acknowledge(SERVER, deviceKey, serverFetch);
      if (linked !== undefined) return keep(mine, { linked });
      // Sunucuya ulaşılamıyor; ana sayfa yedeği beklemez.
      release();
      await wait(LINK_MS);
    }
  }

  function start(saved: SavedAccount, list?: LiveList, archive?: Archive, isNew = false): void {
    broadcast.forget();
    film.close();
    guide.clear();
    const mine: NonNullable<typeof account> = (account = { saved, busy: false });
    if (list) mine.library = library(mine, list, archive);
    if (isNew) hold();
    refreshed();
    navigator.replace(home);
    void refresh(mine);
    void connectBackup(mine);
  }

  /** Yeni hesap. Önce kasaya yazılır: uygulama o anda kapansa da hesap kaybolmaz. */
  async function accept(saved: SavedAccount): Promise<void> {
    // Eski hesabın süren işleri bundan sonra kasaya yazamaz.
    const previous = account;
    account = undefined;
    try {
      // Eski liste önce gider: arada kapanırsa yeni hesapla eski kanallar görünmesin.
      await Promise.all([vault.remove("liste"), vault.remove("arsiv")]).catch(() => {});
      await vault.write("hesap", saved);
    } catch (error) {
      account = previous;
      throw error;
    }
    start(saved, undefined, undefined, true);
  }

  /** Hesabın süren işleri biter; kayıtları kasadan kalkar. */
  function removeAccount(): void {
    account = undefined;
    clearTimeout(retrying);
    clearTimeout(archiving);
    broadcast.forget();
    film.close();
    guide.clear();
    void Promise.all([vault.remove("hesap"), vault.remove("liste"), vault.remove("arsiv")]).catch(() => {});
    navigator.replace(pairing());
  }

  /** İlk kurulduğu hâline döner. Sayfa yeniden yüklenir: bellekte eski hesaptan bir şey ve süren iş kalmaz. */
  async function eraseAll(): Promise<void> {
    account = undefined;
    broadcast.forget();
    film.close();
    backup.stop();
    const leaving = serverFetch(`${SERVER}/tv/ayril`, { method: "POST", headers: { authorization: `Bearer ${deviceKey}` } }).catch(() => {});
    try {
      await wipe();
    } catch {
      return crash("ERASE_FAILED");
    }
    await Promise.race([leaving, wait(UNLINK_MS)]);
    location.reload();
  }

  const pairing = ({ reason, backupOnly = false }: { reason?: string; backupOnly?: boolean } = {}) => pairingScreen({
    server: SERVER,
    deviceKey,
    model: platform.model(),
    fetch: serverFetch,
    onShown: () => {
      pairingOpen = true;
      light.off();
    },
    onHidden: () => (pairingOpen = false),
    ...(reason ? { reason } : {}),
    onAccount: (source) => accept({ source }),
    backupOnly,
    onBackup: () => {
      if (!account) return false;
      void keep(account, { linked: true });
      void backup.start();
      if (backupOnly) navigator.back();
      return backupOnly;
    },
    onOther: () => (backupOnly ? navigator.back() : navigator.open(manualScreen({
      // Depoya yazılamasa da yazılan hesap kullanılır.
      onAccount: (source: Source) => void accept({ source, linked: false }).catch(() => start({ source, linked: false })),
    }))),
  });

  // Açılış

  if (TRIAL) installTrial({ channels: () => live.channels, reopen: () => broadcast.retry(), press: (action) => navigator.press(action, false), source: () => account?.saved.source, freeMemoryMb: platform.freeMemoryMb });

  document.addEventListener("keydown", (event) => {
    const action = actionOf(event.keyCode, names);
    if (!action || (event.target instanceof HTMLInputElement && !inField(action))) return;
    event.preventDefault();
    look();
    navigator.press(action, event.repeat);
  });

  const isOn = ({ kind }: { kind: string }) => kind !== "idle" && kind !== "stopped";
  running.watching = () => (isOpen(full) && (isOn(broadcast.state) || zap.busy)) || (isOpen(theatre) && isOn(film.state));
  running.recover = () => navigator.replace(account ? home : pairing());
  running.quiet = () => {
    broadcast.close();
    film.close();
  };

  await vault.write("cihaz", deviceKey).catch(() => {});
  if (known.saved) {
    start(known.saved, known.list, known.archive);
    if (profiles.settings.ask && profiles.list.length > 1) navigator.open(people);
  } else {
    navigator.replace(pairing(vault.lost || temporary ? { reason: "Kayıtlı bilgiler açılamadı, hesabı yeniden gönderin." } : {}));
  }
  if (vault.lost || temporary) trouble("uygulama", temporary ? "depo_acilamadi" : "kayit_okunamadi");
  setInterval(() => account && void refresh(account), REFRESH_MS);
}

addEventListener("error", ({ error }) => stray(error));
addEventListener("unhandledrejection", ({ reason }) => stray(reason));
let waited = 0;
// Saniye sayılır: TV'nin uygulamayı durdurduğu süre açılıştan sayılmaz.
const starting = setInterval(() => ++waited === STARTUP_SEC && crash("STARTUP_TIMEOUT"), 1_000);
main().catch((error: unknown) => {
  const code = nameOf(error);
  running.journal?.add("uygulama", code);
  crash(code);
}).finally(() => clearInterval(starting));
