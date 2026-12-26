import { hash53 } from "../core/text.ts";
import type { Info } from "../core/library.ts";
import { findImdb, matchKey, MAX_ENTRIES, type Query, queryOf, UNDATED } from "../core/match.ts";
import type { Fetch, Kind, Title } from "../core/types.ts";

/** Ücretsiz planda bir çalışma en çok 50 dış istek yapabilir. */
const MAX_REQUESTS = 45;
/** Panel yönlendirirse sağlayıcıya giden istek iki sayılır. */
const INFO_COST = 2;
/** Bir ad en çok bunu harcar: arama, bilgi ve yönlendirilebilen katalog kayıtları. */
const MAX_PER_TITLE = 1 + INFO_COST + 2 * MAX_ENTRIES;
const PARALLEL = 5;
/** Kataloğa sonradan eklenen filmler için eşleşmeyen adlar arada bir yeniden sorulur. */
const RETRY_UNMATCHED_MS = 30 * 24 * 3_600_000;
/** Sağlayıcının bilgi veremediği ad kararsız kalır; ötekileri bekletmesin diye biraz ertelenir. */
const RETRY_POSTPONED_MS = 6 * 3_600_000;

/**
 * Eşleştirme kurallarının (core/match.ts) sürümü. Kurallar değişince artırılır; eski kuralla verilen
 * kararların hepsi bir kez yeniden sorulur.
 */
const RULE = 1;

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
  imdb: string | null;
  /** Eşleşmeyen ad bu zamandan sonra yeniden sorulur. */
  retry: number;
  rule: number;
}

export interface Match {
  kind: Kind;
  name: string;
  /** "bilgi-yok": sağlayıcı ayrıntı vermedi, sonra yeniden sorulur. */
  state: "eslesti" | "bulunamadi" | "bilgi-yok" | "bekliyor";
  imdb?: string;
}

export interface Round {
  done: Map<string, string | null>;
  /** Sağlayıcı bilgi vermediği için karar verilemeyen anahtarlar. */
  postponed: string[];
  /** Katalog yanıt vermiyor; ara verilmelidir. */
  failed: boolean;
}

/** Hangi adın hangi IMDb numarasına karşılık geldiğini tutar. Ad saklanmaz, yalnızca özeti durur. */
export class Matcher {
  readonly #sql: SqlStorage;

  constructor(sql: SqlStorage) {
    this.#sql = sql;
    sql.exec(`
      CREATE TABLE IF NOT EXISTS match (key TEXT PRIMARY KEY, imdb TEXT, retry INTEGER, rule INTEGER NOT NULL DEFAULT 0);
      CREATE INDEX IF NOT EXISTS match_imdb ON match (imdb);
    `);
    if (!sql.exec("SELECT 1 FROM pragma_table_info('match') WHERE name = 'rule'").toArray().length) {
      sql.exec("ALTER TABLE match ADD COLUMN rule INTEGER NOT NULL DEFAULT 0");
    }
  }

  static of(kind: Kind, title: Title, now: number): Item {
    const query = queryOf(title, now);
    return { key: matchKey(kind, query, title.id), kind, title, query };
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

  /** Sorulması gereken adlar, eşleşmesi olmayanlar önde; aynı filmin sürümleri bir kez sorulur. */
  pending(titles: Item[], now: number): Item[] {
    const rows = this.#rows();
    const waiting = new Map(titles.filter(({ key }) => isWaiting(rows.get(key), now)).map((item) => [item.key, item]));
    const matched = ({ key }: Item): number => (rows.get(key)?.imdb ? 1 : 0);
    return [...waiting.values()].sort((a, b) => matched(a) - matched(b));
  }

  counts(titles: Item[], now: number): Counts {
    const rows = this.#rows();
    return {
      titles: titles.length,
      matched: titles.filter(({ key }) => rows.get(key)?.imdb).length,
      waiting: titles.filter(({ key }) => isWaiting(rows.get(key), now)).length,
    };
  }

  write({ done, postponed }: Round, now: number): void {
    const put = (key: string, imdb: string | null, retry: number) =>
      // Yeniden sorulan ad bu kez bulunamadıysa eski eşleşmesi kalır.
      this.#sql.exec(
        `INSERT INTO match (key, imdb, retry, rule) VALUES (?, ?, ?, ?) ON CONFLICT (key) DO UPDATE
         SET imdb = COALESCE(excluded.imdb, imdb), retry = excluded.retry, rule = excluded.rule`,
        key, imdb, retry, RULE,
      );
    for (const [key, imdb] of done) put(key, imdb, now + RETRY_UNMATCHED_MS);
    for (const key of postponed) put(key, null, now + RETRY_POSTPONED_MS);
  }

