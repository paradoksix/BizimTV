import { DurableObject } from "cloudflare:workers";
import { type ErrorCode, SourceError } from "../core/errors.ts";
import {
  type Client, gateFormat, type GateFormat, type Opened, type OpenResult, REOPEN_WINDOW_MS, resumingPlaylist, standing, startingPlaylist,
} from "../core/playback.ts";
import { loadSnapshot } from "../core/snapshot.ts";
import { hasNumericHost, parseSource } from "../core/source.ts";
import {
  buildManifest, catalogBody, checkSelection, defaultSelection, ID_PREFIX, infoCard, infoCodeOf, metaBody,
  parseRoute, searchChannels, type SelectionProblem, streamBody, streamTarget,
} from "../core/stremio.ts";
import { categoryId } from "../core/text.ts";
import type { Account, Category, CategoryRef, Channel, Fetch, Programme, Selection, Snapshot, Source } from "../core/types.ts";
import { fetchShortEpg } from "../core/xtream.ts";
import { importKey, seal, type Sealed, unseal } from "./vault.ts";

/** "changed": kayıt sürerken profil silindi ya da başka bir kayıt araya girdi. */
export type SaveProblem = ErrorCode | SelectionProblem | "changed";

export interface CategoryInfo extends CategoryRef {
  count: number;
  adult: boolean;
}

export interface TestOk {
  account: Account;
  categories: CategoryInfo[];
  defaults: Selection;
}

export interface Status {
  source?: { kind: "xtream" | "m3u"; host: string; user?: string };
  account?: Account;
  lastError?: ErrorCode;
  fetchedAt?: number;
  categories: CategoryInfo[];
  selection?: Selection;
  revision: number;
  token?: string;
  openings: OpeningLog[];
}

/** Kurulum sayfasında gösterilen açılış kaydı. Adres içermez. */
export interface OpeningLog {
  at: number;
  channel: string;
  agent: string;
  client: Client;
  result: OpenResult;
}

/** Saklanan kayıt. Aynı adlı kanallar karışmasın diye kanal kimliği de durur. */
interface StoredOpening extends OpeningLog, Opened {
  id: string;
}

export interface OpenRequest {
  id: string;
  format: GateFormat;
  client: Client;
  /** Kendini yenileyen listenin oturumu; ilk istekte yoktur. */
  session?: string | undefined;
  /** Kendini yenileyen listenin parçası mı istendi? */
  segment: boolean;
  head: boolean;
  agent: string;
  path: string;
}

export type Opening = { kind: "redirect"; url: string } | { kind: "playlist"; body: string } | { kind: "refused" } | { kind: "missing" };

export interface Reply {
  status: 200 | 404;
  body: string;
  cache: string;
}

interface Index {
  account: Account;
  categories: CategoryInfo[];
}

interface State {
  token: string;
  revision: number;
  fetchedAt: number;
  failedAt: number;
  lastError: ErrorCode;
  /** Son yanlış parola denemelerinin zamanları. */
  attempts: number[];
  lockedUntil: number;
}

const LOCK_MS = 15 * 60_000;
const MAX_ATTEMPTS = 5;

const STALE_MS = 6 * 3_600_000;
const RETRY_MS = 60_000;
const NO_EPG_MS = 10 * 60_000;
/** Bir satır en çok 8 MB olabilir; çok kanallı kategori parçalara bölünür. */
const CHANNELS_PER_PART = 2_000;

/** Hesapla ilgisi belirsiz bir sorun ancak bu kadar sürerse satırda gösterilir. */
const LONG_FAILURE_MS = 24 * 3_600_000;

const SHOWN_OPENINGS = 30;
/** Yeniden açma sınırları kayda bakar; gösterilenden uzun tutulur. */
const MAX_OPENINGS = 60;
/** Bazı oynatıcılar yayını açarken adresi art arda birkaç kez ister. */
const SAME_OPENING_MS = 3_000;
/** HLS oynatıcısı listeyi birkaç saniyede bir yeniden ister; bunlar açılış değildir. */
const HLS_REPEAT_MS = 3_600_000;
const MAX_AGENT = 80;

