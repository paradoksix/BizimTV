import { type ErrorCode, SourceError } from "../../src/core/errors.ts";
import { getText, LIST_STALL_MS } from "../../src/core/http.ts";
import { type Episode, fetchFilmInfo, fetchSeriesInfo, fetchShelves, type Info } from "../../src/core/library.ts";
import { parseM3u } from "../../src/core/m3u.ts";
import type { Account, Category, Channel, Fetch, Format, Kind, Shelf, Source, Title, XtreamSource } from "../../src/core/types.ts";
import { fetchAccount, fetchLive, liveUrl } from "../../src/core/xtream.ts";
import { arrange, type Arranged, type Layout } from "./layout.ts";
import type { Archive, LiveList, Section } from "./types.ts";

/**
 * Sağlayıcıya giden istek. Başlık gönderilmez: tarayıcı kendi kimliğini yazar, ön istek de gerekmez.
 * Yanıt önbelleğe de yazılmaz; adresinde ve gövdesinde şifre vardır, kasanın dışında düz metin kalırdı.
 */
export const tvFetch: Fetch = Object.assign(
  (url: string, init?: RequestInit) => fetch(url, { cache: "no-store", ...(init?.signal ? { signal: init.signal } : {}) }),
  { maxBytes: 64 * 1024 * 1024 },
);

const MAX_CHANNELS = 100_000;
/** Bir türde. */
const MAX_TITLES = 100_000;
const MAX_NAME = 200;
const MAX_ADDRESS = 2_048;

/** Liste saklanır ve her açılışta çizilir; sağlayıcının aşırı uzun adı ya da listesi uygulamayı her seferinde dondururdu. */
function bounded(categories: Category[]): Category[] {
  if (categories.reduce((sum, { channels }) => sum + channels.length, 0) > MAX_CHANNELS) throw new SourceError("too_large");
  for (const category of categories) {
    category.name = category.name.slice(0, MAX_NAME);
    for (const channel of category.channels) {
      channel.name = channel.name.slice(0, MAX_NAME);
      if (channel.logo && channel.logo.length > MAX_ADDRESS) delete channel.logo;
    }
  }
  return categories;
}

/** Kanalların ya da bir türün kayıtta tutabileceği karakter. Kayıt her açılışta çözülür; şişirilmiş bir liste uygulamayı açılmaz kılabilirdi. */
const MAX_RECORD = 10_000_000;
/** Bir öğenin adı ve adresleri dışında kapladığı yer. */
const ITEM_SIZE = 60;
/** Kimlik favorilerde ve kalınan yerlerde de saklanır. */
const MAX_ID = 32;
/** Uzun bir dizinin ayrıntısı da bunun çok altındadır. */
const MAX_INFO_BYTES = 4 * 1024 * 1024;

/** Metnin kayıtta kapladığı yer; kaçışlı harfler birden çok karakter tutar. */
const sizeOf = (...texts: string[]): number => texts.reduce((sum, text) => sum + JSON.stringify(text).length, ITEM_SIZE);

/** Fazlası alınmaz; raflar sırasıyla dolar. Yer yetmezse önce afişler, sonra filmler düşer. */
function boundedShelves(shelves: Shelf[]): Shelf[] {
  let left = MAX_TITLES;
  let room = MAX_RECORD;
  for (const shelf of shelves) {
    shelf.name = shelf.name.slice(0, MAX_NAME);
    shelf.titles = shelf.titles.filter(({ id }) => id.length <= MAX_ID && left-- > 0);
    for (const title of shelf.titles) {
      title.name = title.name.slice(0, MAX_NAME);
      if (title.poster && title.poster.length > MAX_ADDRESS) delete title.poster;
    }
    room -= sizeOf(shelf.id, shelf.name);
    shelf.titles = shelf.titles.filter(({ id, name }) => (room -= sizeOf(id, name)) >= 0);
  }
  for (const title of shelves.flatMap(({ titles }) => titles)) {
    if (title.poster && (room -= JSON.stringify(title.poster).length + 12) < 0) delete title.poster;
  }
  return shelves.filter(({ titles }) => titles.length > 0);
}