  /** Bekleyen adların bir bölümünü sorar, sonucu yazmaz. */
  async round(pending: Item[], f: Fetch, info: (kind: Kind, titleId: string) => Promise<Info>): Promise<Round> {
    const round: Round = { done: new Map(), postponed: [], failed: false };
    let budget = MAX_REQUESTS;
    let next = 0;

    const ask = async ({ key, kind, title, query }: Item): Promise<void> => {
      let spent = 0;
      let informed = true;
      const counted: Fetch = async (url, init) => {
        spent++;
        const response = await f(url, init);
        if (response.redirected) spent++;
        return response;
      };
      try {
        const imdb = await findImdb(kind, query, counted, async () => {
          spent += INFO_COST;
          informed = false;
          const detail = await info(kind, title.id);
          informed = true;
          return detail;
        });
        round.done.set(key, imdb);
      } catch {
        if (informed) round.failed = true;
        else round.postponed.push(key);
      }
      budget += MAX_PER_TITLE - spent;
    };
    const work = async (): Promise<void> => {
      while (!round.failed && budget >= MAX_PER_TITLE && next < pending.length) {
        budget -= MAX_PER_TITLE;
        await ask(pending[next++]!);
      }
    };
    await Promise.all(Array.from({ length: PARALLEL }, work));
    return round;
  }

  /** Bütün adlar, sorulunca ne çıktığıyla. */
  list(titles: Item[], now: number): Match[] {
    const rows = this.#rows();
    return titles.map(({ key, kind, title: { name } }) => {
      const row = rows.get(key);
      if (row?.imdb) return { kind, name, state: "eslesti", imdb: row.imdb };
      if (isWaiting(row, now)) return { kind, name, state: "bekliyor" };
      return { kind, name, state: row!.retry - now <= RETRY_POSTPONED_MS ? "bilgi-yok" : "bulunamadi" };
    });
  }

  /**
   * Yılsız adların kararı sağlayıcının kimliklerine bağlıdır; başka sunucuda aynı kimlik başka filmdir.
   * Eski sunucunun kararları kenara konur, yenisininkiler varsa geri gelir.
   */
  changeServer(from: string, to: string): void {
    const kept = shelfOf(to);
    this.#sql.exec("UPDATE OR REPLACE match SET key = ? || key WHERE substr(key, 1, 1) = ?", shelfOf(from), UNDATED);
    this.#sql.exec("UPDATE OR REPLACE match SET key = substr(key, ?) WHERE substr(key, 1, ?) = ?", kept.length + 1, kept.length, kept);
  }

  /** Kaldırılan sunucunun kenarda duran kararlarını siler. */
  forgetServer(server: string): void {
    const kept = shelfOf(server);
    this.#sql.exec("DELETE FROM match WHERE substr(key, 1, ?) = ?", kept.length, kept);
  }

  clear(): void {
    this.#sql.exec("DELETE FROM match");
  }

  #rows(): Map<string, Row> {
    const rows = this.#sql.exec<{ key: string; imdb: string | null; retry: number; rule: number }>("SELECT key, imdb, retry, rule FROM match").toArray();
    return new Map(rows.map((row) => [row.key, row]));
  }
}

/** Kenara konan anahtarların başı. */
const shelfOf = (server: string): string => `~${hash53(server)}~`;

const isWaiting = (row: Row | undefined, now: number): boolean => !row || row.rule < RULE || (row.imdb === null && now >= row.retry);