const FRESH = "max-age=300";
const SHORT = "max-age=60";
const NEVER = "no-store";

/** Bu hatalarda eski listedeki kanallar da açılmaz; nedeni satırın başında hemen gösterilir. */
const ACCOUNT_ERRORS: ReadonlySet<ErrorCode> = new Set<ErrorCode>(["auth", "expired", "disabled"]);

const NOT_FOUND: Reply = { status: 404, body: '{"error":"not found"}', cache: NEVER };
const ok = (body: unknown, cache: string): Reply => ({ status: 200, body: JSON.stringify(body), cache });

const request: Fetch = (url, init) => fetch(url, init);

function codeOf(error: unknown): ErrorCode {
  if (error instanceof SourceError) return error.code;
  // İletisi adres içerebilir; yalnızca türü yazılır.
  console.error("beklenmeyen hata", error instanceof Error ? error.name : typeof error);
  return "bad_response";
}

function cloudSource(input: unknown): Source {
  const source = parseSource(input);
  if (hasNumericHost(source)) throw new SourceError("numeric_address");
  return source;
}

const infoOf = ({ id, name, adult, channels }: Category): CategoryInfo => ({ id, name, adult, count: channels.length });

/** Seçimden yalnızca listede bulunan kategoriler alınır; kimlik her zaman addan yeniden türetilir. */
function pick(selection: unknown, known: CategoryRef[]): Selection {
  const byId = new Map(known.map(({ id, name }) => [id, { id, name }]));
  const refs = (list: unknown): CategoryRef[] => {
    const ids = (Array.isArray(list) ? list : []).map((ref) => categoryId(String((ref as CategoryRef | null)?.name ?? "")));
    return [...new Set(ids)].flatMap((id) => byId.get(id) ?? []);
  };
  const { home, discover } = (selection ?? {}) as Partial<Selection>;
  return { home: refs(home), discover: refs(discover) };
}

async function sameText(a: string, b: string): Promise<boolean> {
  const digest = (text: string) => crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return crypto.subtle.timingSafeEqual(await digest(a), await digest(b));
}

function newToken(): string {
  return btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32))))
    .replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

export class Profile extends DurableObject<Env> {
  now: () => number = Date.now;

