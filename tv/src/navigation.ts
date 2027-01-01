export type Action = "up" | "down" | "left" | "right" | "ok" | "back";

const KEYS: Partial<Record<number, Action>> = { 38: "up", 40: "down", 37: "left", 39: "right", 13: "ok", 10009: "back" };

/** Desteklenmeyen tuş hiçbir şey yapmaz. */
export const actionOf = (keyCode: number): Action | undefined => KEYS[keyCode];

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

  back(): void {
    if (this.#stack.length < 2) {
      this.ask({ title: "ViTV’den çıkılsın mı?", action: "Çık", run: this.#onExit });
      return;
    }
    this.#leave();
    this.#stack.pop()!.el.remove();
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
    if (held && (action === "ok" || action === "back")) return;
    if (this.#question) this.#question.press(action);
    else if (!this.#stack.at(-1)?.press(action, held) && action === "back") this.back();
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
