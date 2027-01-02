export interface Digit {
  digit: number;
  focused: boolean;
}

/** Kumandayla yazılan süre: saat (uzun filmde), dakika, saniye. Her hane ayrı seçilir. */
export class TimeEntry {
  readonly #digits: number[];
  /** Hanenin en büyük değeri. */
  readonly #limits: number[];
  #at = 0;

  constructor(ms: number, total: number) {
    const hours = Math.min(9, Math.floor(total / 3_600_000));
    const seconds = Math.floor(ms / 1_000);
    const two = (value: number) => [Math.floor(value / 10), value % 10];
    this.#digits = [...(hours > 0 ? [Math.min(hours, Math.floor(seconds / 3_600))] : []), ...two(Math.floor(seconds / 60) % 60), ...two(seconds % 60)];
    this.#limits = [...(hours > 0 ? [hours] : []), 5, 9, 5, 9];
  }

  move(step: number): void {
    this.#at = Math.max(0, Math.min(this.#at + step, this.#digits.length - 1));
  }

  /** Haneyi artırır ya da azaltır; uçta başa döner. */
  change(step: 1 | -1): void {
    const count = this.#limits[this.#at]! + 1;
    this.#digits[this.#at] = (this.#digits[this.#at]! + step + count) % count;
  }

  /** Sayı tuşu. Haneye sığmayan sayı yazılmaz. */
  type(digit: number): void {
    if (digit > this.#limits[this.#at]!) return;
    this.#digits[this.#at] = digit;
    this.move(1);
  }

  get ms(): number {
    const [s1, s10, m1, m10, hour = 0] = this.#digits.toReversed() as [number, number, number, number, number?];
    return ((hour * 60 + m10 * 10 + m1) * 60 + s10 * 10 + s1) * 1_000;
  }

  /** Ekrandaki haneler: aralarına iki nokta gelecek kümeler. */
  get groups(): Digit[][] {
    const all = this.#digits.map((digit, i) => ({ digit, focused: i === this.#at }));
    return [...(all.length > 4 ? [all.slice(0, 1)] : []), all.slice(-4, -2), all.slice(-2)];
  }
}
