import { DurableObject } from "cloudflare:workers";
import { type ErrorCode, SourceError } from "../core/errors.ts";
import { type Episode, fetchFilmInfo, fetchSeriesInfo, fileUrl, type Info } from "../core/library.ts";
import { catalogEntry } from "../core/match.ts";
import {
  type Client, gateFormat, type GateFormat, type Opened, type OpenResult, REOPEN_WINDOW_MS, resumingPlaylist, standing, startingPlaylist,
} from "../core/playback.ts";
import { DEFAULT_SETTINGS, readSettings } from "../core/settings.ts";
import { loadSnapshot } from "../core/snapshot.ts";
import { hasNumericHost, parseSource } from "../core/source.ts";
import {
  ALL_IDS, buildManifest, catalogBody, checkSelection, defaultSelection, ID_PREFIX, infoCard, infoCodeOf, MAX_HOME, metaBody,
  parseRoute, readRefs, refOf, type Route, SEARCH_ID, searchChannels, type SelectionProblem, streamBody, streamTarget, withShelves,
} from "../core/stremio.ts";
import { search } from "../core/search.ts";
import { refId, hash53 } from "../core/text.ts";
import { type FileOption, type Shown, titleMeta, titleRow, titleStreams } from "../core/titles.ts";
import type {
  Account, Category, CategoryRef, Channel, Fetch, Kind, Programme, Selection, Settings, Shelf, Snapshot, Source, Title,
} from "../core/types.ts";
import { fetchGuide } from "../core/xtream.ts";
import { type Counts, type Item, type Match, Matcher } from "./matcher.ts";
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
  /** Kategori kimliğine göre ilk kareler; kaydedilmemiş kaynağın görselleri başka yerden alınamaz. */
  previews: Record<string, Tile[]>;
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
  settings: Settings;
  /** Kullanılan başta. Şifre ve M3U adresi verilmez. */
  sources: SourceInfo[];
  /** Eşleştirmenin ilerleyişi. Açık film ya da dizi rafı yoksa bulunmaz. */
  library?: Counts;
}

export interface SourceInfo {
  id: string;
  kind: "xtream" | "m3u";
  host: string;
  /** Yalnızca ilk iki harfi açıktır. */
  user?: string;
  active: boolean;
}

/** Şu an kullanılmayan kaynak, bırakıldığı andaki seçimiyle. */
interface SavedSource {
  source: Source;
  selection: Selection;
  /** O sırada görülen kategoriler; dönünce yalnızca yeniler varsayılanı alır. */
  known: string[];
}

