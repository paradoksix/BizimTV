import type { Channel, Fetch, Programme, Source } from "../../src/core/types.ts";
import { fetchShortEpg } from "../../src/core/xtream.ts";

const EMPTY_MS = 10 * 60_000;
const FAILED_MS = 60_000;
const KEPT = 200;
const AT_ONCE = 2;

interface Entry {
  list: Promise<Programme[]>;
  /** Bundan sonra yeniden istenir; yanıt gelene kadar yoktur. */
  until?: number;
}

/** Program bilgisi. Yalnızca sorulan kanal için istenir ve yalnızca bellekte durur. */
export class Guide {
  readonly #deps: { fetch: Fetch; now(): number };
  /** En son sorulan sondadır. */
  #known = new Map<string, Entry>();
  #waiting: (() => Promise<void>)[] = [];
  #running = 0;

  constructor(deps: { fetch: Fetch; now(): number }) {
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
            const list = all === this.#known ? await fetchShortEpg(source, channel.id, this.#deps.fetch).catch(() => undefined) : [];
            const left = list?.filter(({ end }) => end > now()) ?? [];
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

  /** Hesap değişti. */
  clear(): void {
    this.#known = new Map();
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
