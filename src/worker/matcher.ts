import type { Info } from "../core/library.ts";
import { findImdb, matchKey, type Query, queryOf } from "../core/match.ts";
import type { Fetch, Kind, Title } from "../core/types.ts";

/** Ücretsiz planda bir çalışma en çok 50 dış istek yapabilir. */
const MAX_REQUESTS = 45;
/** Bir adın kararı en çok bu kadar istek harcar. */
const MAX_PER_TITLE = 3;
const PARALLEL = 5;
/** Kataloğa sonradan eklenen filmler için eşleşmeyen adlar arada bir yeniden sorulur. */
const RETRY_UNMATCHED_MS = 30 * 24 * 3_600_000;

/** Bir film ya da dizi, eşleşme anahtarıyla. */
export interface Item {
  key: string;
  kind: Kind;
  title: Title;
  query: Query;
}

export interface Counts {
  titles: number;
  matched: number;
  waiting: number;
}

interface Row {
  key: string;
  imdb: string | null;
  at: number;
}

/** Hangi adın hangi IMDb numarasına karşılık geldiğini tutar. Ad saklanmaz, yalnızca özeti durur. */
export class Matcher {
  readonly #sql: SqlStorage;

  constructor(sql: SqlStorage) {
    this.#sql = sql;
    sql.exec(`
      CREATE TABLE IF NOT EXISTS match (key TEXT PRIMARY KEY, imdb TEXT, at INTEGER);
      CREATE INDEX IF NOT EXISTS match_imdb ON match (imdb);
    `);
  }

  static of(kind: Kind, title: Title, now: number): Item {
    const query = queryOf(title, now);
    return { key: matchKey(kind, query), kind, title, query };
  }

  /** Bu içeriğe eşleşen adların anahtarları. */
  keysOf(imdb: string): Set<string> {
    return new Set(this.#sql.exec<{ key: string }>("SELECT key FROM match WHERE imdb = ?", imdb).toArray().map(({ key }) => key));
  }

  /** Eşleşen anahtarların IMDb numaraları. */
  imdbOf(keys: Iterable<string>): Map<string, string> {
    const found = new Map<string, string>();
    for (const key of new Set(keys)) {
      const [row] = this.#sql.exec<{ imdb: string }>("SELECT imdb FROM match WHERE key = ? AND imdb IS NOT NULL", key).toArray();
      if (row) found.set(key, row.imdb);
    }
    return found;
  }

  /** Hiç sorulmamış ya da sorulalı çok olmuş adlar; aynı filmin sürümleri bir kez sorulur. */
  pending(titles: Item[], now: number): Item[] {
    const rows = this.#rows();
    const waiting = new Map(titles.filter(({ key }) => isWaiting(rows.get(key), now)).map((item) => [item.key, item]));
    return [...waiting.values()];
  }

  counts(titles: Item[], now: number): Counts {
    const rows = this.#rows();
    return {
      titles: titles.length,
      matched: titles.filter(({ key }) => rows.get(key)?.imdb).length,
      waiting: titles.filter(({ key }) => isWaiting(rows.get(key), now)).length,
    };
  }

  write(done: Map<string, string | null>, now: number): void {
    for (const [key, imdb] of done) this.#sql.exec("INSERT OR REPLACE INTO match VALUES (?, ?, ?)", key, imdb, now);
  }

  /**
   * Bekleyen adların bir bölümünü sorar, sonucu yazmaz. `failed`: katalog ya da sağlayıcı yanıt vermiyor,
   * ara verilmelidir. Sağlayıcı başka filmleri yanıtlarken yalnızca birinde hata veriyorsa o filmin bilgisi
   * yok sayılır; yoksa tek bir bozuk kayıt bütün işi durdururdu.
   */
  async round(
    pending: Item[],
    f: Fetch,
    info: (kind: Kind, titleId: string) => Promise<Info>,
  ): Promise<{ done: Map<string, string | null>; failed: boolean }> {
    const done = new Map<string, string | null>();
    const withoutInfo: string[] = [];
    let informed = false;
    let failed = false;
    let budget = MAX_REQUESTS;
    let next = 0;

    const work = async (): Promise<void> => {
      while (!failed && budget >= MAX_PER_TITLE && next < pending.length) {
        const { key, kind, title, query } = pending[next++]!;
        budget -= MAX_PER_TITLE;
        let infoFailed = false;
        try {
          const { imdb, requests } = await findImdb(kind, query, f, async () => {
            try {
              const detail = await info(kind, title.id);
              informed = true;
              return detail;
            } catch (error) {
              infoFailed = true;
              throw error;
            }
          });
          budget += MAX_PER_TITLE - requests;
          done.set(key, imdb);
        } catch {
          if (infoFailed) withoutInfo.push(key);
          else failed = true;
        }
      }
    };
    await Promise.all(Array.from({ length: PARALLEL }, work));

    if (informed) for (const key of withoutInfo) done.set(key, null);
    else if (withoutInfo.length > 0) failed = true;
    return { done, failed };
  }

  clear(): void {
    this.#sql.exec("DELETE FROM match");
  }

  #rows(): Map<string, Row> {
    const rows = this.#sql.exec<{ key: string; imdb: string | null; at: number }>("SELECT key, imdb, at FROM match").toArray();
    return new Map(rows.map((row) => [row.key, row]));
  }
}

const isWaiting = (row: Row | undefined, now: number): boolean => !row || (row.imdb === null && now - row.at >= RETRY_UNMATCHED_MS);
