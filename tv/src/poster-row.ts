import { windowOf } from "./long-list.ts";
import { make } from "./navigation.ts";
import type { ListedTitle } from "./viewer.ts";

/** Afişin eni ve aralığı; `app.css` ile aynıdır. */
const PITCH = 244;
/** Bütünüyle görünen afiş. */
const VISIBLE = 7;
const SPARE = 2;

interface Options<T> {
  draw(item: T): HTMLElement;
}

/** Yalnızca görünen afişleri çizen yatay liste. Uçta durur, başa dönmez. */
export class PosterRow<T extends ListedTitle = ListedTitle> {
  readonly #options: Options<T>;
  readonly #strip = make("serit");
  readonly #drawn = new Map<number, HTMLElement>();
  #items: readonly T[] = [];
  #index = 0;
  #left = 0;
  #active = false;

  constructor(host: HTMLElement, options: Options<T>) {
    this.#options = options;
    host.append(this.#strip);
  }

  get index(): number {
    return this.#index;
  }

  get item(): T | undefined {
    return this.#items[this.#index];
  }

  /** Satırı değiştirir. Var olmayan odak en yakın afişe çekilir. */
  set(items: readonly T[], focus: number): void {
    for (const el of this.#drawn.values()) el.remove();
    this.#drawn.clear();
    this.#items = items;
    this.#index = Math.max(0, Math.min(focus, items.length - 1));
    this.#draw();
  }

  /** Odak yer değiştirdiyse `true`. */
  move(step: number): boolean {
    const next = Math.max(0, Math.min(this.#index + step, this.#items.length - 1));
    if (next === this.#index) return false;
    this.#index = next;
    this.#draw();
    return true;
  }

  /** Odak bu satırda mı. */
  activate(on: boolean): void {
    this.#active = on;
    this.#draw();
  }

  #draw(): void {
    const { top, from, to } = windowOf(this.#index, this.#left, VISIBLE, this.#items.length, SPARE);
    this.#left = top;
    for (const [index, el] of this.#drawn) {
      if (index >= from && index < to) continue;
      el.remove();
      this.#drawn.delete(index);
    }
    for (let index = from; index < to; index++) {
      let el = this.#drawn.get(index);
      if (!el) {
        el = this.#options.draw(this.#items[index]!);
        el.style.transform = `translateX(${index * PITCH}px)`;
        this.#strip.append(el);
        this.#drawn.set(index, el);
      }
      el.classList.toggle("odak", this.#active && index === this.#index);
    }
    this.#strip.style.transform = `translateX(${-top * PITCH}px)`;
  }
}
