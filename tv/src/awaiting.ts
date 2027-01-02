/** Dolan yerler bu sayıyı aşınca boşalanlar ayıklanır. */
const ROOM = 200;

/**
 * Resmi daha gelmemiş kutular. Ekrandan kaldırılan satırı bellekte tutmaz: gizli ekranlar da yeniden çizilir
 * ama orada resim istenmez, eskileri bir sonraki gösterilişe kadar birikirdi.
 */
export class Awaiting<T> {
  #refs: WeakRef<HTMLElement>[] = [];
  #room = ROOM;
  readonly #info = new WeakMap<HTMLElement, T>();

  add(el: HTMLElement, info: T): void {
    if (!this.#info.has(el)) this.#refs.push(new WeakRef(el));
    this.#info.set(el, info);
    if (this.#refs.length <= this.#room) return;
    this.#refs = this.#refs.filter((ref) => ref.deref() !== undefined);
    this.#room = Math.max(ROOM, 2 * this.#refs.length);
  }

  has(el: HTMLElement): boolean {
    return this.#info.has(el);
  }

  delete(el: HTMLElement): void {
    this.#info.delete(el);
  }

  /** Ekranda duranlar, eklenme sırasıyla; kalkmış olanlar unutulur. */
  shown(): [HTMLElement, T][] {
    const all = this.#refs.flatMap((ref): [HTMLElement, T][] => {
      const el = ref.deref();
      const info = el && this.#info.get(el);
      if (!el || info === undefined) return [];
      if (el.isConnected) return [[el, info]];
      this.#info.delete(el);
      return [];
    });
    this.#refs = all.map(([el]) => new WeakRef(el));
    return all;
  }

  get size(): number {
    return this.#refs.length;
  }
}
