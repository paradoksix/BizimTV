const WHERES = ["canli", "film", "liste", "arsiv", "program", "yedek", "uygulama"] as const;
/** Sorunun çıktığı yer. */
export type Where = (typeof WHERES)[number];

export interface Happening {
  at: number;
  where: Where;
  code: string;
  /** Art arda kaç kez; 1 ise yoktur. */
  times?: number;
}

const MAX = 20;
const SAVE_MS = 30_000;
/** Bundan büyük sayı tarih değildir. */
const MAX_MOMENT = 8.64e15;

/** Kod yalnızca harf, rakam ve çizgidir. Noktaya izin yok: sunucu adı ve IP adresi de kod sayılırdı. */
export const plainCode = (raw: unknown): string => (typeof raw === "string" && /^[A-Za-z0-9_-]{1,40}$/.test(raw) ? raw : "BILINMIYOR");

const isCount = (value: unknown, least: number, most: number): value is number => Number.isInteger(value) && (value as number) >= least && (value as number) <= most;

function readRow(raw: unknown): Happening[] {
  const { at, where, code, times } = (raw ?? {}) as Record<string, unknown>;
  if (!isCount(at, 0, MAX_MOMENT) || !WHERES.includes(where as Where) || typeof code !== "string" || plainCode(code) !== code) return [];
  return [{ at, where: where as Where, code, ...(isCount(times, 2, Number.MAX_SAFE_INTEGER) ? { times } : {}) }];
}

const isSame = (a: Happening, b: Happening): boolean => a.where === b.where && a.code === b.code;

interface Deps {
  now(): number;
  save(all: Happening[]): void;
}

/** Ters giden son işler: yalnızca yer, kod ve saat. Ad, adres ve hata iletisi yazılmaz. */
export class Journal {
  readonly #deps: Deps;
  /** Yeniden eskiye. */
  #all: Happening[];
  /** Son yazıştan beri değişti. */
  #dirty = false;
  #resting: ReturnType<typeof setTimeout> | undefined;

  constructor(saved: unknown, deps: Deps) {
    this.#deps = deps;
    this.#all = (Array.isArray(saved) ? saved : []).flatMap(readRow).slice(0, MAX);
  }

  /** Yeniden eskiye, en çok 20. */
  get all(): readonly Happening[] {
    return this.#all;
  }

  add(where: Where, raw: unknown): void {
    const fresh: Happening = { at: this.#deps.now(), where, code: plainCode(raw) };
    const [last, ...rest] = this.#all;
    if (last && isSame(last, fresh)) this.#all = [{ ...fresh, times: (last.times ?? 1) + 1 }, ...rest];
    else this.#all = this.#trimmed([fresh, ...this.#all]);
    this.#dirty = true;
    if (this.#resting === undefined) this.flush();
  }

  /** Bekleyeni hemen yazar; uygulama gizlenirken çağrılır. */
  flush(): void {
    if (!this.#dirty) return;
    this.#dirty = false;
    clearTimeout(this.#resting);
    this.#resting = setTimeout(() => {
      this.#resting = undefined;
      this.flush();
    }, SAVE_MS);
    this.#deps.save(this.#all);
  }

  /** Yer açılırken önce yenisi de bulunan eski satır düşer: dakikada bir yinelenen iki sorun ötekileri silmesin. */
  #trimmed(all: Happening[]): Happening[] {
    if (all.length <= MAX) return all;
    const repeated = all.findLastIndex((row, i) => all.findIndex((other) => isSame(other, row)) < i);
    return all.toSpliced(repeated < 0 ? all.length - 1 : repeated, 1);
  }
}
