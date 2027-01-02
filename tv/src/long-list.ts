import { make } from "./navigation.ts";

/**
 * Çizilecek satırlar. `top`, şimdi en üstte duran satırdır; odak görünüyorsa değişmez.
 * Görünen satırların iki yanında `spare` satır hazır bekler.
 */
export function windowOf(focus: number, top: number, rows: number, count: number, spare: number): { top: number; from: number; to: number } {
  const wanted = focus < top ? focus : focus >= top + rows ? focus - rows + 1 : top;
  const first = Math.max(0, Math.min(wanted, count - rows));
  return { top: first, from: Math.max(0, first - spare), to: Math.min(count, first + rows + spare) };
}

/** Uzun listenin yanındaki kaydırma göstergesi. */
export function scrollBar(): { el: HTMLElement; show(top: number, rows: number, count: number): void } {
  const thumb = make("cubuk-ucu");
  const el = make("cubuk", "", thumb);
  return {
    el,
    show: (top, rows, count) => {
      el.hidden = count <= rows;
      if (count <= rows) return;
      // Uç, yüzde olarak büyür ve kayar; çok uzun listede de görünür kalır.
      const size = Math.max(0.06, rows / count);
      thumb.style.transform = `translateY(${((top / (count - rows)) * (1 - size) * 100).toFixed(3)}%) scaleY(${size.toFixed(4)})`;
    },
  };
}

const SPARE = 2;

interface Options<T> {
  rowHeight: number;
  /** Aynı anda görünen satır. */
  rows: number;
  draw(item: T, index: number): HTMLElement;
  onFocus?(item: T, index: number): void;
}

/** Yalnızca görünen satırları çizen, tek odaklı liste. Uçta durur, başa dönmez. */
export class LongList<T> {
  readonly #options: Options<T>;
  readonly #strip = make("serit");
  readonly #bar = scrollBar();
  readonly #drawn = new Map<number, HTMLElement>();
  #items: T[] = [];
  #index = 0;
  #top = 0;
  #active = false;

  constructor(host: HTMLElement, options: Options<T>) {
    this.#options = options;
    host.append(this.#strip, this.#bar.el);
  }

  get index(): number {
    return this.#index;
  }

  get item(): T | undefined {
    return this.#items[this.#index];
  }

  /** Listeyi değiştirir. Var olmayan odak en yakın satıra çekilir. */
  set(items: T[], focus: number): void {
    for (const row of this.#drawn.values()) row.remove();
    this.#drawn.clear();
    this.#items = items;
    this.#index = Math.max(0, Math.min(focus, items.length - 1));
    this.#draw();
  }

  /** Odak yer değiştirdiyse `true`. */
  move(step: number): boolean {
    const next = Math.max(0, Math.min(this.#index + step, this.#items.length - 1));
    if (next === this.#index || this.#items.length === 0) return false;
    this.#index = next;
    this.#draw();
    return true;
  }

  /** Odak bu listede mi. Değilse hiçbir satır odakta görünmez. */
  activate(on: boolean): void {
    this.#active = on;
    this.#draw();
  }

  #draw(): void {
    const { rowHeight, rows, draw, onFocus } = this.#options;
    const count = this.#items.length;
    const { top, from, to } = windowOf(this.#index, this.#top, rows, count, SPARE);
    this.#top = top;
    for (const [index, row] of this.#drawn) {
      if (index >= from && index < to) continue;
      row.remove();
      this.#drawn.delete(index);
    }
    for (let index = from; index < to; index++) {
      let row = this.#drawn.get(index);
      if (!row) {
        row = draw(this.#items[index]!, index);
        row.style.transform = `translateY(${index * rowHeight}px)`;
        this.#strip.append(row);
        this.#drawn.set(index, row);
      }
      row.classList.toggle("odak", this.#active && index === this.#index);
      row.classList.toggle("secili", index === this.#index);
    }
    this.#strip.style.transform = `translateY(${-top * rowHeight}px)`;
    this.#bar.show(top, rows, count);
    const item = this.#items[this.#index];
    if (item !== undefined && this.#active) onFocus?.(item, this.#index);
  }
}
