export type Verdict =
  | { kind: "retry"; afterMs: number }
  /** İnternet yok: deneme sayılmaz, gelince açılır. */
  | { kind: "wait" }
  /** `closed`: kanal açılmıyor. `taken`: hesabı başka bir cihaz açmış olabilir. */
  | { kind: "stop"; reason: "closed" | "taken" };

/** Kopan yayının açılma aralıkları. */
const DELAYS_MS = [0, 2_000, 5_000, 10_000, 20_000];
/** Hiç oynamamış kanal: sağlayıcı az önce kapanan yayını kısa süre daha açık sayabilir. */
const FIRST_DELAY_MS = 2_000;
const SHORT_MS = 30_000;
const STEADY_MS = 60_000;
/** Başka cihazla birbirini kesmemek için. */
const MAX_TAKEN = 2;
const WINDOW_MS = 10 * 60_000;
const MAX_OPENINGS = 15;

/** Kapanan yayının yeniden açılıp açılmayacağına karar verir. Yalnızca olay ve saat alır. */
export class Watchdog {
  readonly #now: () => number;
  /** Açılışların saatleri; eskiler sorulunca atılır. */
  #openings: number[] = [];
  #played = false;
  #playingSince: number | undefined;
  /** Yayın sağlam oynamadan verilen yeniden açma kararları. */
  #retries = 0;
  /** Art arda kısa süren açılışlar. Uzun süren yayının kesilmesi sırayı başlatır. */
  #short = 0;

  constructor(now: () => number) {
    this.#now = now;
  }

  /** Kullanıcı kanal seçti ya da "Yeniden dene" dedi. */
  reset(): void {
    this.#openings = [];
    this.#played = false;
    this.#playingSince = undefined;
    this.#retries = this.#short = 0;
  }

  opening(): void {
    this.#playingSince = undefined;
    this.#openings.push(this.#now());
  }

  playing(): void {
    this.#played = true;
    this.#playingSince = this.#now();
  }

  /** Yayın açılmadı, koptu ya da dondu. `reached`: oynamadan kesildi ama veri gelmişti, yani bağlantı kurulmuştu. */
  failed(offline: boolean, reached = false): Verdict {
    const now = this.#now();
    const lasted = this.#playingSince === undefined ? undefined : now - this.#playingSince;
    this.#playingSince = undefined;
    if (lasted !== undefined && lasted >= STEADY_MS) this.#retries = this.#short = 0;
    if (offline) return { kind: "wait" };

    // Öteki cihaz yayını daha tampon dolarken de kesebilir.
    const played = lasted ?? (reached && this.#played ? 0 : undefined);
    if (played !== undefined) {
      if (played >= SHORT_MS) this.#short = Math.max(this.#short, 1);
      else if (this.#short >= MAX_TAKEN) return { kind: "stop", reason: "taken" };
      else this.#short++;
    }
    this.#openings = this.#openings.filter((at) => now - at < WINDOW_MS);
    const delays = this.#played ? DELAYS_MS : [FIRST_DELAY_MS];
    const afterMs = delays[this.#retries];
    if (afterMs === undefined || this.#openings.length >= MAX_OPENINGS) return { kind: "stop", reason: "closed" };
    this.#retries++;
    return { kind: "retry", afterMs };
  }
}
