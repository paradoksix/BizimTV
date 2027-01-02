import { scrollBar, windowOf } from "./long-list.ts";
import { make } from "./navigation.ts";

const COLUMNS = 7;
/** Afişlerin aralığı ve görünen satır; `app.css` ile aynıdır. */
const PITCH = 244;
const ROW_HEIGHT = 374;
const ROWS = 2;
const SPARE = 1;

/** Kategorinin bütün afişleri, yedi sütunda. Yalnızca görünen satırlar çizilir. */
export class PosterGrid<T> {
  readonly #draw: (item: T) => HTMLElement;
  readonly #strip = make("serit");
  readonly #bar = scrollBar();
  readonly #drawn = new Map<number, HTMLElement>();
  #items: readonly T[] = [];
  #index = 0;
  #top = 0;
  #active = false;

  constructor(host: HTMLElement, { draw }: { draw(item: T): HTMLElement }) {
    this.#draw = draw;
    host.append(this.#strip, this.#bar.el);
  }

  get index(): number {
    return this.#index;
  }

  get item(): T | undefined {
    return this.#items[this.#index];
  }

  /** Var olmayan odak en yakın afişe çekilir. */
  set(items: readonly T[], focus: number): void {
    for (const el of this.#drawn.values()) el.remove();
    this.#drawn.clear();
    this.#items = items;
    this.#index = Math.max(0, Math.min(focus, items.length - 1));
    this.#show();
  }

  /** Odak yer değiştirdiyse `true`. Kısa olan son satırda en yakın afişe gidilir. */
  move(columns: number, rows: number): boolean {
    const column = (this.#index % COLUMNS) + columns;
    const row = Math.floor(this.#index / COLUMNS) + rows;
    const last = this.#items.length - 1;
    if (column < 0 || column >= COLUMNS || row < 0 || row > Math.floor(last / COLUMNS)) return false;
    const next = rows !== 0 ? Math.min(row * COLUMNS + column, last) : row * COLUMNS + column;
    if (next > last || next === this.#index) return false;
    this.#index = next;
    this.#show();
    return true;
  }

  activate(on: boolean): void {
    this.#active = on;
    this.#show();
  }

  #show(): void {
    const count = Math.ceil(this.#items.length / COLUMNS);
    const { top, from, to } = windowOf(Math.floor(this.#index / COLUMNS), this.#top, ROWS, count, SPARE);
    this.#top = top;
    const [first, end] = [from * COLUMNS, Math.min(to * COLUMNS, this.#items.length)];
    for (const [index, el] of this.#drawn) {
      if (index >= first && index < end) continue;
      el.remove();
      this.#drawn.delete(index);
    }
    for (let index = first; index < end; index++) {
      let el = this.#drawn.get(index);
      if (!el) {
        el = this.#draw(this.#items[index]!);
        el.style.transform = `translate(${(index % COLUMNS) * PITCH}px, ${Math.floor(index / COLUMNS) * ROW_HEIGHT}px)`;
        this.#strip.append(el);
        this.#drawn.set(index, el);
      }
      el.classList.toggle("odak", this.#active && index === this.#index);
    }
    this.#strip.style.transform = `translateY(${-top * ROW_HEIGHT}px)`;
    this.#bar.show(top, ROWS, count);
  }
}