/** Kasaya yazılacak liste. Yer yetmezse önce logolar, sonra sondaki kanallar düşer; eldeki liste değişmez. */
export function recorded(list: LiveList): LiveList {
  let room = MAX_RECORD;
  const categories = list.categories.map((category) => {
    room -= sizeOf(category.id, category.name);
    return { ...category, channels: category.channels.filter(({ id, name, url = "" }) => (room -= sizeOf(id, name, url)) >= 0) };
  });
  const lean = ({ logo, ...channel }: Channel): Channel => channel;
  for (const category of categories) category.channels = category.channels.map((channel) => (channel.logo && (room -= JSON.stringify(channel.logo).length + 10) < 0 ? lean(channel) : channel));
  return { ...list, categories: categories.filter(({ channels }) => channels.length > 0) };
}

async function read(source: Source, f: Fetch, now: number): Promise<LiveList> {
  let account: Account = { status: "unknown", formats: [] };
  let categories: Category[];
  if (source.kind === "m3u") {
    const text = await getText(source.url, f, LIST_STALL_MS);
    if (!text.includes("#EXTINF")) throw new SourceError(text.includes("#EXTM3U") ? "empty" : "bad_response");
    categories = parseM3u(text, true);
  } else {
    account = await fetchAccount(source, f, now);
    categories = await fetchLive(source, f, true);
  }
  if (categories.length === 0) throw new SourceError("empty");
  return { at: now, account, categories: bounded(categories) };
}

/**
 * İlk bağlantı. Hesap M3U bağlantısıyla gelmiş ve sağlayıcının API'si yoksa hesap bundan sonra M3U sayılır.
 * Geçici arızada bu yapılmaz: M3U'da kanalların kimliği başkadır, favoriler sonradan boşa düşerdi.
 */
export async function connect(source: Source, f: Fetch, now: number): Promise<{ source: Source; list: LiveList }> {
  try {
    return { source, list: await read(source, f, now) };
  } catch (error) {
    const noApi = error instanceof SourceError && error.code === "bad_response";
    if (source.kind === "m3u" || !source.m3uUrl || !noApi) throw error;
    const plain: Source = { kind: "m3u", url: source.m3uUrl };
    const list = await read(plain, f, now).catch(() => {
      throw error;
    });
    return { source: plain, list };
  }
}

interface Options {
  source: Source;
  /** Kasadaki son iyi liste. */
  saved?: LiveList;
  savedArchive?: Archive;
  fetch: Fetch;
  now(): number;
  save(list: LiveList): Promise<void>;
  saveArchive(archive: Archive): Promise<void>;
  /** Yenileme bitti: liste ya da sorun değişmiş olabilir. */
  onChange(): void;
}

const MAX_INFOS = 50;
const INFO_MS = 20 * 60_000;
const MAX_PLOT = 2_000;
const MAX_CAST = 20;
const MAX_GENRES = 10;
const MAX_EPISODES = 5_000;

type Details = Info & { episodes?: Episode[] };

const shortened = (list: string[], max: number): string[] => list.slice(0, max).map((text) => text.slice(0, MAX_NAME));

function boundedInfo({ plot, cast, genres, background, runtime, episodes, ...rest }: Details): Details {
  return {
    ...rest,
    ...(plot ? { plot: plot.slice(0, MAX_PLOT) } : {}),
    ...(cast ? { cast: shortened(cast, MAX_CAST) } : {}),
    ...(genres ? { genres: shortened(genres, MAX_GENRES) } : {}),
    ...(background && background.length <= MAX_ADDRESS ? { background } : {}),
    ...(runtime && runtime.length <= 20 ? { runtime } : {}),
    ...(episodes ? { episodes: episodes.filter(({ id }) => id.length <= MAX_ID).slice(0, MAX_EPISODES).map((episode) => ({ ...episode, title: episode.title.slice(0, MAX_NAME) })) } : {}),
  };
}

const KINDS = ["movie", "series"] as const;
export const SECTIONS: readonly Section[] = ["live", ...KINDS];

/** Seçim yapılmamış hâli: sağlayıcının sırası, yetişkinler kapalı. */
const PLAIN: Layout = { adult: false, hidden: new Set(), sort: { live: "provider", movie: "provider", series: "provider" }, manual: { live: [], movie: [], series: [] } };

