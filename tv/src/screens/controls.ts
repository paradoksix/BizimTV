import type { Channel, Programme } from "../../../src/core/types.ts";
import { nowAndNext, remaining } from "../guide.ts";
import { type Action, make } from "../navigation.ts";
import type { Pictures } from "../pictures.ts";
import type { Shape } from "../player.ts";
import { drawLogo, tint } from "./logo.ts";
import { hoursOf, progressBar } from "./programme.ts";

interface Deps {
  pictures: Pictures;
  isFavorite(channel: Channel): boolean;
  programmes(channel: Channel): Promise<Programme[]>;
  hasPrevious(): boolean;
  shape(): Shape;
  onShape(shape: Shape): void;
  onList(): void;
  onPrevious(): void;
  onFavorite(): void;
  /** Kapandı; kendiliğinden de kapanabilir. */
  onClosed(): void;
}

export interface Controls {
  readonly el: HTMLElement;
  readonly isOpen: boolean;
  /** `shapes`: doğrudan görüntü seçenekleri açılır. */
  open(channel: Channel, shapes?: boolean): void;
  close(): void;
  press(action: Action): void;
  /** Favori dışarıdan değişti. */
  update(): void;
}

const OPEN_MS = 5_000;
const LOGO = { width: 92, height: 50 };
const SHAPES: { shape: Shape; label: string }[] = [
  { shape: "auto", label: "Otomatik" },
  { shape: "fit", label: "Sığdır" },
  { shape: "fill", label: "Doldur" },
];
const clock = new Intl.DateTimeFormat("tr-TR", { hour: "2-digit", minute: "2-digit" });

/** Yayının üstündeki denetimler. Dokunulmazsa kendisi kapanır. */
export function playerControls({ pictures, isFavorite, programmes, hasPrevious, shape, onShape, onList, onPrevious, onFavorite, onClosed }: Deps): Controls {
  let channel: Channel | undefined;
  let list: Programme[] = [];
  let closing: ReturnType<typeof setTimeout> | undefined;
  let chosen = 0;
  /** Görüntü seçenekleri açıksa odaktaki; `direct`: denetimlerden değil mavi tuşla açıldı. */
  let option: number | undefined;
  let direct = false;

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
  const buttons: { el: HTMLElement; shown(): boolean; run(): void }[] = [
    { el: make("dugme", "Kanallar"), shown: () => true, run: onList },
    { el: make("dugme", "Önceki kanal"), shown: hasPrevious, run: onPrevious },
    { el: make("dugme", "", star, make("", "Favori")), shown: () => true, run: onFavorite },
    { el: make("dugme", "", make("", "Görüntü"), value), shown: () => true, run: () => choose(false) },
  ];
  const options = SHAPES.map(({ label }) => make("secenek", label));
  const menu = make("secenekler", "", ...options);
  const el = make("denetimler", "", time, make("denetim-ustu", "", make("kimlik", "", logo, number, name), title, about), make("dugmeler", "", ...buttons.map((button) => button.el)), menu);
  el.hidden = true;

  const offered = () => buttons.filter(({ shown }) => shown());

  function draw(): void {
    if (!channel) return;
    const now = shape();
    time.textContent = clock.format();
    star.classList.toggle("dolu", isFavorite(channel));
    value.textContent = SHAPES.find((one) => one.shape === now)!.label;
    const shown = offered();
    chosen = Math.min(chosen, shown.length - 1);
    for (const button of buttons) {
      button.el.hidden = !button.shown();
      button.el.classList.toggle("odak", option === undefined && button === shown[chosen]);
    }
    // Program biliniyorsa başlık odur; kanalın adı yanında kalır.
    const { current } = nowAndNext(list, Date.now());
    title.textContent = current?.title ?? channel.name;
    name.textContent = current ? channel.name : "";
    about.hidden = !current;
    hours.textContent = current ? hoursOf(current) : "";
    bar.show(current);
    left.textContent = remaining(list, Date.now());
    menu.hidden = option === undefined;
    options.forEach((one, i) => {
      one.classList.toggle("odak", i === option);
      one.classList.toggle("secili", SHAPES[i]!.shape === now);
    });
  }

  function choose(fromKey: boolean): void {
    direct = fromKey;
    option = SHAPES.findIndex((one) => one.shape === shape());
    draw();
  }

  function touch(): void {
    clearTimeout(closing);
    closing = setTimeout(close, OPEN_MS);
  }

  function close(): void {
    if (el.hidden) return;
    clearTimeout(closing);
    option = channel = undefined;
    el.hidden = true;
    onClosed();
  }

  return {
    el,
    get isOpen() {
      return !el.hidden;
    },
    open: (next, shapes = false) => {
      channel = next;
      chosen = 0;
      option = undefined;
      number.textContent = String(next.no ?? "");
      list = [];
      void programmes(next).then((found) => {
        if (channel !== next) return;
        list = found;
        draw();
      });
      logo.textContent = "";
      tint(logo, next);
      const box = make("");
      void drawLogo(box, next, pictures, LOGO.width, LOGO.height).then((drawn) => drawn && channel === next && logo.replaceChildren(box));
      el.hidden = false;
      if (shapes) choose(true);
      draw();
      touch();
    },
    close,
    update: draw,
    press: (action) => {
      touch();
      if (action === "blue") {
        if (option === undefined) choose(true);
        else close();
        return;
      }
      if (option !== undefined) {
        if (action === "up") option = Math.max(0, option - 1);
        if (action === "down") option = Math.min(SHAPES.length - 1, option + 1);
        if (action === "ok") onShape(SHAPES[option]!.shape);
        if (action === "ok" || action === "back") {
          option = undefined;
          if (direct) return close();
        }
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
