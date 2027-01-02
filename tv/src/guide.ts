import { SourceError } from "../../src/core/errors.ts";
import type { Channel, Fetch, Programme, Source, XtreamSource } from "../../src/core/types.ts";
import { fetchGuide } from "../../src/core/xtream.ts";

const EMPTY_MS = 10 * 60_000;
const FAILED_MS = 60_000;
const KEPT = 200;
const AT_ONCE = 2;
/** Dört program istenir; sağlayıcı daha çoğunu, bozuk ya da çok büyük yanıt da gönderebilir. */
const MAX_BYTES = 256 * 1024;
/** Saat kaydırılınca günlerce süren tam rehber istenir. */
const MAX_FULL_BYTES = 2 * 1024 * 1024;
const MAX_PROGRAMMES = 4;
const MAX_TITLE = 300;
const FAR_MS = 48 * 3_600_000;

interface Entry {
  list: Promise<Programme[]>;
  /** Bundan sonra yeniden istenir; yanıt gelene kadar yoktur. */
  until?: number;
}

interface Deps {
  fetch: Fetch;
  now(): number;
  /** Program saatlerine eklenen dakika. Değişince `clear` çağrılır. */
  shiftMin(): number;
  /** Bir kanalın programı okunamadı. */
  onTrouble(code: string): void;
}

/** Program bilgisi. Yalnızca sorulan kanal için istenir ve yalnızca bellekte durur. */
export class Guide {
  readonly #deps: Deps;
  /** En son sorulan sondadır. */
  #known = new Map<string, Entry>();
  #waiting: (() => Promise<void>)[] = [];
  #running = 0;

  constructor(deps: Deps) {
    this.#deps = deps;
  }

  /** Süren program ve sonrakiler; bilgi yoksa boş. */
  async of(source: Source, channel: Channel): Promise<Programme[]> {
    if (source.kind === "m3u") return [];
    const { now } = this.#deps;
    const all = this.#known;
    let entry = all.get(channel.id);
    if (!entry || (entry.until !== undefined && entry.until <= now())) {
      const made: Entry = (entry = {
        list: new Promise((resolve) => {
          this.#waiting.push(async () => {
            const list = all === this.#known ? await this.#read(source, channel).catch((error: unknown) => {
              if (all === this.#known) this.#deps.onTrouble(codeOf(error));
              return undefined;
            }) : [];
            const left = sane(list ?? [], now());
            made.until = left[0]?.end ?? now() + (list ? EMPTY_MS : FAILED_MS);
            resolve(left);
          });
        }),
      });
      this.#next();
    }
    all.delete(channel.id);
    all.set(channel.id, entry);
    if (all.size > KEPT) all.delete(all.keys().next().value!);
    const list = await entry.list;
    // Beklerken hesap değişmiş olabilir.
    return all === this.#known ? list.filter(({ end }) => end > now()) : [];
  }

  /** Hesap ya da saat kaydırması değişti. */
  clear(): void {
    this.#known = new Map();
  }

  #read(source: XtreamSource, { id }: Channel): Promise<Programme[]> {
    const { fetch, now, shiftMin } = this.#deps;
    const shift = shiftMin();
    const bounded: Fetch = Object.assign((url: string, init?: RequestInit) => fetch(url, init), { maxBytes: shift === 0 ? MAX_BYTES : MAX_FULL_BYTES });
    return fetchGuide(source, id, bounded, now(), shift);
  }

  /** Son sorulan önce gelir; geçilen kanalların bilgisi beklenmesin. */
  async #next(): Promise<void> {
    if (this.#running >= AT_ONCE) return;
    const job = this.#waiting.pop();
    if (!job) return;
    this.#running++;
    await job();
    this.#running--;
    void this.#next();
  }
}

const codeOf = (error: unknown): string => (error instanceof SourceError ? error.code : "bad_response");

/** Süren ve yakındaki programlar; saati bozuk olanlar atılır. */
const sane = (list: Programme[], now: number): Programme[] =>
  list
    .filter(({ start, end }) => end > now && start < now + FAR_MS && end - start <= FAR_MS)
    .slice(0, MAX_PROGRAMMES)
    .map((programme) => ({ ...programme, title: programme.title.slice(0, MAX_TITLE) }));

export function nowAndNext(list: Programme[], now: number): { current?: Programme; next?: Programme } {
  const current = list.find(({ start, end }) => start <= now && now < end);
  const next = list.find(({ start }) => start >= (current?.end ?? now));
  return { ...(current ? { current } : {}), ...(next ? { next } : {}) };
}

/** "46 dk kaldı, sonra Belgesel"; süren program yoksa boş. */
export function remaining(list: Programme[], now: number): string {
  const { current, next } = nowAndNext(list, now);
  if (!current) return "";
  const minutes = Math.ceil((current.end - now) / 60_000);
  const hours = Math.floor(minutes / 60);
  const left = [...(hours > 0 ? [`${hours} sa`] : []), ...(minutes % 60 > 0 || hours === 0 ? [`${minutes % 60} dk`] : [])].join(" ");
  return `${left} kaldı${next ? `, sonra ${next.title}` : ""}`;
}
