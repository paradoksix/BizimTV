import type { Channel } from "../../../src/core/types.ts";
import type { BroadcastState } from "../broadcast.ts";
import { reconnectingText, SILENT_TEXT, STALLED_TEXT } from "../messages.ts";
import { make, type Screen } from "../navigation.ts";
import type { Light, Pictures } from "../pictures.ts";
import type { Zap } from "../zap.ts";
import { drawLogo } from "./logo.ts";

interface Deps {
  pictures: Pictures;
  light: Light;
  zap: Zap;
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

/** Tam ekran yayın; açılırken kanalın kendisi, kopunca ışığı, geri gelmezse nedeni görünür. */
export function playerScreen({ pictures, light, zap, onList, onRetry, onLeave, onHidden }: Deps): PlayerScreen {
  let current: BroadcastState = { kind: "idle" };
  let previewed: { no: string; name?: string } | undefined;
  let choice = 0;
  let quiet: ReturnType<typeof setTimeout> | undefined;

  const logo = make("aciliyor-logo");
  const number = make("aciliyor-no");
  const name = make("aciliyor-ad");
  const progress = make("aciliyor-durum", "Açılıyor");
  const foot = make("aciliyor-alt", "", number, name, progress);
  const reason = make("hata-metni");
  const code = make("hata-kodu");
  const buttons = [make("dugme buyuk", "Yeniden dene"), make("dugme buyuk", "Listeye dön")];
  const failed = make("hata", "", reason, code, make("dugmeler", "", ...buttons));
  const silent = make("sessiz", SILENT_TEXT);
  const waiting = make("bekleniyor");
  const el = make("ekran oynatici", "", make("golge"), logo, foot, failed, waiting, silent);

  const draw = () => buttons.forEach((button, i) => button.classList.toggle("odak", i === choice));

  const shows = (channel: Channel) => current.kind !== "idle" && current.kind !== "playing" && current.channel === channel;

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
    logo.hidden = progress.hidden = !opening;
    foot.hidden = !opening && !previewed;
    failed.hidden = current.kind !== "stopped" || previewed !== undefined;
    el.classList.toggle("golgeli", previewed !== undefined && current.kind === "playing");
    const shown = previewed ?? (current.kind === "opening" ? { no: String(current.channel.no ?? ""), name: current.channel.name } : undefined);
    number.textContent = shown?.no ?? "";
    name.textContent = shown?.name ?? "";
  }

  return {
    el,
    preview: (view) => {
      previewed = view;
      arrange();
    },
    state: (state) => {
      const before = current;
      current = state;
      // Yayın sürerken ekranda yalnızca görüntü vardır; kesilince kanalın ışığı geri gelir.
      const covered = before.kind !== "idle" && before.kind !== "playing" ? before.channel : undefined;
      if (state.kind !== "idle" && state.kind !== "playing" && state.channel !== covered) void show(state.channel);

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
    press: (action) => {
      if (action === "back") return zap.cancel();
      if (action === "next" || action === "previous") {
        zap.step(action === "next" ? 1 : -1);
        return true;
      }
      if (action.startsWith("digit")) {
        zap.digit(Number(action.slice(5)));
        return true;
      }
      if (action === "list" || (action === "left" && failed.hidden)) {
        onList();
        return true;
      }
      if (failed.hidden) return true;
      if (action === "left" || action === "right") choice = action === "right" ? 1 : 0;
      draw();
      if (action === "ok") (choice === 0 ? onRetry : onLeave)();
      return true;
    },
    hidden: onHidden,
  };
}
