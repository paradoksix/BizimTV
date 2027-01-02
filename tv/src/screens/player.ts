import type { Channel, Programme } from "../../../src/core/types.ts";
import type { BroadcastState } from "../broadcast.ts";
import { reconnectingText, SILENT_TEXT, STALLED_TEXT } from "../messages.ts";
import { nowAndNext, remaining } from "../guide.ts";
import { type Action, make, type Screen } from "../navigation.ts";
import type { Light, Pictures } from "../pictures.ts";
import type { Zap } from "../zap.ts";
import type { Shape } from "../player.ts";
import type { Track } from "../tracks.ts";
import { playerControls } from "./controls.ts";
import { drawLogo } from "./logo.ts";

interface Deps {
  pictures: Pictures;
  light: Light;
  zap: Zap;
  isFavorite(channel: Channel): boolean;
  /** Favoriyi değiştirir, yeni durumu döndürür. */
  onFavorite(channel: Channel): boolean;
  programmes(channel: Channel): Promise<Programme[]>;
  hasPrevious(): boolean;
  onPrevious(): void;
  shape(): Shape;
  onShape(shape: Shape): void;
  audio(): Track[];
  chosenAudio(): Track | undefined;
  onAudio(track: Track): void;
  /** Kanal listesi istendi. */
  onList(): void;
  onRetry(): void;
  onLeave(): void;
  onHidden(): void;
}

export interface PlayerScreen extends Screen {
  state(state: BroadcastState): void;
  /** CH ya da sayıyla seçilen, daha açılmamış kanal. */
  preview(view: { no: string; name?: string } | undefined): void;
}

const SILENT_MS = 8_000;
const NOTICE_MS = 2_000;

