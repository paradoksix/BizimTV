import type { Channel, Programme } from "../../../src/core/types.ts";
import { nowAndNext, remaining } from "../guide.ts";
import { type Action, make } from "../navigation.ts";
import type { Pictures } from "../pictures.ts";
import type { Shape } from "../player.ts";
import type { Track } from "../tracks.ts";
import { blankLogo, drawLogo } from "./logo.ts";
import { nameOfTrack, optionList, shapeChoices, shapeName, trackChoices } from "./options.ts";
import { hoursOf, progressBar } from "./programme.ts";

interface Deps {
  pictures: Pictures;
  isFavorite(channel: Channel): boolean;
  programmes(channel: Channel): Promise<Programme[]>;
  hasPrevious(): boolean;
  shape(): Shape;
  onShape(shape: Shape): void;
  /** Kanalın ses izleri; birden çoksa seçilebilir. */
  audio(): Track[];
  chosenAudio(): Track | undefined;
  onAudio(track: Track): void;
  onList(): void;
  onPrevious(): void;
  onFavorite(): void;
  /** Kapandı; kendiliğinden de kapanabilir. */
  onClosed(): void;
}

export interface Controls {
  readonly el: HTMLElement;
  readonly isOpen: boolean;
  /** `options`: doğrudan görüntü ya da ses seçenekleri açılır. */
  open(channel: Channel, options?: "shape" | "audio"): void;
  close(): void;
  press(action: Action): void;
  /** Favori dışarıdan değişti. */
  update(): void;
}

const OPEN_MS = 5_000;
const LOGO = { width: 108, height: 62 };
const clock = new Intl.DateTimeFormat("tr-TR", { hour: "2-digit", minute: "2-digit" });

/** Yayının üstündeki denetimler. Dokunulmazsa kendisi kapanır. */
export function playerControls({ pictures, isFavorite, programmes, hasPrevious, shape, onShape, audio, chosenAudio, onAudio, onList, onPrevious, onFavorite, onClosed }: Deps): Controls {
  let channel: Channel | undefined;
  let list: Programme[] = [];
  let closing: ReturnType<typeof setTimeout> | undefined;
  let chosen = 0;

  const time = make("saat");
  const logo = make("logo");
  const number = make("no");
  const name = make("ad");
  const title = make("baslik");
  const hours = make("");
  const bar = progressBar();
  const left = make("kalan");
  const about = make("yayin-programi", "", hours, bar.el, left);
  const star = make("yildiz");
  const value = make("deger");
  const sound = make("deger");
  const menu = optionList();
  const choose = (what: "shape" | "audio", fromKey: boolean) =>
    menu.open(() => (what === "shape" ? shapeChoices(shape(), onShape) : trackChoices(audio(), chosenAudio(), onAudio)), fromKey);
  const buttons: { el: HTMLElement; shown(): boolean; run(): void }[] = [
    { el: make("dugme", "Kanallar"), shown: () => true, run: onList },
    { el: make("dugme", "Önceki kanal"), shown: hasPrevious, run: onPrevious },
    { el: make("dugme", "", star, make("", "Favori")), shown: () => true, run: onFavorite },
    { el: make("dugme", "", make("", "Ses"), sound), shown: () => audio().length > 1, run: () => choose("audio", false) },
    { el: make("dugme", "", make("", "Görüntü"), value), shown: () => true, run: () => choose("shape", false) },
  ];
  const el = make("denetimler", "", time, make("denetim-ustu", "", make("kimlik", "", logo, number, name), title, about), make("dugmeler", "", ...buttons.map((button) => button.el)), menu.el);
  el.hidden = true;

  const offered = () => buttons.filter(({ shown }) => shown());

  function draw(): void {
    if (!channel) return;
    time.textContent = clock.format();
    star.classList.toggle("dolu", isFavorite(channel));
    value.textContent = shapeName(shape());
    sound.textContent = nameOfTrack(audio(), chosenAudio());
    const shown = offered();
    chosen = Math.min(chosen, shown.length - 1);
    for (const button of buttons) {
      button.el.hidden = !button.shown();
      button.el.classList.toggle("odak", !menu.isOpen && button === shown[chosen]);
    }
    // Program biliniyorsa başlık odur; kanalın adı yanında kalır.
    const { current } = nowAndNext(list, Date.now());
    title.textContent = current?.title ?? channel.name;
    name.textContent = current ? channel.name : "";
    about.hidden = !current;
    hours.textContent = current ? hoursOf(current) : "";
    bar.show(current);
    left.textContent = remaining(list, Date.now());
  }

  function touch(): void {
    clearTimeout(closing);
    closing = setTimeout(close, OPEN_MS);
  }

  function close(): void {
    if (el.hidden) return;
    clearTimeout(closing);
    menu.close();
    channel = undefined;
    el.hidden = true;
    onClosed();
  }

  return {
    el,
    get isOpen() {
      return !el.hidden;
    },
    open: (next, options) => {
      channel = next;
      chosen = 0;
      menu.close();
      number.textContent = String(next.no ?? "");
      list = [];
      void programmes(next).then((found) => {
        if (channel !== next) return;
        list = found;
        draw();
      });
      blankLogo(logo, next);
      void drawLogo(logo, next, pictures, LOGO.width, LOGO.height, () => channel === next);
      el.hidden = false;
      if (options) choose(options, true);
      draw();
      touch();
    },
    close,
    update: draw,
    press: (action) => {
      touch();
      const wanted = action === "blue" ? "shape" : action === "red" && audio().length > 1 ? "audio" : undefined;
      if (wanted) {
        if (menu.isOpen) return close();
        choose(wanted, true);
      } else if (menu.isOpen) {
        if (menu.press(action, false)) return close();
      } else if (action === "left" || action === "right") {
        chosen = Math.max(0, Math.min(chosen + (action === "right" ? 1 : -1), offered().length - 1));
      } else if (action === "ok") {
        offered()[chosen]!.run();
      } else if (action === "back") {
        return close();
      }
      draw();
    },
  };
}