/** Bir kategorinin ayarlardaki satırı. */
export interface GroupInfo {
  id: string;
  name: string;
  /** Kanal, film ya da dizi sayısı. */
  count: number;
  hidden: boolean;
  adult: boolean;
}

const nothing = { all: [], shown: [], hidden: [], adult: [] };
const equal = <T>(a: Arranged<T>, b: Arranged<T>): boolean =>
  (["shown", "hidden", "adult"] as const).every((part) => a[part].length === b[part].length && a[part].every((group, i) => group === b[part][i]));

export class Library {
  readonly #options: Options;
  #list: LiveList | undefined;
  #layout = PLAIN;
  #live: Arranged<Category> = nothing;
  readonly #shelves: Record<Kind, Arranged<Shelf>> = { movie: nothing, series: nothing };
  #problem: ErrorCode | undefined;
  #refreshing: Promise<void> | undefined;
  #archive: Archive | undefined;
  #unread: readonly Kind[] = [];
  #archiving: Promise<void> | undefined;
  /** En son sorulan sondadır. */
  readonly #infos = new Map<string, { at: number; added: number; info: Promise<Details> }>();

  constructor(options: Options) {
    this.#options = options;
    this.#list = options.saved;
    this.#archive = options.savedArchive;
    this.arrange(PLAIN);
  }

