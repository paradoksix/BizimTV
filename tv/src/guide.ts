import { SourceError } from "../../src/core/errors.ts";
import type { Channel, Fetch, Programme, Source, XtreamSource } from "../../src/core/types.ts";
import { fetchListings } from "../../src/core/xtream.ts";

const EMPTY_MS = 10 * 60_000;
const FAILED_MS = 60_000;
const KEPT = 200;
const AT_ONCE = 2;
/** Kısa rehberde dört program istenir; sağlayıcı daha çoğunu, bozuk ya da çok büyük yanıt da gönderebilir. */
const MAX_BYTES = 256 * 1024;
/** Tam rehber günlerce sürer. */
const MAX_FULL_BYTES = 2 * 1024 * 1024;
const MAX_PROGRAMMES = 4;
const MAX_TITLE = 300;
const FAR_MS = 48 * 3_600_000;
const MAX_CHECKED = 5;
/** Program saati en çok bu kadar kaydırılabilir. */
const REACH_MS = 12 * 3_600_000;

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

/** Sağlayıcının program bilgisi verip vermediği; sayılar kanal sayısıdır. */
export interface GuideCheck {
  asked: number;
  /** Süren programı gelen. */
  current: number;
  /** Programı gelen ama süreni olmayan: saatler kaymış. */
  shifted: number;
  /** Gelen programlar, kaydırmayla bugüne getirilemeyecek kadar eski ya da uzak. */
  stale: number;
  empty: number;
  /** Okunamayan; kodları `onTrouble` ile bildirilir. */
  failed: number;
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
            let wait = EMPTY_MS;
            const list = all === this.#known ? await this.#read(source, channel).catch((error: unknown) => {
              // Tanınmayan biçim bir dakikada değişmez; büyük olabilen tam rehber boşuna istenmesin.
              if (!(error instanceof Unreadable)) wait = FAILED_MS;
              if (all === this.#known) this.#deps.onTrouble(codeOf(error));
              return undefined;
            }) : undefined;
            const left = sane(list?.list ?? [], now());
            made.until = left[0]?.end ?? now() + wait;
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

  /** Kanalları sırayla sorar; bellektekini kullanmaz ve değiştirmez. Bu arada hesap ya da kaydırma değişirse sonuç yoktur. */
  async check(source: Source, channels: readonly Channel[]): Promise<GuideCheck | undefined> {
    const all = this.#known;
    const { now, onTrouble } = this.#deps;
    const result: GuideCheck = { asked: 0, current: 0, shifted: 0, stale: 0, empty: 0, failed: 0 };
    if (source.kind === "m3u") return result;
    for (const channel of channels.slice(0, MAX_CHECKED)) {
      const { list, missed } = await this.#read(source, channel).catch((error: unknown) => ({ list: [], missed: codeOf(error) }));
      if (all !== this.#known) return undefined;
      result.asked++;
      if (missed) {
        result.failed++;
        onTrouble(missed);
      } else if (list.length === 0) {
        result.empty++;
      } else if (nowAndNext(sane(list, now()), now()).current) {
        result.current++;
      } else {
        result[list.some(({ start, end }) => end > now() - REACH_MS && start < now() + REACH_MS) ? "shifted" : "stale"]++;
      }
    }
    return result;
  }

  /** Hesap ya da saat kaydırması değişti. */
  clear(): void {
    this.#known = new Map();
  }

  /** Kaydırılmış saatlerle; bitmiş programlar da bulunur. `missed`: program yok, ama tam rehber de okunamadı; hatanın kodu. */
  async #read(source: XtreamSource, { id }: Channel): Promise<{ list: Programme[]; missed?: string }> {
    const { fetch, shiftMin } = this.#deps;
    const shift = shiftMin() * 60_000;
    const bounded = (maxBytes: number): Fetch => Object.assign((url: string, init?: RequestInit) => fetch(url, init), { maxBytes });
    const short = () => fetchListings(source, id, "get_short_epg", bounded(MAX_BYTES));
    let missed: string | undefined;
    const full = () => fetchListings(source, id, "get_simple_data_table", bounded(MAX_FULL_BYTES)).catch((error: unknown) => {
      // Tam rehberi hiç olmayan sağlayıcı bu adrese anlaşılmayan bir yanıt verir; bu bir arıza değildir.
      if (codeOf(error) !== "bad_response") missed = codeOf(error);
      return { list: [], rows: 0 };
    });
    // Kısa rehber sağlayıcının "şimdi"sinden başlar; kaydırılınca süren program onun dışında kalır. Onu boş veren sağlayıcının da tam rehberi dolu olabilir.
    const order = shift === 0 ? [short, full] : [full, short];
    let unread = false;
    for (const ask of order) {
      const { list, rows } = await ask();
      if (list.length > 0) return { list: list.map(({ title, start, end }) => ({ title, start: start + shift, end: end + shift })) };
      unread ||= rows > 0;
    }
    if (unread) throw new Unreadable();
    return { list: [], ...(missed ? { missed } : {}) };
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

/** Programlar geldi ama adları ya da saatleri tanınan biçimde değil. */
class Unreadable extends Error {}

const codeOf = (error: unknown): string => (error instanceof Unreadable ? "program_bicimi" : error instanceof SourceError ? error.code : "bad_response");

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

/** Sınamanın ekrandaki sonucu. */
export function checkText({ asked, current, shifted, stale, empty, failed }: GuideCheck, kind: Source["kind"]): string {
  const why = "Nedeni olaylarda yazar.";
  if (kind === "m3u") return "M3U listesinde program bilgisi yoktur.";
  if (asked === 0) return "Sınanacak kanal yok.";
  if (current > 0) return `Program bilgisi geliyor.${current < asked ? ` Süren programı olan kanal: ${current} / ${asked}` : ""}`;
  if (shifted > 0) return "Programlar geliyor ama saatleri tutmuyor. Ayarlar > Program saati’nden kaydırın.";
  if (stale > 0) return "Programlar geliyor ama bugünü kapsamıyor; sağlayıcınızın rehberi güncel değil.";
  if (failed === asked) return `Program bilgisi okunamadı. ${why}`;
  if (failed > 0) return `Sorulan ${asked} kanaldan ${empty} tanesinin program bilgisi yok, ${failed} tanesininki okunamadı. ${why}`;
  return `Sağlayıcınız sorulan ${asked} kanal için program bilgisi vermiyor.`;
}