/** Kurulum sayfasındaki televizyonda bir kare. */
export interface Tile {
  name: string;
  image?: string;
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
  /** Canlı yayında biçim, film ve bölümde dosya uzantısı. */
  format: string;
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

type Detail = Info & { episodes?: Episode[] };
type Page = Extract<Route, { kind: "meta" | "stream" }>;

/** Kapının göstereceği yer. */
interface Target {
  name: string;
  url: string;
  /** Film ya da bölüm; canlı yayın değil. */
  file: boolean;
  /** Yalnızca canlı yayında. */
  format?: GateFormat;
}

interface Change {
  epoch: number;
  snapshot?: Snapshot | undefined;
  source?: Source | undefined;
  selection?: Selection | undefined;
}

export interface Reply {
  status: 200 | 404;
  body: string;
  cache: string;
}

interface Index {
  account: Account;
  /** Canlı kategoriler, sonra raflar. */
  categories: CategoryInfo[];
  /** Rafları en az bir kez okunmuş türler. Film desteğinden önce kaydedilmiş profilde yoktur. */
  read?: Kind[];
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
/** Bölüm listesi ve film özeti seyrek değişir. */
const INFO_MS = 6 * 3_600_000;
/** Bir satır en çok 8 MB olabilir; çok kanallı kategori parçalara bölünür. */
const ITEMS_PER_PART = 2_000;

/** Kayıttan hemen sonra TV satırları ister; eşleştirme onları bekletmesin. */
const FIRST_ROUND_MS = 5_000;
const NEXT_ROUND_MS = 20_000;
const PAUSE_MS = 10 * 60_000;
/** Her yapım adı bir katalog isteğidir; ücretsiz planda bir çalışma en çok 50 dış istek yapabilir. */
const MAX_NAMES = 25;
/** Televizyondaki bir satıra sığan kare sayısı. */
const TILES = 10;
/** Aynı filmin sürümleri satırda tek afiştir; kareler dolsun diye daha çok ada bakılır. */
const TITLES_FOR_TILES = 100;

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

const channelsInfo = ({ id, name, adult, channels }: Category): CategoryInfo => ({ id, name, adult, count: channels.length });
const shelfInfo = ({ id, name, adult, kind, titles }: Shelf): CategoryInfo => ({ id, name, adult, kind, count: titles.length });
const KINDS: Kind[] = ["movie", "series"];
/** Rafların `chunk` kimlikleri türün harfiyle başlar. */
const CHUNK_PREFIX: Record<Kind, string> = { movie: "f", series: "d" };
const infosOf = ({ categories, shelves }: Snapshot): CategoryInfo[] => [
  ...categories.map(channelsInfo),
  ...KINDS.flatMap((kind) => shelves[kind] ?? []).map(shelfInfo),
];

const isLive = ({ kind }: CategoryRef): boolean => kind === undefined;
const openIds = ({ home, discover }: Selection): Set<string> => new Set([...home, ...discover].map(({ id }) => id));

const MAX_SAVED = 9;
const serverOf = (source: Source | undefined): string => (source?.kind === "xtream" ? source.base : "");
/** Aynı hesap yeni şifreyle girilirse de aynı kaynaktır. */
const sourceId = (source: Source): string =>
  hash53(source.kind === "xtream" ? `xtream|${source.base}|${source.username}` : `m3u|${source.url}`);
const sourceInfo = (source: Source, active: boolean): SourceInfo => ({
  id: sourceId(source),
  kind: source.kind,
  host: new URL(source.kind === "xtream" ? source.base : source.url).host,
  ...(source.kind === "xtream" ? { user: `${source.username.slice(0, 2)}***` } : {}),
  active,
});

const sameServer = (a: Source | undefined, b: Source | undefined): boolean =>
  a?.kind === "xtream" && b?.kind === "xtream" && a.base === b.base;

const tile = (name: string, image: string | undefined): Tile => ({ name, ...(image ? { image } : {}) });
const tilesOf = (metas: { name: string; poster?: string }[]): Tile[] => metas.slice(0, TILES).map(({ name, poster }) => tile(name, poster));
const previewsOf = ({ categories, shelves }: Snapshot): Record<string, Tile[]> =>
  Object.fromEntries([
    ...categories.map(({ id, channels }) => [id, channels.slice(0, TILES).map(({ name, logo }) => tile(name, logo))]),
    ...KINDS.flatMap((kind) => shelves[kind] ?? []).map(({ id, titles }) => [id, titles.slice(0, TILES).map(({ name, poster }) => tile(name, poster))]),
  ]);

/** Seçimden yalnızca listede bulunan kategoriler alınır; kimlik her zaman addan yeniden türetilir. */
function pick(selection: unknown, known: CategoryRef[]): Selection {
  const byId = new Map(known.map((ref) => [ref.id, refOf(ref)]));
  const refs = (list: unknown): CategoryRef[] =>
    [...new Set(readRefs(list).map(({ id }) => id))].flatMap((id) => byId.get(id) ?? []);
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

/** Tek kullanıcı, tek profil. */
export const profileOf = (env: Env): DurableObjectStub<Profile> => env.PROFILE.get(env.PROFILE.idFromName("profil"));

export class Profile extends DurableObject<Env> {
  now: () => number = Date.now;

  #key: Promise<CryptoKey> | undefined;
  #refreshing: Promise<void> | undefined;
  /** Kaynak her değiştiğinde artar; eski kaynağın süren yenilemesi böylece yazılmaz. */
  #epoch = 0;
  readonly #epg = new Map<string, { until: number; list: Programme[] }>();
  /** Süren bilgi istekleri; Stremio aynı bölümü art arda sorabilir. */
  readonly #asking = new Map<string, Promise<Detail>>();
  /** En yenisi başta. */
  #openings: Promise<StoredOpening[]> | undefined;
  #openingsWrite: Promise<void> = Promise.resolve();
  #storing: Promise<unknown> = Promise.resolve();
  readonly #matcher: Matcher;

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    ctx.storage.sql.exec(`
      CREATE TABLE IF NOT EXISTS chunk (cat TEXT, part INTEGER, iv BLOB, data BLOB, PRIMARY KEY (cat, part));
      CREATE TABLE IF NOT EXISTS kv (key TEXT PRIMARY KEY, iv BLOB, data BLOB);
      CREATE TABLE IF NOT EXISTS state (key TEXT PRIMARY KEY, value TEXT);
      CREATE TABLE IF NOT EXISTS info (id TEXT PRIMARY KEY, until INTEGER, iv BLOB, data BLOB);
    `);
    this.#matcher = new Matcher(ctx.storage.sql);
  }

  async probe(input: unknown): Promise<TestOk | { error: ErrorCode }> {
    try {
      const { source, saved } = await this.#chosenSource(input);
      const snapshot = await loadSnapshot(source, request, this.now());
      const categories = infosOf(snapshot);
      const selection = saved?.selection ?? (await this.#secret<Selection>("selection"));
      const known = new Set(saved?.known ?? (await this.#secret<Index>("index"))?.categories.map((c) => c.id));
      return {
        account: snapshot.account,
        categories,
        defaults: defaultSelection(categories, selection && { known, selection }),
        previews: previewsOf(snapshot),
      };
    } catch (error) {
      return { error: codeOf(error) };
    }
  }

  async save(input: { source?: unknown; selection?: Selection }): Promise<{ token: string } | { error: SaveProblem }> {
    const epoch = this.#epoch;
    let source: Source | undefined;
    let saved: SavedSource | undefined;
    let snapshot: Snapshot | undefined;
    if (input.source !== undefined) {
      try {
        ({ source, saved } = await this.#chosenSource(input.source));
        snapshot = await loadSnapshot(source, request, this.now());
      } catch (error) {
        return { error: codeOf(error) };
      }
    }
    const known = snapshot ? infosOf(snapshot) : (await this.#secret<Index>("index"))?.categories;
    if (!known) return { error: "invalid_input" };
    // Kayıtlı kaynağa dönerken seçim gönderilmez; bırakıldığı gibi açılır.
    const selection = input.selection || !saved
      ? pick(input.selection, known)
      : defaultSelection(known, { known: new Set(saved.known), selection: saved.selection });
    const problem = checkSelection(selection);
    if (problem) return { error: problem };

    // Kaynak, liste ve seçim birlikte yazılır; arada silinen ya da değişen profil geri getirilmez.
    const stored = await this.#store({ epoch, snapshot, source, selection });
    return stored ? { token: this.#get("token")! } : { error: "changed" };
  }

  /** Yeni yazılan kaynak ya da `{ saved: kimlik }` ile kayıtlı olan. */
  async #chosenSource(input: unknown): Promise<{ source: Source; saved?: SavedSource | undefined }> {
    const id = (input as { saved?: unknown } | null | undefined)?.saved;
    if (id === undefined) return { source: cloudSource(input) };
    const active = await this.#secret<Source>("source");
    if (active && sourceId(active) === id) return { source: active };
    const saved = (await this.#savedSources()).find(({ source }) => sourceId(source) === id);
    if (!saved) throw new SourceError("invalid_input");
    return { source: saved.source, saved };
  }

  /** Düzenleme formunu doldurur. Şifre ve M3U adresi hiçbir zaman verilmez. */
  async sourceFields(id: unknown): Promise<{ server?: string; username?: string } | { error: ErrorCode }> {
    try {
      const { source } = await this.#chosenSource({ saved: id ?? null });
      return source.kind === "xtream" ? { server: source.base, username: source.username } : {};
    } catch (error) {
      return { error: codeOf(error) };
    }
  }

  /** Kayıtlı hesaplar, kullanılan başta. Şifre ve M3U adresi verilmez. */
  async accounts(): Promise<SourceInfo[]> {
    const active = await this.#secret<Source>("source");
    const saved = (await this.#savedSources()).map(({ source }) => sourceInfo(source, false));
    return active ? [sourceInfo(active, true), ...saved] : saved;
  }

  /** Kayıtlı hesabın tamamı, şifresiyle. Yalnızca TV'ye gönderilirken kullanılır; hiçbir yolun yanıtında dönmez. */
  async sourceOf(id: unknown): Promise<Source | { error: ErrorCode }> {
    try {
      return (await this.#chosenSource({ saved: id ?? null })).source;
    } catch (error) {
      return { error: codeOf(error) };
    }
  }

  async #savedSources(): Promise<SavedSource[]> {
    return (await this.#secret<SavedSource[]>("sources")) ?? [];
  }

  /** Kullanılmayan bir kaynağı unutur. */
  forget(id: unknown): Promise<{ ok: true } | { error: "invalid_input" | "changed" }> {
    const work = this.#storing.then(async () => {
      const epoch = this.#epoch;
      const all = await this.#savedSources();
      const gone = all.find(({ source }) => sourceId(source) === id);
      if (!gone) return { error: "invalid_input" as const };
      const rest = all.filter((saved) => saved !== gone);
      const active = await this.#secret<Source>("source");
      const sealed = await seal(await this.#vaultKey(), rest);
      if (epoch !== this.#epoch) return { error: "changed" as const };
      this.#putSecret("sources", sealed);
      const server = serverOf(gone.source);
      if (![active, ...rest.map(({ source }) => source)].some((source) => serverOf(source) === server)) this.#matcher.forgetServer(server);
      return { ok: true as const };
    });
    this.#storing = work.catch(() => undefined);
    return work;
  }

  /** Açık raflardaki bütün adlar ve eşleşmeleri. */
  async matches(): Promise<Match[]> {
    return this.#matcher.list(await this.#openTitles(), this.now());
  }

  async status(): Promise<Status> {
    const [source, index, selection] = [
      await this.#secret<Source>("source"),
      await this.#secret<Index>("index"),
      await this.#secret<Selection>("selection"),
    ];
    const titles = await this.#openTitles();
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
      settings: await this.#settings(),
      sources: await this.accounts(),
      ...(titles.length > 0 ? { library: this.#matcher.counts(titles, this.now()) } : {}),
    };
  }

  async setSettings(input: unknown): Promise<{ ok: true } | { error: "invalid_input" | "changed" }> {
    const epoch = this.#epoch;
    const settings = readSettings(input);
    if (!settings) return { error: "invalid_input" };
    const sealed = await seal(await this.#vaultKey(), settings);
    // Bu arada "Her şeyi sil" dendiyse ayar geri gelmesin.
    if (epoch !== this.#epoch) return { error: "changed" };
    this.#putSecret("settings", sealed);
    return { ok: true };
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

  /** Açık raflardaki adların bir bölümünü eşleştirir; iş bitene kadar kendini yeniden kurar. */
  override async alarm(): Promise<void> {
    const epoch = this.#epoch;
    const source = await this.#secret<Source>("source");
    const titles = await this.#openTitles();
    if (source?.kind !== "xtream") return;
    const pending = this.#matcher.pending(titles, this.now());
    if (pending.length === 0) return;

    const round = await this.#matcher.round(pending, request, (kind, id) =>
      kind === "movie" ? fetchFilmInfo(source, id, request) : fetchSeriesInfo(source, id, request),
    );
    // Bu arada profil silindiyse yazılmaz; kaynak değiştiyse yeni kayıt kendi alarmını kurmuştur.
    if (epoch !== this.#epoch) return;
    this.#matcher.write(round, this.now());
    if (round.failed) await this.#matchIn(PAUSE_MS);
    else if (round.done.size + round.postponed.length < pending.length) await this.#matchIn(NEXT_ROUND_MS);
  }

  /** IMDb numarasına göre katalogdaki ad ve yıl. Yanıt vermeyen ya da bozuk kimlik atlanır. */
  async titleNames(input: unknown): Promise<Record<string, string>> {
    const asked = (Array.isArray(input) ? input : []).slice(0, MAX_NAMES) as ({ kind?: unknown; imdb?: unknown } | null)[];
    const kinds = new Map<string, Kind>();
    for (const one of asked) {
      const kind = KINDS.find((known) => known === one?.kind);
      if (kind && typeof one?.imdb === "string" && /^tt\d+$/.test(one.imdb)) kinds.set(one.imdb, kind);
    }
    const names = await Promise.all(
      [...kinds].map(async ([imdb, kind]) => {
        const entry = await catalogEntry(kind, imdb, request).catch(() => undefined);
        return entry?.name ? [[imdb, entry.year ? `${entry.name} (${entry.year})` : entry.name]] : [];
      }),
    );
    return Object.fromEntries(names.flat());
  }

  /** Verilen kategorilerin ilk kareleri, TV'deki satırla aynı sırada. */
  async previews(input: unknown): Promise<Record<string, Tile[]>> {
    const wanted = new Set(Array.isArray(input) ? input : []);
    const infos = (await this.#secret<Index>("index"))?.categories.filter(({ id }) => wanted.has(id)).slice(0, MAX_HOME) ?? [];
    const sealed = infos.map(({ id, kind }) => ({ id, kind, first: this.#parts(id)[0] }));
    const key = await this.#vaultKey();
    const now = this.now();
    const rows = await Promise.all(
      sealed.map(async ({ id, kind, first }): Promise<[string, Tile[]]> => {
        if (!first) return [id, []];
        if (!kind) return [id, tilesOf(catalogBody(await unseal<Channel[]>(key, first), 0).metas)];
        const titles = (await unseal<Title[]>(key, first)).slice(0, TITLES_FOR_TILES);
        return [id, tilesOf(titleRow(kind, this.#shown(titles.map((title) => Matcher.of(kind, title, now))), 0).metas)];
      }),
    );
    return Object.fromEntries(rows);
  }

  async wipe(): Promise<void> {
    this.#epoch++;
    this.#epg.clear();
    this.#asking.clear();
    this.#openings = undefined;
    this.ctx.storage.transactionSync(() => {
      this.ctx.storage.sql.exec("DELETE FROM chunk; DELETE FROM kv; DELETE FROM info");
      // Parola kilidi kalır; silme, deneme hakkını tazelememelidir.
      this.ctx.storage.sql.exec("DELETE FROM state WHERE key NOT IN ('attempts', 'lockedUntil')");
      this.#matcher.clear();
    });
    await this.ctx.storage.deleteAlarm();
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
    const target = source && (await this.#target(source, id, format));
    if (!target) return { kind: "missing" };
    const connections = (await this.#secret<Index>("index"))?.account.maxConnections;
    const { fileSubtitles } = await this.#settings();
    const log = await this.#openingLog();
    if (epoch !== this.#epoch) return { kind: "missing" };

    // Buradan sonra beklenmez: aynı anda gelen istekler birbirinin kaydını silmesin, silinen profile kayıt yazılmasın.
    const now = this.now();
    const device = agent.slice(0, MAX_AGENT);
    const note = (result: OpenResult) =>
      this.#note(log, { at: now, id, channel: target.name, agent: device, client, result, ...(session ? { session } : {}) });
    const before = log.find((o) => o.id === id && o.client === client && (client === "probe" || (o.agent === device && o.session === session)));
    const since = before ? now - before.at : Infinity;

    if (client === "probe") {
      // Film yavaş akan bir dosyadır; ikinci bağlantı ancak hesap izin veriyorsa görüntüyü kesmez.
      const allowed = target.file && ((connections ?? 1) > 1 || fileSubtitles === true);
      if (since >= REOPEN_WINDOW_MS) note(allowed ? "izin" : "geri");
      return allowed ? { kind: "redirect", url: target.url } : { kind: "refused" };
    }
    if (client === "mpv" && target.format === "ts" && !segment) {
      if (!session) return { kind: "playlist", body: startingPlaylist(path, crypto.randomUUID().slice(0, 8)) };
      const state = standing(log, session, now, connections);
      if (state !== "acik" && before?.result !== state) note(state);
      return { kind: "playlist", body: resumingPlaylist(path, session, now, state !== "acik") };
    }
    // İleri sarmak dosyayı yeniden ister; açılış değildir.
    if (target.file) {
      if (!head && since >= REOPEN_WINDOW_MS) note("acildi");
      return { kind: "redirect", url: target.url };
    }
    const repeated = since < (target.format === "m3u8" ? HLS_REPEAT_MS : session ? 0 : SAME_OPENING_MS);
    if (!head && !repeated) note(since < REOPEN_WINDOW_MS || (session && before) ? "yeniden" : "acildi");
    return { kind: "redirect", url: target.url };
  }

  /** Kapının göstereceği yer. Canlı yayının biçimi, adresinden anlaşılıyorsa oradan alınır. */
  async #target(source: Source, id: string, format: string): Promise<Target | undefined> {
    if (/^[fd]/.test(id)) {
      const known = source.kind === "xtream" ? await this.#titleById(id.split("-")[0]!) : undefined;
      return known && source.kind === "xtream" ? { name: known.title.name, url: fileUrl(source, id, format), file: true } : undefined;
    }
    const found = await this.#findChannel(ID_PREFIX + id);
    const url = found && streamTarget(found.channel, source, format as GateFormat);
    return url ? { name: found.channel.name, url, format: found.channel.url ? gateFormat(url) : (format as GateFormat), file: false } : undefined;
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
        return this.#catalog(route, index, selection);
      case "meta":
        return this.#meta(route);
      case "stream":
        return this.#stream(route, index, `${origin}/${token}`);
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

  async #catalog({ type, id, extra }: Extract<Route, { kind: "catalog" }>, index: Index, selection: Selection): Promise<Reply> {
    const skip = Math.max(0, Number.parseInt(extra.skip ?? "0", 10) || 0);
    const kind = type === "tv" ? undefined : type;
    const offered = index.categories.filter((c) => c.kind === kind);
    if (id === SEARCH_ID) {
      const open = openIds(selection);
      const infos = offered.filter((c) => open.has(c.id));
      const query = extra.search ?? "";
      if (!kind) return ok(catalogBody(searchChannels(await this.#categories(infos), query), 0), FRESH);
      return ok(titleRow(kind, this.#shown(search(await this.#items(infos), ({ title }) => title.name, query)), 0), FRESH);
    }

    const wanted = !ALL_IDS.has(id) ? id : extra.genre ? refId(extra.genre, kind) : selection.discover.find((c) => c.kind === kind)?.id;
    const info = offered.find((c) => c.id === wanted);
    if (!info) return ok({ metas: skip === 0 ? [infoCard("category_gone", type)] : [] }, NEVER);

    const page = kind
      ? titleRow(kind, this.#shown(await this.#items([info])), skip)
      : catalogBody((await this.#categories([info]))[0]!.channels, skip, info.name);
    const problem = this.#visibleProblem(index);
    if (!problem) return ok(page, FRESH);
    return ok({ metas: [...(skip === 0 ? [infoCard(problem, type)] : []), ...page.metas] }, NEVER);
  }

  #shown(items: Item[]): Shown[] {
    const imdbOf = this.#matcher.imdbOf(items.map(({ key }) => key));
    return items.map(({ key, title, query }) => ({ title, name: query.text, imdb: imdbOf.get(key) }));
  }

  async #meta({ type, id }: Page): Promise<Reply> {
    const code = infoCodeOf(id);
    if (code) return ok({ meta: infoCard(code, type) }, NEVER);
    if (type === "tv") {
      const found = await this.#findChannel(id);
      if (!found) return NOT_FOUND;
      return ok(metaBody(found.channel, found.category, await this.#programmes(found.channel), this.now()), SHORT);
    }
    const item = id.startsWith(ID_PREFIX) ? await this.#titleById(id.slice(ID_PREFIX.length)) : undefined;
    if (item?.kind !== type) return NOT_FOUND;
    const info = await this.#info(item).catch(() => undefined);
    return ok(titleMeta(type, item.title, info), info ? FRESH : NEVER);
  }

  async #stream({ type, id }: Page, index: Index, gate: string): Promise<Reply> {
    if (infoCodeOf(id)) return ok({ streams: [] }, NEVER);
    if (type !== "tv") return ok(titleStreams(await this.#files(type, id), gate), NEVER);
    const source = await this.#secret<Source>("source");
    const found = await this.#findChannel(id);
    return source && found ? ok(streamBody(found.channel, source, index.account.formats, gate, (await this.#settings()).order), NEVER) : NOT_FOUND;
  }

  /** Bir filmin ya da bölümün açık raflardaki dosyaları. `id`: "tt…", "tt…:1:2", "bizimtv:f3" ya da "bizimtv:d2:1:1". */
  async #files(kind: Kind, id: string): Promise<FileOption[]> {
    const [, imdb, own, season, episode] = /^(?:(tt\d+)|bizimtv:([fd][a-z0-9]+))(?::(\d+):(\d+))?$/.exec(id) ?? [];
    let items: Item[] = [];
    if (own) {
      const item = await this.#titleById(own);
      if (item) items = [item];
    } else if (imdb) {
      // Çoğu film sağlayıcıda yoktur; rafları boşuna çözmeyelim.
      const keys = this.#matcher.keysOf(imdb);
      if (keys.size > 0) items = (await this.#openTitles()).filter(({ key }) => keys.has(key));
    }
    const mine = items.filter((item) => item.kind === kind);
    if (kind === "movie") return mine.map(({ title: { id: file, name, ext = "mp4" } }) => ({ name, file, ext }));

    const found = await Promise.all(
      mine.map(async (item): Promise<FileOption[]> => {
        const { episodes = [] } = await this.#info(item).catch((): Detail => ({}));
        const match = episodes.find((e) => e.season === Number(season) && e.episode === Number(episode));
        const { id: series, name } = item.title;
        return match ? [{ name, file: `${series}-${match.id}`, ext: match.ext, group: `bizimtv-${series}` }] : [];
      }),
    );
    return found.flat();
  }

  /** Sağlayıcının ayrıntısı. Bellek birkaç saniyede boşaldığı için saklanır; başarısız istek saklanmaz. */
  #info(item: Item): Promise<Detail> {
    const { id } = item.title;
    const running = this.#asking.get(id);
    if (running) return running;
    const asking = this.#storedInfo(item).finally(() => {
      if (this.#asking.get(id) === asking) this.#asking.delete(id);
    });
    this.#asking.set(id, asking);
    return asking;
  }

  async #storedInfo({ kind, title: { id } }: Item): Promise<Detail> {
    const epoch = this.#epoch;
    const { sql } = this.ctx.storage;
    const now = this.now();
    const [stored] = sql.exec<{ iv: ArrayBuffer; data: ArrayBuffer }>("SELECT iv, data FROM info WHERE id = ? AND until > ?", id, now).toArray();
    const known = stored && (await unseal<Detail>(await this.#vaultKey(), stored).catch(() => undefined));
    if (known) return known;

    const source = await this.#secret<Source>("source");
    if (source?.kind !== "xtream") throw new SourceError("invalid_input");
    const info = kind === "movie" ? await fetchFilmInfo(source, id, request) : await fetchSeriesInfo(source, id, request);
    const { iv, data } = await seal(await this.#vaultKey(), info);
    if (epoch === this.#epoch) {
      sql.exec("DELETE FROM info WHERE until <= ?", now);
      sql.exec("INSERT OR REPLACE INTO info VALUES (?, ?, ?, ?)", id, now + INFO_MS, iv, data);
    }
    return info;
  }

  async #programmes(channel: Channel): Promise<Programme[]> {
    const now = this.now();
    const { guideShiftMin } = await this.#settings();
    const cacheKey = `${channel.id}|${guideShiftMin}`;
    const cached = this.#epg.get(cacheKey);
    if (cached && cached.until > now) return cached.list;
    const source = await this.#secret<Source>("source");
    if (source?.kind !== "xtream" || channel.url) return [];
    const list = await fetchGuide(source, channel.id, request, now, guideShiftMin).catch(() => []);
    const current = list.find((p) => p.start <= now && now < p.end);
    if (this.#epg.size >= 500) this.#epg.clear();
    this.#epg.set(cacheKey, { until: current?.end ?? now + NO_EPG_MS, list });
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
  #store(change: Change): Promise<boolean> {
    // Yazan, eski kayda da bakar; ikisi üst üste binerse biri ötekinin seçimini ezerdi.
    const writing = this.#storing.then(() => this.#write(change));
    this.#storing = writing.catch(() => undefined);
    return writing;
  }

  async #write({ epoch, snapshot, ...change }: Change): Promise<boolean> {
    const key = await this.#vaultKey();
    const old = change.source ? undefined : await this.#secret<Index>("index");
    const formerSource = change.source && (await this.#secret<Source>("source"));
    let { selection } = change;
    // Okunamayan türün eski rafları kalır.
    const read = KINDS.filter((kind) => snapshot?.shelves[kind]);
    const lists = snapshot ? [...snapshot.categories, ...read.flatMap((kind) => snapshot.shelves[kind]!)] : [];
    const parts: (Sealed & { cat: string; part: number })[] = [];
    for (const list of lists) {
      const items: unknown[] = "titles" in list ? list.titles : list.channels;
      for (let part = 0; part * ITEMS_PER_PART < items.length; part++) {
        parts.push({ cat: list.id, part, ...(await seal(key, items.slice(part * ITEMS_PER_PART, (part + 1) * ITEMS_PER_PART))) });
      }
    }
    let index: Sealed | undefined;
    if (snapshot) {
      const shelves = KINDS.flatMap((kind) => snapshot.shelves[kind]?.map(shelfInfo) ?? old?.categories.filter((c) => c.kind === kind) ?? []);
      const seen = new Set([...(old?.read ?? []), ...read]);
      index = await seal(key, { account: snapshot.account, categories: [...snapshot.categories.map(channelsInfo), ...shelves], read: [...seen] } satisfies Index);
      // İlk kez okunan türün rafları, kullanıcı seçmiş gibi Keşfet'te açılır.
      const first = old ? read.filter((kind) => !old.read?.includes(kind)) : [];
      const current = first.length > 0 && !selection ? await this.#secret<Selection>("selection") : undefined;
      const wider = current && withShelves(current, shelves.filter((c) => c.kind && first.includes(c.kind)));
      if (wider && wider.discover.length > current.discover.length) selection = wider;
    }
    const source = change.source && (await seal(key, change.source));
    let sources: Sealed | undefined;
    if (change.source) {
      const formerSelection = await this.#secret<Selection>("selection");
      const formerIndex = await this.#secret<Index>("index");
      const former: SavedSource[] = formerSource && formerSelection && formerIndex
        ? [{ source: formerSource, selection: formerSelection, known: formerIndex.categories.map(({ id }) => id) }]
        : [];
      const id = sourceId(change.source);
      const kept = [...former, ...(await this.#savedSources()).filter((saved) => !formerSource || sourceId(saved.source) !== sourceId(formerSource))];
      sources = await seal(key, kept.filter((saved) => sourceId(saved.source) !== id).slice(0, MAX_SAVED));
    }
    const chosen = selection && (await seal(key, selection));

    if (epoch !== this.#epoch) return false;
    if (source) this.#epoch++;
    this.ctx.storage.transactionSync(() => {
      const { sql } = this.ctx.storage;
      if (snapshot && index) {
        this.#epg.clear();
        sql.exec("DELETE FROM info");
        const replaced = source ? ["c", ...KINDS.map((kind) => CHUNK_PREFIX[kind])] : ["c", ...read.map((kind) => CHUNK_PREFIX[kind])];
        for (const prefix of replaced) sql.exec("DELETE FROM chunk WHERE substr(cat, 1, 1) = ?", prefix);
        for (const { cat, part, iv, data } of parts) sql.exec("INSERT INTO chunk VALUES (?, ?, ?, ?)", cat, part, iv, data);
        this.#putSecret("index", index);
        this.#set({ fetchedAt: snapshot.fetchedAt });
        sql.exec("DELETE FROM state WHERE key IN ('failedAt', 'lastError')");
      }
      if (source) {
        this.#putSecret("source", source);
        if (sources) this.#putSecret("sources", sources);
        if (!sameServer(formerSource, change.source)) this.#matcher.changeServer(serverOf(formerSource), serverOf(change.source));
      }
      if (chosen) {
        this.#putSecret("selection", chosen);
        this.#set({ token: this.#get("token") ?? newToken(), revision: (this.#get("revision") ?? 0) + 1 });
      }
    });
    await this.#matchIn(FIRST_ROUND_MS);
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

  async #shelves(infos: CategoryInfo[]): Promise<Shelf[]> {
    const shelves = infos.flatMap(({ id, name, adult, kind }) => (kind ? [{ id, name, adult, kind, parts: this.#parts(id) }] : []));
    const key = await this.#vaultKey();
    return Promise.all(
      shelves.map(async ({ parts, ...shelf }) => ({
        ...shelf,
        titles: (await Promise.all(parts.map((part) => unseal<Title[]>(key, part)))).flat(),
      })),
    );
  }

  /** Açık raflar. */
  async #openShelves(): Promise<CategoryInfo[]> {
    const index = await this.#secret<Index>("index");
    const selection = await this.#secret<Selection>("selection");
    if (!index || !selection) return [];
    const open = openIds(selection);
    return index.categories.filter((c) => !isLive(c) && open.has(c.id));
  }

  async #items(infos: CategoryInfo[]): Promise<Item[]> {
    const now = this.now();
    return (await this.#shelves(infos)).flatMap(({ kind, titles }) => titles.map((title) => Matcher.of(kind, title, now)));
  }

  /** Eşleştirilecek adlar. Yetişkin ve kapalı raflar burada elenir; adları kataloğa hiç gitmez. */
  async #openTitles(): Promise<Item[]> {
    return this.#items((await this.#openShelves()).filter(({ adult }) => !adult));
  }

  /** Açık raflardaki film ("f12") ya da dizi ("d7"). */
  async #titleById(id: string): Promise<Item | undefined> {
    const kind: Kind = id.startsWith("f") ? "movie" : "series";
    for (const shelf of await this.#shelves((await this.#openShelves()).filter((c) => c.kind === kind))) {
      const title = shelf.titles.find((t) => t.id === id);
      if (title) return Matcher.of(kind, title, this.now());
    }
    return undefined;
  }

  #matchIn(ms: number): Promise<void> {
    return this.ctx.storage.setAlarm(Date.now() + ms);
  }

  #parts(cat: string): Sealed[] {
    return this.ctx.storage.sql
      .exec<{ iv: ArrayBuffer; data: ArrayBuffer }>("SELECT iv, data FROM chunk WHERE cat = ? ORDER BY part", cat)
      .toArray();
  }

  async #findChannel(id: string): Promise<{ channel: Channel; category: string } | undefined> {
    if (!id.startsWith(ID_PREFIX)) return undefined;
    const index = await this.#secret<Index>("index");
    for (const category of await this.#categories(index?.categories.filter(isLive) ?? [])) {
      const channel = category.channels.find((c) => ID_PREFIX + c.id === id);
      if (channel) return { channel, category: category.name };
    }
    return undefined;
  }

  async #settings(): Promise<Settings> {
    return (await this.#secret<Settings>("settings")) ?? DEFAULT_SETTINGS;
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