  /** Kategorileri profilin seçimine göre dizer; içeriği değişen bölümleri döndürür. Değişmeyen bölüm aynı nesne kalır. */
  arrange(layout: Layout): readonly Section[] {
    this.#layout = layout;
    return SECTIONS.filter((section) => this.#place(section));
  }

  #place(section: Section): boolean {
    if (section === "live") {
      const next = arrange(this.#list?.categories ?? [], section, this.#layout);
      const same = equal(this.#live, next);
      this.#live = same ? { ...this.#live, all: next.all } : next;
      return !same;
    }
    const next = arrange(this.#archive?.shelves[section] ?? [], section, this.#layout);
    const same = equal(this.#shelves[section], next);
    this.#shelves[section] = same ? { ...this.#shelves[section], all: next.all } : next;
    return !same;
  }

  /** Görünen kategoriler. */
  get categories(): Category[] {
    return this.#live.shown;
  }

  /** Kullanıcının gizledikleri. */
  get hidden(): Category[] {
    return this.#live.hidden;
  }

  /** Kapalı yetişkin kategorileri. */
  get adult(): Category[] {
    return this.#live.adult;
  }

  /** Sağlayıcının verdiği her kategori, geçerli sırayla. Gizliler içindedir, kapalı yetişkinler değildir. */
  groups(section: Section): GroupInfo[] {
    const rows = section === "live"
      ? this.#live.all.map((group) => ({ group, count: group.channels.length }))
      : this.#shelves[section].all.map((group) => ({ group, count: group.titles.length }));
    const { adult: open, hidden } = this.#layout;
    return rows.flatMap(({ group: { id, name, adult }, count }) => (adult && !open ? [] : [{ id, name, count, hidden: hidden.has(id), adult }]));
  }

  /** Bütün kimlikler, kapalı yetişkinler dahil: taşırken yazılan sırada onların yeri de durur. */
  order(section: Section): string[] {
    return (section === "live" ? this.#live : this.#shelves[section]).all.map(({ id }) => id);
  }

  get account(): Account | undefined {
    return this.#list?.account;
  }

  get at(): number | undefined {
    return this.#list?.at;
  }

  /** Son yenilemenin hatası; liste yine de eskisidir. */
  get problem(): ErrorCode | undefined {
    return this.#problem;
  }

  refresh(): Promise<void> {
    return (this.#refreshing ??= this.#refresh().finally(() => (this.#refreshing = undefined)));
  }

  async #refresh(): Promise<void> {
    const { source, fetch, now, save, onChange } = this.#options;
    let list: LiveList | undefined;
    try {
      list = await read(source, fetch, now());
      this.#list = list;
      this.#place("live");
      this.#problem = undefined;
    } catch (error) {
      this.#problem = error instanceof SourceError ? error.code : "bad_response";
    }
    onChange();
    // Kaydedilemeyen liste bu açılışta yine kullanılır.
    if (list) await save(recorded(list)).catch(() => {});
  }

  /** Görünen raflar. */
  shelves(kind: Kind): Shelf[] {
    return this.#shelves[kind].shown;
  }

  /** En son eklenen filmler, yeniden eskiye. */
  fresh(count: number): Title[] {
    const newest = this.shelves("movie").flatMap(({ titles }) => titles.slice(0, count));
    return newest.sort((a, b) => b.added - a.added).slice(0, count);
  }

  /** Kullanıcının gizledikleri. */
  hiddenShelves(kind: Kind): Shelf[] {
    return this.#shelves[kind].hidden;
  }

  /** Kapalı yetişkin rafları. */
  adultShelves(kind: Kind): Shelf[] {
    return this.#shelves[kind].adult;
  }

  /** Son okuma başarısız; raflar eskisidir. */
  archiveProblem(kind: Kind): boolean {
    return this.#unread.includes(kind);
  }

  /** Film ve dizileri yeniler. Kanallar beklemesin diye ayrıdır. */
  refreshArchive(): Promise<void> {
    return (this.#archiving ??= this.#refreshArchive().finally(() => (this.#archiving = undefined)));
  }

  async #refreshArchive(): Promise<void> {
    const { source, fetch, now, saveArchive, onChange } = this.#options;
    if (source.kind === "m3u") return;
    const found = await fetchShelves(source, fetch);
    this.#unread = KINDS.filter((kind) => !found[kind]);
    const read = KINDS.filter((kind) => found[kind]);
    for (const kind of read) found[kind] = boundedShelves(found[kind]!);
    const archive = read.length > 0 ? (this.#archive = { at: now(), shelves: { ...this.#archive?.shelves, ...found } }) : undefined;
    for (const kind of read) this.#place(kind);
    onChange();
    if (archive) await saveArchive(archive).catch(() => {});
  }

  /** Film ya da dizinin ayrıntısı; bir süre bellekte durur. Hatası ve bölümsüz dizi saklanmaz: sonraki soruşta gelebilir. */
  info({ id, added }: Title): Promise<Details> {
    const { source, now } = this.#options;
    const known = this.#infos.get(id);
    this.#infos.delete(id);
    // Sağlayıcı diziyi yenilemişse yeni bölümü eski ayrıntıda yoktur.
    if (known && known.added === added && now() - known.at < INFO_MS) {
      this.#infos.set(id, known);
      return known.info;
    }
    const entry = { at: now(), added, info: this.#info(source as XtreamSource, id) };
    this.#infos.set(id, entry);
    if (this.#infos.size > MAX_INFOS) this.#infos.delete(this.#infos.keys().next().value!);
    const forget = () => this.#infos.get(id) === entry && this.#infos.delete(id);
    entry.info.then(({ episodes }) => episodes?.length === 0 && forget(), forget);
    return entry.info;
  }

  async #info(source: XtreamSource, id: string): Promise<Details> {
    const { fetch } = this.#options;
    const small: Fetch = Object.assign((url: string, init?: RequestInit) => fetch(url, init), { maxBytes: MAX_INFO_BYTES });
    try {
      return boundedInfo(await (id.startsWith("f") ? fetchFilmInfo : fetchSeriesInfo)(source, id, small));
    } catch (error) {
      throw error instanceof SourceError ? error : new SourceError("bad_response");
    }
  }
}

const ORDER: Format[] = ["m3u8", "ts"];

/** Denenecek adresler, sırasıyla. `remembered`: bu hesapta son tutan biçim. */
export function streams(source: Source, account: Account, channel: Channel, remembered?: Format): { url: string; format?: Format }[] {
  if (source.kind === "m3u") return channel.url ? [{ url: channel.url }] : [];
  const given = account.formats.length > 0 ? ORDER.filter((format) => account.formats.includes(format)) : ORDER;
  const order = remembered && given.includes(remembered) ? [remembered, ...given.filter((format) => format !== remembered)] : given;
  return order.map((format) => ({ url: liveUrl(source, channel.id, format), format }));
}
