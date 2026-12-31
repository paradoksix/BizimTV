import { DurableObject } from "cloudflare:workers";
import type { Source } from "../core/types.ts";
import { importKey, seal, type Sealed, unseal } from "./vault.ts";

export type CodeProblem = "kod_bicim" | "kod_yanlis" | "kod_kilitli";
export type Pairing =
  | { durum: "bekliyor"; kalanSn: number }
  | { durum: "onay"; kaynak: Source | null; kalanSn: number }
  | { durum: "yok" };

/** `yedek`: bu TV'nin son yazdığı an. */
export interface TvInfo {
  id: string;
  ad: string;
  baglandi: number;
  gorulme: number;
  yedek?: number;
}

/** 0/O ve 1/I/L karıştığı için yoktur. */
const LETTERS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const CODE_LENGTH = 8;
const CODE_FORMAT = new RegExp(`^[${LETTERS}]{${CODE_LENGTH}}$`);
/** 31'in katı; üstündeki baytlar atılınca her harfin olasılığı eşit kalır. */
const FAIR_BYTES = 248;

const CODE_MS = 10 * 60_000;
const MAX_WAITING = 5;
const WRONG_MS = 10 * 60_000;
const MAX_WRONG = 10;
const MAX_NAME = 24;
const GIVEN_MS = 24 * 60 * 60_000;
const MAX_DEVICES = 10;
const MAX_PARTS = 20;

/** Bekleyen kod ya da onaylanmış, alınmayı bekleyen hesap. Onaylanınca `code` boşalır, `data` dolar. */
type Waiting = {
  id: string;
  code: string | null;
  name: string;
  until: number;
  iv: ArrayBuffer | null;
  data: ArrayBuffer | null;
};

interface State {
  /** Son yanlış kodların zamanları. */
  wrong: number[];
  /** Yedeğe verilen son numara. Hiç geri dönmez: yinelenen numara, bir TV'nin ötekini görmeden ezmesine yol açardı. */
  version: number;
}

/** Bütün TV'ler tek kayıtta durur. */
export const tvOf = (env: Env): DurableObjectStub<Tv> => env.TV.get(env.TV.idFromName("tv"));

function newCode(): string {
  let code = "";
  while (code.length < CODE_LENGTH) {
    const [byte] = crypto.getRandomValues(new Uint8Array(1));
    if (byte! < FAIR_BYTES) code += LETTERS[byte! % LETTERS.length];
  }
  return code;
}

/** Küçük harf, boşluk ve tire düzeltilir. */
function readCode(input: unknown): string | undefined {
  const code = typeof input === "string" ? input.replace(/[\s-]/g, "").toUpperCase() : "";
  return CODE_FORMAT.test(code) ? code : undefined;
}

/** Adı TV'nin kendisi söyler: kısa tutulur, onay sorusuna güven verici bir ileti sığmasın. */
function readName(model: unknown): string {
  const name = typeof model === "string" ? model.replace(/[^\p{L}\p{N} -]/gu, "").trim() : "";
  return [...name].slice(0, MAX_NAME).join("").trim() || "Samsung TV";
}

/** ViTV'nin sunucudaki kaydı: bekleyen kodlar, bağlı TV'ler ve yedek. `id`, cihaz anahtarının özetidir. */
export class Tv extends DurableObject<Env> {
  now: () => number = Date.now;

