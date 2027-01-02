export type Action = "up" | "down" | "left" | "right" | "ok" | "back" | "next" | "previous" | "list" | "red" | "green" | "yellow" | "blue" | `digit${number}`;

/** Kaydedilmeden gelen tuşlar. */
const ALWAYS: Partial<Record<number, Action>> = { 38: "up", 40: "down", 37: "left", 39: "right", 13: "ok", 10009: "back" };
/** Kaydedilmesi gereken tuşlar. CH'ye basma `Guide` gönderir (TV'de ölçüldü). */
const NAMED: Record<string, Action> = {
  ChannelUp: "next", ChannelDown: "previous", Guide: "list", ColorF0Red: "red", ColorF1Green: "green", ColorF2Yellow: "yellow", ColorF3Blue: "blue",
  ...Object.fromEntries(Array.from({ length: 10 }, (_, i) => [String(i), `digit${i}` as const])),
};
export const KEYS: readonly string[] = Object.keys(NAMED);

/** `names`: TV'nin kaydettiği tuşlar. Desteklenmeyen tuş hiçbir şey yapmaz. */
export const actionOf = (keyCode: number, names: ReadonlyMap<number, string>): Action | undefined => ALWAYS[keyCode] ?? NAMED[names.get(keyCode) ?? ""];

/** Basılı tutulunca yinelenenler. */
const REPEATED: readonly Action[] = ["up", "down", "left", "right", "next", "previous"];
/** Yazı alanındayken de uygulamanın işidir. Sayı orada yazının kendisidir. */
export const inField = (action: Action): boolean => Object.values(ALWAYS).includes(action);

/** TV klavyesinin Bitti ve Vazgeç tuşları. */
export const DONE_KEYS: readonly number[] = [65376, 13];
export const CANCEL_KEYS: readonly number[] = [65385, 10009];

export interface Screen {
  readonly el: HTMLElement;
  /** Tuşu kullandıysa `true`. Kullanılmayan Geri bir önceki ekrana döner. */
  press(action: Action, held: boolean): boolean;
  shown?(): void;
  hidden?(): void;
}

export interface Question {
  title: string;
  text?: string;
  /** Onay düğmesinin yazısı. */
  action: string;
  run(): void;
}

export function make(className: string, text = "", ...children: HTMLElement[]): HTMLElement {
  const el = document.createElement("div");
  el.className = className;
  el.textContent = text;
  el.append(...children);
  return el;
}

/** Ekran yığını. Tuşları üstteki ekrana ya da açık soruya verir. */
export class Navigator {
  readonly #root: HTMLElement;
  readonly #onExit: () => void;
  #stack: Screen[] = [];
  /** Tuş ekranı değiştirdi; basılı kaldıkça yenisine geçmez. */
  #swallow = false;
  #question: { el: HTMLElement; press(action: Action): void } | undefined;

  constructor(root: HTMLElement, onExit: () => void) {
    this.#root = root;
    this.#onExit = onExit;
  }

  open(screen: Screen): void {
    this.#leave();
    this.#stack.push(screen);
    this.#enter();
  }

  /** Öteki ekranların hepsini kapatır. */
  replace(screen: Screen): void {
    this.#leave();
    for (const { el } of this.#stack) el.remove();
    this.#stack = [screen];
    this.#enter();
  }

  /** İlk ekranın üstündekilerin yerine geçer; sekme değiştikçe yığın büyümez. */
  over(screen: Screen): void {
    this.#leave();
    this.#cut(1);
    this.#stack.push(screen);
    this.#enter();
  }

  /** Bu sıradan sonrakileri kapatır. Aynı ekran altta da duruyorsa sayfada kalır, yalnızca gizlidir. */
  #cut(from: number): void {
    for (const { el } of this.#stack.splice(from)) if (!this.#stack.some((screen) => screen.el === el)) el.remove();
  }

  /** Altta duran ekrana döner; üstündekiler kapanır. Altta değilse `false`. */
  returnTo(screen: Screen): boolean {
    const place = this.#stack.lastIndexOf(screen, -2);
    if (place < 0) return false;
    this.#leave();
    this.#cut(place + 1);
    this.#enter();
    return true;
  }

  back(): void {
    if (this.#stack.length < 2) {
      this.ask({ title: "ViTV’den çıkılsın mı?", action: "Çık", run: this.#onExit });
      return;
    }
    this.#leave();
    this.#cut(this.#stack.length - 1);
    this.#enter();
  }

  /** Onay ister. İlk odak "Vazgeç"tedir; Geri de vazgeçer. */
  ask({ title, text, action, run }: Question): void {
    this.#dismiss();
    const buttons = [make("dugme", "Vazgeç"), make("dugme", action)];
    let chosen = 0;
    const draw = () => buttons.forEach((button, i) => button.classList.toggle("odak", i === chosen));
    const el = make("soru", "", make("soru-kutusu", "", make("soru-basligi", title), ...(text ? [make("soru-metni", text)] : []), make("dugmeler", "", ...buttons)));
    this.#question = {
      el,
      press: (pressed) => {
        if (pressed === "left" || pressed === "right") {
          chosen = pressed === "right" ? 1 : 0;
          draw();
        } else if (pressed === "back" || pressed === "ok") {
          this.#dismiss();
          if (pressed === "ok" && chosen === 1) run();
        }
      },
    };
    draw();
    this.#root.append(el);
    this.#behind(true);
  }

  #dismiss(): void {
    this.#question?.el.remove();
    this.#question = undefined;
    this.#behind(false);
  }

  /** Soru açıkken arkadaki ekranın odağı görünmez; ekranda tek odak kalır. */
  #behind(on: boolean): void {
    const el = this.#stack.at(-1)?.el;
    if (el) el.inert = on;
  }

  press(action: Action, held: boolean): void {
    // Basılı tutulan OK ve Geri'nin yinelenmesi ekranları art arda açıp kapatırdı.
    if (held && (this.#swallow || !REPEATED.includes(action))) return;
    const before = this.#stack.at(-1);
    if (!held) this.#swallow = false;
    if (this.#question) this.#question.press(action);
    else if (!this.#stack.at(-1)?.press(action, held) && action === "back") this.back();
    if (this.#stack.at(-1) !== before) this.#swallow = true;
  }

  #leave(): void {
    this.#dismiss();
    const top = this.#stack.at(-1);
    if (!top) return;
    top.el.hidden = true;
    top.hidden?.();
  }

  #enter(): void {
    const top = this.#stack.at(-1)!;
    top.el.hidden = false;
    this.#root.append(top.el);
    top.shown?.();
  }
}
