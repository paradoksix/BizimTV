import type { Channel } from "../../src/core/types.ts";

interface Deps {
  /** O an gezilen kategorinin kanalları. */
  list(): readonly Channel[];
  /** Görünen bütün kanallar; numara burada aranır. */
  all(): readonly Channel[];
  current(): Channel | undefined;
  onPreview(view: { no: string; name?: string } | undefined): void;
  onOpen(channel: Channel): void;
}

const STEP_MS = 350;
const DIGITS_MS = 1_500;
const MISSING_MS = 2_000;
const MAX_DIGITS = 5;

/** CH ve sayı tuşlarıyla kanal seçme. Yalnızca son seçilen açılır; arada bağlantı kurulmaz. */
export class Zap {
  readonly #deps: Deps;
  #timer: ReturnType<typeof setTimeout> | undefined;
  /** CH ile üstünde durulan, daha açılmamış kanal. */
  #target: Channel | undefined;
  #typed = "";

  constructor(deps: Deps) {
    this.#deps = deps;
  }

  /** Seçilen kanalın adı ya da yazılan numara ekranda. */
  get busy(): boolean {
    return this.#timer !== undefined;
  }

  step(by: 1 | -1): void {
    const list = this.#deps.list();
    if (list.length === 0) return;
    const from = this.#target ?? this.#deps.current();
    const place = list.findIndex(({ id }) => id === from?.id);
    const next = list[place < 0 ? 0 : (place + by + list.length) % list.length]!;
    this.#typed = "";
    this.#target = next;
    this.#deps.onPreview({ no: String(next.no ?? ""), name: next.name });
    this.#after(STEP_MS, () => this.#open(next));
  }

  digit(value: number): void {
    this.#target = undefined;
    if (this.#typed.length < MAX_DIGITS) this.#typed += value;
    const no = this.#typed;
    const found = this.#deps.all().find((channel) => channel.no === Number(no));
    this.#deps.onPreview({ no, ...(found ? { name: found.name } : {}) });
    this.#after(DIGITS_MS, () => {
      if (found) return this.#open(found);
      this.#typed = "";
      this.#deps.onPreview({ no, name: "Bu numarada kanal yok" });
      this.#after(MISSING_MS, () => this.cancel());
    });
  }

  /** Bekleyeni bırakır. Bekleyen varsa `true`. */
  cancel(): boolean {
    if (this.#timer === undefined) return false;
    clearTimeout(this.#timer);
    this.#timer = this.#target = undefined;
    this.#typed = "";
    this.#deps.onPreview(undefined);
    return true;
  }

  #open(channel: Channel): void {
    this.cancel();
    this.#deps.onOpen(channel);
  }

  #after(ms: number, work: () => void): void {
    clearTimeout(this.#timer);
    this.#timer = setTimeout(work, ms);
  }
}
