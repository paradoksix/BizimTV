import type { Channel } from "../../../src/core/types.ts";
import { playerText, SILENT_TEXT } from "../messages.ts";
import { make, type Screen } from "../navigation.ts";
import type { Light, Pictures } from "../pictures.ts";
import type { PlayerState } from "../player.ts";
import { drawLogo } from "./logo.ts";

interface Deps {
  pictures: Pictures;
  light: Light;
  /** Hesap aynı anda tek yayına izin veriyor. */
  single(): boolean;
  onRetry(): void;
  onLeave(): void;
  onHidden(): void;
}

export interface PlayerScreen extends Screen {
  channel(channel: Channel): void;
  state(state: PlayerState): void;
}

const SILENT_MS = 8_000;

/** Tam ekran yayın; açılırken kanalın kendisi, kesilince nedeni görünür. */
export function playerScreen({ pictures, light, single, onRetry, onLeave, onHidden }: Deps): PlayerScreen {
  let current: Channel | undefined;
  let choice = 0;
  let quiet: ReturnType<typeof setTimeout> | undefined;

  const logo = make("aciliyor-logo");
  const number = make("aciliyor-no");
  const name = make("aciliyor-ad");
  const opening = make("aciliyor", "", logo, make("aciliyor-alt", "", number, name, make("aciliyor-durum", "Açılıyor")));
  const reason = make("hata-metni");
  const code = make("hata-kodu");
  const buttons = [make("dugme buyuk", "Yeniden dene"), make("dugme buyuk", "Listeye dön")];
  const failed = make("hata", "", reason, code, make("dugmeler", "", ...buttons));
  const silent = make("sessiz", SILENT_TEXT);
  const el = make("ekran oynatici", "", opening, failed, silent);

  const draw = () => buttons.forEach((button, i) => button.classList.toggle("odak", i === choice));

  async function show(channel: Channel): Promise<void> {
    logo.textContent = "";
    light.show(undefined, channel.name);
    const box = make("");
    const drawn = await drawLogo(box, channel, pictures, 460, 260);
    if (current !== channel) return;
    if (!drawn) {
      logo.textContent = channel.name;
      return;
    }
    logo.replaceChildren(box);
    const picture = await pictures.want(channel.logo!, 460, 260);
    if (current === channel && !opening.hidden) light.show(picture, channel.name);
  }

  return {
    el,
    channel: (channel) => {
      current = channel;
      number.textContent = String(channel.no ?? "");
      name.textContent = channel.name;
      void show(channel);
    },
    state: (state) => {
      opening.hidden = state.kind !== "opening";
      failed.hidden = state.kind !== "failed";
      clearTimeout(quiet);
      silent.hidden = state.kind !== "playing" || !state.silent;
      if (!silent.hidden) quiet = setTimeout(() => (silent.hidden = true), SILENT_MS);
      if (state.kind !== "failed") return;
      reason.textContent = playerText(state.code, single());
      code.textContent = state.code;
      choice = 0;
      draw();
    },
    press: (action) => {
      if (action === "back") return false;
      if (failed.hidden) return true;
      if (action === "left" || action === "right") choice = action === "right" ? 1 : 0;
      draw();
      if (action === "ok") (choice === 0 ? onRetry : onLeave)();
      return true;
    },
    hidden: onHidden,
  };
}