  #key: Promise<CryptoKey> | undefined;
  #refreshing: Promise<void> | undefined;
  /** Kaynak her değiştiğinde artar; eski kaynağın süren yenilemesi böylece yazılmaz. */
  #epoch = 0;
  readonly #epg = new Map<string, { until: number; list: Programme[] }>();
  /** En yenisi başta. */
  #openings: Promise<StoredOpening[]> | undefined;
  #openingsWrite: Promise<void> = Promise.resolve();

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    ctx.storage.sql.exec(`
      CREATE TABLE IF NOT EXISTS chunk (cat TEXT, part INTEGER, iv BLOB, data BLOB, PRIMARY KEY (cat, part));
      CREATE TABLE IF NOT EXISTS kv (key TEXT PRIMARY KEY, iv BLOB, data BLOB);
      CREATE TABLE IF NOT EXISTS state (key TEXT PRIMARY KEY, value TEXT);
    `);
  }

  async probe(input: unknown): Promise<TestOk | { error: ErrorCode }> {
    try {
      const { account, categories } = await loadSnapshot(cloudSource(input), request, this.now());
      const selection = await this.#secret<Selection>("selection");
      const known = new Set((await this.#secret<Index>("index"))?.categories.map((c) => c.id));
      return {
        account,
        categories: categories.map(infoOf),
        defaults: defaultSelection(categories, selection && { known, selection }),
      };
    } catch (error) {
      return { error: codeOf(error) };
    }
  }

  async save(input: { source?: unknown; selection: Selection }): Promise<{ token: string } | { error: SaveProblem }> {
    const epoch = this.#epoch;
    let source: Source | undefined;
    let snapshot: Snapshot | undefined;
    if (input.source !== undefined) {
      try {
        source = cloudSource(input.source);
        snapshot = await loadSnapshot(source, request, this.now());
      } catch (error) {
        return { error: codeOf(error) };
      }
    }
    const known = snapshot?.categories ?? (await this.#secret<Index>("index"))?.categories;
    if (!known) return { error: "invalid_input" };
    const selection = pick(input.selection, known);
    const problem = checkSelection(selection);
    if (problem) return { error: problem };

    // Kaynak, liste ve seçim birlikte yazılır; arada silinen ya da değişen profil geri getirilmez.
    const stored = await this.#store({ epoch, snapshot, source, selection });
    return stored ? { token: this.#get("token")! } : { error: "changed" };
  }

  async status(): Promise<Status> {
    const [source, index, selection] = [
      await this.#secret<Source>("source"),
      await this.#secret<Index>("index"),
      await this.#secret<Selection>("selection"),
    ];
    return {
      ...(source
        ? {
            source: {
              kind: source.kind,
              host: new URL(source.kind === "xtream" ? source.base : source.url).host,
              ...(source.kind === "xtream" ? { user: `${source.username.slice(0, 2)}***` } : {}),
            },
          }
        : {}),
      account: index?.account,
      lastError: index && this.#ended(index) ? "expired" : this.#get("lastError"),
      fetchedAt: this.#get("fetchedAt"),
      categories: index?.categories ?? [],
      selection,
      revision: this.#get("revision") ?? 0,
      token: this.#get("token"),
      openings: (await this.#openingLog())
        .slice(0, SHOWN_OPENINGS)
        .map(({ at, channel, agent, client, result }) => ({ at, channel, agent, client, result })),
    };
  }

  async refreshNow(): Promise<{ ok: true } | { error: ErrorCode }> {
    try {
      await this.#refresh();
      return { ok: true };
    } catch (error) {
      return { error: codeOf(error) };
    }
  }

  async rotate(): Promise<{ token: string }> {
    const token = newToken();
    this.#set({ token });
    return { token };
  }

  async wipe(): Promise<void> {
    this.#epoch++;
    this.#epg.clear();
    this.#openings = undefined;
    this.ctx.storage.transactionSync(() => {
      this.ctx.storage.sql.exec("DELETE FROM chunk; DELETE FROM kv");
      // Parola kilidi kalır; silme, deneme hakkını tazelememelidir.
      this.ctx.storage.sql.exec("DELETE FROM state WHERE key NOT IN ('attempts', 'lockedUntil')");
    });
  }

  /** Kurulum parolası denemesini sayar. Kilitliyken doğru parola da kabul edilmez. */
  async attempt(correct: boolean): Promise<{ allowed: boolean; retryAfterSec: number }> {
    const now = this.now();
    const lockedUntil = this.#get("lockedUntil") ?? 0;
    if (now < lockedUntil) return { allowed: false, retryAfterSec: Math.ceil((lockedUntil - now) / 1000) };
    if (correct) {
      this.#set({ attempts: [] });
      return { allowed: true, retryAfterSec: 0 };
    }
    const attempts = [...(this.#get("attempts") ?? []).filter((at) => now - at < LOCK_MS), now];
    this.#set(attempts.length < MAX_ATTEMPTS ? { attempts } : { attempts: [], lockedUntil: now + LOCK_MS });
    return { allowed: false, retryAfterSec: 0 };
  }

  /** Yayın kapısı: isteği kimin yaptığına göre sağlayıcıya yönlendirir, liste verir ya da geri çevirir. */
  async open(token: string, { id, format, client, session, segment, head, agent, path }: OpenRequest): Promise<Opening> {
    const epoch = this.#epoch;
    if (!(await this.#knows(token))) return { kind: "missing" };
    const source = await this.#secret<Source>("source");
    const found = await this.#findChannel(ID_PREFIX + id);
    const url = source && found && streamTarget(found.channel, source, format);
    if (!url) return { kind: "missing" };
    const connections = (await this.#secret<Index>("index"))?.account.maxConnections;
    const log = await this.#openingLog();
    if (epoch !== this.#epoch) return { kind: "missing" };

    // Buradan sonra beklenmez: aynı anda gelen istekler birbirinin kaydını silmesin, silinen profile kayıt yazılmasın.
    const now = this.now();
    const device = agent.slice(0, MAX_AGENT);
    const note = (result: OpenResult) =>
      this.#note(log, { at: now, id, channel: found.channel.name, agent: device, client, result, ...(session ? { session } : {}) });
    const before = log.find((o) => o.id === id && o.client === client && (client === "probe" || (o.agent === device && o.session === session)));
    const since = before ? now - before.at : Infinity;

    if (client === "probe") {
      if (since >= REOPEN_WINDOW_MS) note("geri");
      return { kind: "refused" };
    }
    const kind = found.channel.url ? gateFormat(found.channel.url) : format;
    if (client === "mpv" && kind === "ts" && !segment) {
      if (!session) return { kind: "playlist", body: startingPlaylist(path, crypto.randomUUID().slice(0, 8)) };
      const state = standing(log, session, now, connections);
      if (state !== "acik" && before?.result !== state) note(state);
      return { kind: "playlist", body: resumingPlaylist(path, session, now, state !== "acik") };
    }
    const repeated = since < (kind === "m3u8" ? HLS_REPEAT_MS : session ? 0 : SAME_OPENING_MS);
    if (!head && !repeated) note(since < REOPEN_WINDOW_MS || (session && before) ? "yeniden" : "acildi");
    return { kind: "redirect", url };
  }

  async addon(token: string, rawPath: string, origin: string): Promise<Reply> {
    if (!(await this.#knows(token))) return NOT_FOUND;
    const route = parseRoute(rawPath);
    const index = await this.#secret<Index>("index");
    const selection = await this.#secret<Selection>("selection");
    if (!route || !index || !selection) return NOT_FOUND;

    switch (route.kind) {
      case "manifest":
        return ok(buildManifest(selection, this.#get("revision") ?? 1), NEVER);
      case "catalog":
        this.#refreshIfStale(index);
        return this.#catalog(route.id, route.extra, index, selection);
      case "meta":
        return this.#meta(route.id);
      case "stream":
        return this.#stream(route.id, index, `${origin}/${token}`);
    }
  }

  async #knows(token: string): Promise<boolean> {
    const expected = this.#get("token");
    return expected !== undefined && (await sameText(token, expected));
  }

  #openingLog(): Promise<StoredOpening[]> {
    return (this.#openings ??= this.#secret<StoredOpening[]>("openings").then((log) => log ?? []));
  }

  /** İzleme geçmişi sayılır, bu yüzden şifreli yazılır. Yayını bekletmez. */
  #note(log: StoredOpening[], opening: StoredOpening): void {
    log.unshift(opening);
    log.length = Math.min(log.length, MAX_OPENINGS);
    const epoch = this.#epoch;
    this.#openingsWrite = this.#openingsWrite
      .then(async () => {
        const sealed = await seal(await this.#vaultKey(), log);
        // Bu arada "Her şeyi sil" dendiyse geçmiş geri gelmesin.
        if (epoch === this.#epoch) this.#putSecret("openings", sealed);
      })
      .catch(() => undefined);
    this.ctx.waitUntil(this.#openingsWrite);
  }

  async #catalog(id: string, extra: Record<string, string>, index: Index, selection: Selection): Promise<Reply> {
    const skip = Math.max(0, Number.parseInt(extra.skip ?? "0", 10) || 0);
    if (id === "ara") {
      const open = new Set([...selection.home, ...selection.discover].map((c) => c.id));
      const categories = await this.#categories(index.categories.filter((c) => open.has(c.id)));
      return ok(catalogBody(searchChannels(categories, extra.search ?? ""), 0), FRESH);
    }

    const wanted = id !== "tum" ? id : extra.genre ? categoryId(extra.genre) : selection.discover[0]?.id;
    const info = index.categories.find((c) => c.id === wanted);
    if (!info) return ok({ metas: skip === 0 ? [infoCard("category_gone")] : [] }, NEVER);

    const [category] = await this.#categories([info]);
    const page = catalogBody(category!.channels, skip, info.name);
    const problem = this.#visibleProblem(index);
    if (!problem) return ok(page, FRESH);
    return ok({ metas: [...(skip === 0 ? [infoCard(problem)] : []), ...page.metas] }, NEVER);
  }

  async #meta(id: string): Promise<Reply> {
    const code = infoCodeOf(id);
    if (code) return ok({ meta: infoCard(code) }, NEVER);
    const found = await this.#findChannel(id);
    if (!found) return NOT_FOUND;
    return ok(metaBody(found.channel, found.category, await this.#programmes(found.channel), this.now()), SHORT);
  }

  async #stream(id: string, index: Index, gate: string): Promise<Reply> {
    if (infoCodeOf(id)) return ok({ streams: [] }, NEVER);
    const source = await this.#secret<Source>("source");
    const found = await this.#findChannel(id);
    return source && found ? ok(streamBody(found.channel, source, index.account.formats, gate), NEVER) : NOT_FOUND;
  }

  async #programmes(channel: Channel): Promise<Programme[]> {
    const now = this.now();
    const cached = this.#epg.get(channel.id);
    if (cached && cached.until > now) return cached.list;
    const source = await this.#secret<Source>("source");
    if (source?.kind !== "xtream" || channel.url) return [];
    const list = await fetchShortEpg(source, channel.id, request).catch(() => []);
    const current = list.find((p) => p.start <= now && now < p.end);
    if (this.#epg.size >= 500) this.#epg.clear();
    this.#epg.set(channel.id, { until: current?.end ?? now + NO_EPG_MS, list });
    return list;
  }

  /** Bitiş tarihi listeyle birlikte saklanır; süre, liste daha tazeyken de dolabilir. */
  #ended({ account }: Index): boolean {
    return account.expiresAt !== undefined && account.expiresAt <= this.now();
  }

  /** Kanallar büyük olasılıkla açılmıyorsa nedeni. */
  #visibleProblem(index: Index): ErrorCode | undefined {
    if (this.#ended(index)) return "expired";
    const problem = this.#get("lastError");
    if (!problem) return undefined;
    const old = this.now() - (this.#get("fetchedAt") ?? 0) > LONG_FAILURE_MS;
    return ACCOUNT_ERRORS.has(problem) || old ? problem : undefined;
  }

  #refreshIfStale(index: Index): void {
    const now = this.now();
    const healthy = !this.#ended(index) && this.#get("lastError") === undefined;
    if (healthy && now - (this.#get("fetchedAt") ?? 0) < STALE_MS) return;
    if (now - (this.#get("failedAt") ?? 0) < RETRY_MS) return;
    this.ctx.waitUntil(this.#refresh().catch(() => undefined));
  }

  /** Aynı anda tek yenileme: TV bütün satırları birlikte ister. */
  #refresh(): Promise<void> {
    this.#refreshing ??= this.#reload().finally(() => {
      this.#refreshing = undefined;
    });
    return this.#refreshing;
  }

  async #reload(): Promise<void> {
    const epoch = this.#epoch;
    const source = await this.#secret<Source>("source");
    if (!source) throw new SourceError("invalid_input");
    try {
      await this.#store({ epoch, snapshot: await loadSnapshot(source, request, this.now()) });
    } catch (error) {
      if (epoch === this.#epoch) this.#set({ failedAt: this.now(), lastError: codeOf(error) });
      throw error;
    }
  }

  /**
   * Verilenleri tek işlemde yazar. Bu arada profil silindiyse ya da kaynağı değiştiyse hiçbir şey yazmaz.
   * Yeni liste önce bütünüyle şifrelenir, sonra tek işlemde eskisinin yerine geçer.
   * Okuyanlar bu yüzden ya eski ya yeni listeyi görür, karışımını görmez.
   */
  async #store(change: { epoch: number; snapshot?: Snapshot; source?: Source; selection?: Selection }): Promise<boolean> {
    const key = await this.#vaultKey();
    const { snapshot } = change;
    const parts: (Sealed & { cat: string; part: number })[] = [];
    for (const { id, channels } of snapshot?.categories ?? []) {
      for (let part = 0; part * CHANNELS_PER_PART < channels.length; part++) {
        const slice = channels.slice(part * CHANNELS_PER_PART, (part + 1) * CHANNELS_PER_PART);
        parts.push({ cat: id, part, ...(await seal(key, slice)) });
      }
    }
    const index = snapshot && (await seal(key, { account: snapshot.account, categories: snapshot.categories.map(infoOf) } satisfies Index));
    const source = change.source && (await seal(key, change.source));
    const selection = change.selection && (await seal(key, change.selection));

    if (change.epoch !== this.#epoch) return false;
    if (source) this.#epoch++;
    this.ctx.storage.transactionSync(() => {
      const { sql } = this.ctx.storage;
      if (snapshot && index) {
        this.#epg.clear();
        sql.exec("DELETE FROM chunk");
        for (const { cat, part, iv, data } of parts) sql.exec("INSERT INTO chunk VALUES (?, ?, ?, ?)", cat, part, iv, data);
        this.#putSecret("index", index);
        this.#set({ fetchedAt: snapshot.fetchedAt });
        sql.exec("DELETE FROM state WHERE key IN ('failedAt', 'lastError')");
      }
      if (source) this.#putSecret("source", source);
      if (selection) {
        this.#putSecret("selection", selection);
        this.#set({ token: this.#get("token") ?? newToken(), revision: (this.#get("revision") ?? 0) + 1 });
      }
    });
    return true;
  }

  async #categories(infos: CategoryInfo[]): Promise<Category[]> {
    // Satırlar çözülmeye başlamadan birlikte okunur; arada gelen yenileme sonucu bölemez.
    const sealed = infos.map((info) => ({ info, parts: this.#parts(info.id) }));
    const key = await this.#vaultKey();
    return Promise.all(
      sealed.map(async ({ info: { id, name, adult }, parts }) => ({
        id,
        name,
        adult,
        channels: (await Promise.all(parts.map((part) => unseal<Channel[]>(key, part)))).flat(),
      })),
    );
  }

  #parts(cat: string): Sealed[] {
    return this.ctx.storage.sql
      .exec<{ iv: ArrayBuffer; data: ArrayBuffer }>("SELECT iv, data FROM chunk WHERE cat = ? ORDER BY part", cat)
      .toArray();
  }

  async #findChannel(id: string): Promise<{ channel: Channel; category: string } | undefined> {
    if (!id.startsWith(ID_PREFIX)) return undefined;
    const index = await this.#secret<Index>("index");
    for (const category of await this.#categories(index?.categories ?? [])) {
      const channel = category.channels.find((c) => ID_PREFIX + c.id === id);
      if (channel) return { channel, category: category.name };
    }
    return undefined;
  }

  #vaultKey(): Promise<CryptoKey> {
    return (this.#key ??= importKey(this.env.CONFIG_KEY ?? ""));
  }

  #putSecret(key: string, { iv, data }: Sealed): void {
    this.ctx.storage.sql.exec("INSERT OR REPLACE INTO kv VALUES (?, ?, ?)", key, iv, data);
  }

  /** Anahtar değiştiyse eski kayıtlar açılmaz; profil kurulmamış sayılır. */
  async #secret<T>(key: string): Promise<T | undefined> {
    const [record] = this.ctx.storage.sql
      .exec<{ iv: ArrayBuffer; data: ArrayBuffer }>("SELECT iv, data FROM kv WHERE key = ?", key)
      .toArray();
    if (!record) return undefined;
    return unseal<T>(await this.#vaultKey(), record).catch(() => undefined);
  }

  #get<K extends keyof State>(key: K): State[K] | undefined {
    const [record] = this.ctx.storage.sql.exec<{ value: string }>("SELECT value FROM state WHERE key = ?", key).toArray();
    return record ? (JSON.parse(record.value) as State[K]) : undefined;
  }

  #set(values: Partial<State>): void {
    for (const [key, value] of Object.entries(values)) {
      this.ctx.storage.sql.exec("INSERT OR REPLACE INTO state VALUES (?, ?)", key, JSON.stringify(value));
    }
  }
}