/** Tam ekran yayın; açılırken kanalın kendisi, kopunca ışığı, geri gelmezse nedeni görünür. */
export function playerScreen(deps: Deps): PlayerScreen {
  const { pictures, light, zap, onList, onPrevious, onRetry, onLeave, onHidden } = deps;
  let current: BroadcastState = { kind: "idle" };
  let previewed: { no: string; name?: string } | undefined;
  let choice = 0;
  let quiet: ReturnType<typeof setTimeout> | undefined;
  let noticed: ReturnType<typeof setTimeout> | undefined;

  const logo = make("aciliyor-logo");
  const number = make("aciliyor-no");
  const name = make("");
  const about = make("aciliyor-program");
  const progress = make("aciliyor-durum", "Açılıyor");
  const foot = make("aciliyor-alt", "", number, make("aciliyor-ad", "", name, about), progress);
  const reason = make("hata-metni");
  const code = make("hata-kodu");
  const buttons = [make("dugme buyuk", "Yeniden dene"), make("dugme buyuk", "Listeye dön")];
  const failed = make("hata", "", reason, code, make("dugmeler", "", ...buttons));
  const silent = make("sessiz", SILENT_TEXT);
  const waiting = make("bekleniyor");
  const notice = make("bildirim");
  notice.hidden = true;
  const controls = playerControls({ ...deps, onPrevious, onFavorite: favor, onClosed: arrange });
  const el = make("ekran oynatici", "", make("golge"), logo, foot, failed, waiting, silent, controls.el, notice);

  const draw = () => buttons.forEach((button, i) => button.classList.toggle("odak", i === choice));

  const shows = (channel: Channel) => current.kind !== "idle" && current.kind !== "playing" && current.channel === channel;

  /** Açılırken ne oynadığı da yazar. */
  async function explain(channel: Channel): Promise<void> {
    about.textContent = "";
    const list = await deps.programmes(channel);
    const { current: running } = nowAndNext(list, Date.now());
    if (running && shows(channel)) about.textContent = `${running.title} · ${remaining(list, Date.now())}`;
  }

  async function show(channel: Channel): Promise<void> {
    logo.textContent = "";
    light.show(undefined, channel.name);
    const box = make("");
    const drawn = await drawLogo(box, channel, pictures, 460, 260);
    if (!shows(channel)) return;
    if (!drawn) {
      logo.textContent = channel.name;
      return;
    }
    logo.replaceChildren(box);
    const picture = await pictures.want(channel.logo!, 460, 260);
    if (shows(channel)) light.show(picture, channel.name);
  }

  /** Seçilen kanalın adı, oynayanın ya da kesilenin önüne geçer. */
  function arrange(): void {
    const opening = current.kind === "opening" && !previewed;
    logo.hidden = progress.hidden = about.hidden = !opening;
    foot.hidden = !opening && !previewed;
    failed.hidden = current.kind !== "stopped" || previewed !== undefined;
    el.classList.toggle("golgeli", current.kind === "playing" && (previewed !== undefined || controls.isOpen));
    const shown = previewed ?? (current.kind === "opening" ? { no: String(current.channel.no ?? ""), name: current.channel.name } : undefined);
    number.textContent = shown?.no ?? "";
    name.textContent = shown?.name ?? "";
  }

  function favor(): void {
    if (current.kind === "idle") return;
    notice.textContent = deps.onFavorite(current.channel) ? "Favorilere eklendi" : "Favorilerden çıkarıldı";
    notice.hidden = false;
    clearTimeout(noticed);
    noticed = setTimeout(() => (notice.hidden = true), NOTICE_MS);
  }

  return {
    el,
    preview: (view) => {
      // Seçilen kanalın adı denetimlerin yerinde yazar.
      if (view) controls.close();
      previewed = view;
      arrange();
    },
    state: (state) => {
      const before = current;
      current = state;
      // Yayın sürerken ekranda yalnızca görüntü vardır; kesilince kanalın ışığı geri gelir.
      const covered = before.kind !== "idle" && before.kind !== "playing" ? before.channel : undefined;
      if (state.kind !== "idle" && state.kind !== "playing" && state.channel !== covered) void show(state.channel);

      if (state.kind === "opening" && !(before.kind === "opening" && before.channel === state.channel)) void explain(state.channel);
      if (state.kind !== "playing" || (before.kind === "playing" && before.channel !== state.channel)) controls.close();
      arrange();
      const stalled = state.kind === "playing" && state.stalled;
      waiting.hidden = state.kind !== "reconnecting" && !stalled;
      waiting.textContent = state.kind === "reconnecting" ? reconnectingText(state.offline) : STALLED_TEXT;

      if (state.kind !== "playing") {
        clearTimeout(quiet);
        silent.hidden = true;
      } else if (before.kind !== "playing" && state.silent) {
        silent.hidden = false;
        quiet = setTimeout(() => (silent.hidden = true), SILENT_MS);
      }
      if (state.kind !== "stopped") return;
      reason.textContent = state.text;
      code.textContent = state.code;
      choice = 0;
      draw();
    },
    press: (action, held) => {
      // Basılı tutulan Sağ iki kanal arasında gidip gelir, her yinelenişte bağlantı açardı.
      const used = (held && (action === "left" || action === "right") && !controls.isOpen) || press(action);
      arrange();
      return used;
    },
    shown: () => {
      // Üstünde açılan ekranlar sürerken yayın kapanmış; boş ekranda kalınmaz. Ekran daha açılırken değiştirilemez.
      queueMicrotask(() => current.kind === "idle" && el.isConnected && !el.hidden && onLeave());
    },
    hidden: () => {
      controls.close();
      onHidden();
    },
  };

  function press(action: Action): boolean {
    if (action === "back" && zap.cancel()) return true;
    if (action === "next" || action === "previous") {
      zap.step(action === "next" ? 1 : -1);
    } else if (action.startsWith("digit")) {
      zap.digit(Number(action.slice(5)));
    } else if (action === "yellow") {
      favor();
      controls.update();
    } else if (action === "list") {
      onList();
    } else if (controls.isOpen) {
      controls.press(action);
    } else if (action === "back") {
      return false;
    } else if (!failed.hidden) {
      if (action === "left" || action === "right") choice = action === "right" ? 1 : 0;
      draw();
      if (action === "ok") (choice === 0 ? onRetry : onLeave)();
    } else if (action === "left") {
      onList();
    } else if (action === "right") {
      if (deps.hasPrevious()) onPrevious();
    } else if (current.kind === "playing" && !previewed) {
      // Tek sesi olan kanalda kırmızı tuş bir şey yapmaz.
      if (action === "red" && deps.audio().length > 1) controls.open(current.channel, "audio");
      else if (action !== "red" && action !== "green") controls.open(current.channel, action === "blue" ? "shape" : undefined);
    }
    return true;
  }
}