  #key: Promise<CryptoKey> | undefined;

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    ctx.storage.sql.exec(`
      CREATE TABLE IF NOT EXISTS waiting (id TEXT PRIMARY KEY, code TEXT UNIQUE, name TEXT, until INTEGER, iv BLOB, data BLOB);
      CREATE TABLE IF NOT EXISTS device (id TEXT PRIMARY KEY, name TEXT, joined INTEGER, seen INTEGER, backup INTEGER);
      CREATE TABLE IF NOT EXISTS given (id TEXT PRIMARY KEY, at INTEGER);
      CREATE TABLE IF NOT EXISTS part (name TEXT PRIMARY KEY, version INTEGER, at INTEGER, iv BLOB, data BLOB);
      CREATE TABLE IF NOT EXISTS state (key TEXT PRIMARY KEY, value TEXT);
    `);
  }

  /** TV kod ister; eski kodu geçersiz olur. */
  async ask(id: string, model: unknown): Promise<{ kod: string; kalanSn: number } | { error: "dolu" }> {
    const { sql } = this.ctx.storage;
    this.#sweep();
    const { count } = sql.exec<{ count: number }>("SELECT count(*) AS count FROM waiting WHERE code IS NOT NULL AND id <> ?", id).one();
    if (count >= MAX_WAITING) return { error: "dolu" };
    let code = newCode();
    while (this.#byCode(code)) code = newCode();
    sql.exec("INSERT OR REPLACE INTO waiting VALUES (?, ?, ?, ?, NULL, NULL)", id, code, readName(model), this.now() + CODE_MS);
    await this.#schedule();
    return { kod: code, kalanSn: CODE_MS / 1000 };
  }

  async pairing(id: string): Promise<Pairing> {
    const row = this.#waiting(id);
    if (!row) return { durum: "yok" };
    const kalanSn = Math.ceil((row.until - this.now()) / 1000);
    if (row.code !== null) return { durum: "bekliyor", kalanSn };
    try {
      const kaynak = await unseal<Source | null>(await this.#vaultKey(), row as Sealed);
      if (kaynak) this.ctx.storage.sql.exec("INSERT OR REPLACE INTO given VALUES (?, ?)", id, this.now());
      return { durum: "onay", kaynak, kalanSn };
    } catch {
      // `CONFIG_KEY` bu arada değişmiştir; TV yeni kod ister.
      return { durum: "yok" };
    }
  }

  /** "Aldım": geçici kopya silinir, onaylanan TV bağlanır. Yanıt yolda kaybolursa yinelenebilir. */
  async taken(id: string): Promise<{ bagli: boolean }> {
    const { sql } = this.ctx.storage;
    const row = this.#waiting(id);
    if (row?.code === null) {
      const now = this.now();
      sql.exec(
        `INSERT INTO device VALUES (?, ?, ?, ?, NULL)
         ON CONFLICT (id) DO UPDATE SET name = excluded.name, joined = excluded.joined, seen = excluded.seen`,
        id, row.name, now, now,
      );
      sql.exec(
        "DELETE FROM device WHERE id NOT IN (SELECT id FROM device ORDER BY id = ? DESC, seen DESC, joined DESC LIMIT ?)",
        id, MAX_DEVICES,
      );
    }
    sql.exec("DELETE FROM waiting WHERE id = ?", id);
    return { bagli: sql.exec("SELECT 1 FROM device WHERE id = ?", id).toArray().length > 0 };
  }

  /** Kodu gösteren TV'nin adı. */
  async find(code: unknown): Promise<{ ad: string } | { error: CodeProblem }> {
    const found = this.#check(code);
    return "error" in found ? found : { ad: found.name };
  }

  /** Hesabı, kodu isteyen TV'ye bırakır. `null`: yalnızca yedek bağlanır. */
  async send(code: unknown, source: Source | null): Promise<{ id: string; zaman: number } | { error: CodeProblem }> {
    const { iv, data } = await seal(await this.#vaultKey(), source);
    // Buradan yazana kadar beklenmez: kod bu arada kullanılmış, yenilenmiş ya da bırakılmış olabilir.
    const found = this.#check(code);
    if ("error" in found) return found;
    const now = this.now();
    this.ctx.storage.sql.exec("UPDATE waiting SET code = NULL, until = ?, iv = ?, data = ? WHERE id = ?", now + CODE_MS, iv, data, found.id);
    await this.#schedule();
    return { id: found.id, zaman: now };
  }

  /**
   * En son görülen TV başta. `bekleyen`: gönderilmiş, sonucu daha belli olmayan hesaplar.
   * `verilen`: hesabı son bir günde okuyan TV'ler; bağlandığını bildirmeyen de buradan anlaşılır.
   */
  async overview(): Promise<{ tvler: TvInfo[]; bekleyen: string[]; verilen: { id: string; zaman: number }[]; yedek?: number }> {
    const { sql } = this.ctx.storage;
    const devices = sql.exec<{ id: string; name: string; joined: number; seen: number; backup: number | null }>(
      "SELECT * FROM device ORDER BY seen DESC, joined DESC",
    );
    const { last } = sql.exec<{ last: number | null }>("SELECT max(at) AS last FROM part").one();
    return {
      tvler: devices.toArray().map(({ id, name, joined, seen, backup }) => ({
        id, ad: name, baglandi: joined, gorulme: seen, ...(backup === null ? {} : { yedek: backup }),
      })),
      bekleyen: sql.exec<{ id: string }>("SELECT id FROM waiting WHERE code IS NULL AND until > ?", this.now()).toArray().map(({ id }) => id),
      verilen: sql.exec<{ id: string; zaman: number }>("SELECT id, at AS zaman FROM given").toArray(),
      ...(last === null ? {} : { yedek: last }),
    };
  }

  /** TV'nin yedek yetkisi kesilir; yedek öteki TV'ler için durur. */
  async remove(id: unknown): Promise<void> {
    if (typeof id !== "string") return;
    this.ctx.storage.sql.exec("DELETE FROM waiting WHERE id = ?", id);
    this.ctx.storage.sql.exec("DELETE FROM device WHERE id = ?", id);
  }

  /** Yedeğin bir parçası, JSON metni olarak. Çözülemeyen parça yalnızca numarasıyla döner; TV üstüne yazabilir. */
  async read(id: string, part: string): Promise<{ surum: number; text: string | null; zaman?: number } | { error: "tanimsiz" }> {
    if (!this.#seen(id)) return { error: "tanimsiz" };
    const [row] = this.ctx.storage.sql
      .exec<{ version: number; at: number; iv: ArrayBuffer; data: ArrayBuffer }>("SELECT version, at, iv, data FROM part WHERE name = ?", part)
      .toArray();
    if (!row) return { surum: 0, text: null };
    try {
      return { surum: row.version, text: JSON.stringify(await unseal(await this.#vaultKey(), row)), zaman: row.at };
    } catch {
      return { surum: row.version, text: null };
    }
  }

  /** `surum`: TV'nin bildiği numara. Sunucudaki başkaysa yazılmaz; TV okuyup birleştirir. `null` parçayı siler. */
  async write(
    id: string, part: string, surum: number, text: string | null,
  ): Promise<{ surum: number } | { error: "tanimsiz" | "cok_parca" } | { error: "eski"; surum: number }> {
    const sealed = text === null ? undefined : await seal(await this.#vaultKey(), JSON.parse(text));
    // Buradan sonra beklenmez: bu arada başka bir TV yazmış ya da bu TV kaldırılmış olabilir.
    if (!this.#seen(id)) return { error: "tanimsiz" };
    const { sql } = this.ctx.storage;
    const [known] = sql.exec<{ version: number }>("SELECT version FROM part WHERE name = ?", part).toArray();
    const current = known?.version ?? 0;
    if (surum !== current) return { error: "eski", surum: current };
    if (sealed && !known && sql.exec<{ count: number }>("SELECT count(*) AS count FROM part").one().count >= MAX_PARTS) {
      return { error: "cok_parca" };
    }
    const now = this.now();
    sql.exec("UPDATE device SET backup = ? WHERE id = ?", now, id);
    if (!sealed) {
      sql.exec("DELETE FROM part WHERE name = ?", part);
      return { surum: 0 };
    }
    const version = (this.#get("version") ?? 0) + 1;
    this.#set("version", version);
    sql.exec("INSERT OR REPLACE INTO part VALUES (?, ?, ?, ?, ?)", part, version, now, sealed.iv, sealed.data);
    return { surum: version };
  }

  /** Bağlı TV'ler kalır, numara sayacı sıfırlanmaz. */
  async eraseBackup(): Promise<void> {
    this.ctx.storage.sql.exec("DELETE FROM part");
    this.ctx.storage.sql.exec("UPDATE device SET backup = NULL");
  }

  /** Alınmayan hesap ve süresi dolan kod diskte kalmaz. */
  override async alarm(): Promise<void> {
    this.#sweep();
    await this.#schedule();
  }

  /** TV bağlıysa görüldüğü anı yazar. */
  #seen(id: string): boolean {
    return this.ctx.storage.sql.exec("UPDATE device SET seen = ? WHERE id = ? RETURNING id", this.now(), id).toArray().length > 0;
  }

  /** Yalnızca yanlış kod deneme sayılır; bozuk yazım sayılmaz. */
  #check(input: unknown): Waiting | { error: CodeProblem } {
    const code = readCode(input);
    if (!code) return { error: "kod_bicim" };
    const now = this.now();
    const wrong = (this.#get("wrong") ?? []).filter((at) => now - at < WRONG_MS);
    if (wrong.length >= MAX_WRONG) return { error: "kod_kilitli" };
    const row = this.#byCode(code);
    if (row) return row;
    this.#set("wrong", [...wrong, now]);
    return { error: "kod_yanlis" };
  }

  #byCode(code: string): Waiting | undefined {
    return this.ctx.storage.sql.exec<Waiting>("SELECT * FROM waiting WHERE code = ? AND until > ?", code, this.now()).toArray()[0];
  }

  #waiting(id: string): Waiting | undefined {
    return this.ctx.storage.sql.exec<Waiting>("SELECT * FROM waiting WHERE id = ? AND until > ?", id, this.now()).toArray()[0];
  }

  #sweep(): void {
    this.ctx.storage.sql.exec("DELETE FROM waiting WHERE until <= ?", this.now());
    this.ctx.storage.sql.exec("DELETE FROM given WHERE at <= ?", this.now() - GIVEN_MS);
  }

  async #schedule(): Promise<void> {
    const { next } = this.ctx.storage.sql.exec<{ next: number | null }>("SELECT min(until) AS next FROM waiting").one();
    if (next !== null) await this.ctx.storage.setAlarm(next);
  }

  #vaultKey(): Promise<CryptoKey> {
    return (this.#key ??= importKey(this.env.CONFIG_KEY ?? ""));
  }

  #get<K extends keyof State>(key: K): State[K] | undefined {
    const [row] = this.ctx.storage.sql.exec<{ value: string }>("SELECT value FROM state WHERE key = ?", key).toArray();
    return row && (JSON.parse(row.value) as State[K]);
  }

  #set<K extends keyof State>(key: K, value: State[K]): void {
    this.ctx.storage.sql.exec("INSERT OR REPLACE INTO state VALUES (?, ?)", key, JSON.stringify(value));
  }
}
