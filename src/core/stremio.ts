import { ERROR_TEXT, type ErrorCode } from "./errors.ts";
import { type GateFormat, gateFormat } from "./playback.ts";
import { fold, refId } from "./text.ts";
import type { Category, CategoryRef, Channel, Format, Kind, Programme, Selection, Settings, Source } from "./types.ts";
import { liveUrl } from "./xtream.ts";

/** Stremio 8192 baytı aşan eklentiyi hesaba kaydetmez; kalanı adres ve bayraklar için paydır. */
export const MANIFEST_BUDGET = 7680;
export const MAX_HOME = 10;
export const PAGE = 100;
export const ID_PREFIX = "bizimtv:";

const INFO_PREFIX = `${ID_PREFIX}bilgi-`;
/** Varsayılan seçimde, sonradan işaretlenecek ana sayfa satırları için bırakılan yer. */
const HOME_RESERVE = 1500;

export type InfoCode = ErrorCode | "category_gone";
const INFO_TEXT: Record<InfoCode, string> = { ...ERROR_TEXT, category_gone: "Bu kategori listede artık yok" };

export type MediaType = "tv" | Kind;
export const typeOf = ({ kind }: { kind?: Kind | undefined }): MediaType => kind ?? "tv";

/** Her türün süzgeçli kataloğu ve araması. */
const GROUPS: { type: MediaType; all: string; title: string; search: string }[] = [
  { type: "tv", all: "tum", title: "Tüm kanallar", search: "Kanallar" },
  { type: "movie", all: "filmler", title: "IPTV filmleri", search: "IPTV filmleri" },
  { type: "series", all: "diziler", title: "IPTV dizileri", search: "IPTV dizileri" },
];
export const ALL_IDS: ReadonlySet<string> = new Set(GROUPS.map(({ all }) => all));
export const SEARCH_ID = "ara";

interface Extra {
  name: string;
  isRequired?: boolean;
  options?: string[];
}

export interface Manifest {
  id: string;
  version: string;
  name: string;
  description: string;
  resources: (string | { name: string; types: MediaType[]; idPrefixes: string[] })[];
  types: MediaType[];
  idPrefixes: string[];
  catalogs: { type: MediaType; id: string; name: string; extra: Extra[] }[];
  behaviorHints: { configurable: boolean };
}

export interface Meta {
  id: string;
  type: MediaType;
  name: string;
  posterShape: "square" | "poster";
  poster?: string;
  genres?: string[];
  description?: string;
  releaseInfo?: string;
  cast?: string[];
  background?: string;
  runtime?: string;
  videos?: { id: string; title: string; season: number; episode: number }[];
}

export interface Stream {
  name: string;
  description: string;
  url: string;
  behaviorHints: { notWebReady: true; bingeGroup?: string };
}

export type Route =
  | { kind: "manifest" }
  | { kind: "catalog"; type: MediaType; id: string; extra: Record<string, string> }
  | { kind: "meta" | "stream"; type: MediaType; id: string };

/** `rawPath` çözülmemiş yoldur: kategori adındaki & ve / ancak bölündükten sonra çözülebilir. */
export function parseRoute(rawPath: string): Route | null {
  if (rawPath === "/manifest.json") return { kind: "manifest" };
  const match = /^\/(catalog|meta|stream)\/(tv|movie|series)\/([^/]+?)(?:\/([^/]+))?\.json$/.exec(rawPath);
  if (!match) return null;
  const [, kind, rawType, rawId, rawExtra] = match;
  const type = rawType as MediaType;
  try {
    const id = decodeURIComponent(rawId!);
    if (kind === "catalog") {
      const pairs = (rawExtra ?? "").split("&").filter(Boolean).map((pair) => {
        const cut = pair.indexOf("=");
        return cut < 0 ? [pair, ""] : [pair.slice(0, cut), pair.slice(cut + 1)];
      });
      return { kind, type, id, extra: Object.fromEntries(pairs.map((pair) => pair.map(decodeURIComponent))) };
    }
    return rawExtra === undefined ? { kind: kind as "meta" | "stream", type, id } : null;
  } catch {
    return null;
  }
}

/** Sayfadan gelen seçimi okur; kimlik her zaman addan ve türden yeniden türetilir. */
export function readRefs(list: unknown): CategoryRef[] {
  return (Array.isArray(list) ? list : []).map((ref: Partial<CategoryRef> | null) => {
    const name = String(ref?.name ?? "");
    const kind = ref?.kind === "movie" || ref?.kind === "series" ? ref.kind : undefined;
    return { id: refId(name, kind), name, ...(kind ? { kind } : {}) };
  });
}

export function buildManifest({ home, discover }: Selection, revision: number): Manifest {
  const groups = GROUPS.filter(({ type }) => type === "tv" || [...home, ...discover].some((ref) => typeOf(ref) === type));
  const types = groups.map(({ type }) => type);
  // Film ve dizi seçilmediyse Stremio torrent sayfalarında bu eklentiye hiç sormasın.
  const onlyLive = types.length === 1;
  return {
    id: "tv.bizim.iptv",
    version: `1.0.${revision}`,
    name: "BizimTV",
    description: onlyLive ? "Kendi IPTV kaynağınızdaki canlı kanallar" : "Kendi IPTV kaynağınızdaki kanallar, filmler ve diziler",
    resources: onlyLive
      ? ["catalog", "meta", "stream"]
      : ["catalog", { name: "meta", types, idPrefixes: [ID_PREFIX] }, { name: "stream", types, idPrefixes: [ID_PREFIX, "tt"] }],
    types,
    idPrefixes: onlyLive ? [ID_PREFIX] : [ID_PREFIX, "tt"],
    catalogs: [
      ...home.map((ref) => ({ type: typeOf(ref), id: ref.id, name: ref.name, extra: [{ name: "skip" }] })),
      ...groups.flatMap(({ type, all, title, search }) => {
        const options = discover.filter((ref) => typeOf(ref) === type).map(({ name }) => name);
        return [
          // Seçeneği olmayan zorunlu bir süzgeç, Stremio'da hiç açılamayan bir katalog olurdu.
          ...(options.length > 0 ? [{ type, id: all, name: title, extra: [{ name: "genre", isRequired: true, options }, { name: "skip" }] }] : []),
          { type, id: SEARCH_ID, name: search, extra: [{ name: "search", isRequired: true }] },
        ];
      }),
    ],
    behaviorHints: { configurable: true },
  };
}

const bytes = (value: unknown): number => new TextEncoder().encode(JSON.stringify(value)).length;

export function manifestBytes(selection: Selection): number {
  return bytes(buildManifest(selection, 999_999));
}

export type SelectionProblem = "home_empty" | "home_many" | "too_big";

export function checkSelection(selection: Selection): SelectionProblem | null {
  if (selection.home.length === 0) return "home_empty";
  if (selection.home.length > MAX_HOME) return "home_many";
  return manifestBytes(selection) > MANIFEST_BUDGET ? "too_big" : null;
}

export interface PreviousChoice {
  /** Seçimin yapıldığı listedeki bütün kategoriler, işaretli olmayanlar da. */
  known: ReadonlySet<string>;
  selection: Selection;
}

/** Seçilebilecek kategori: canlı kategori ya da raf. */
export type Listed = CategoryRef & { adult: boolean };

export const refOf = ({ id, name, kind }: CategoryRef): CategoryRef => ({ id, name, ...(kind ? { kind } : {}) });

/**
 * Keşfet dolu, ana sayfa boş gelir; yetişkin kategoriler kapalıdır. Önceki seçim verilirse
 * tanınan kategoriler durumunu korur, yalnızca yeni görülenler varsayılanı alır.
 * Yer yetmezse `lists`te önce gelen sığar.
 */
export function defaultSelection(lists: Listed[], previous?: PreviousChoice): Selection {
  const refs = new Map(lists.map((ref) => [ref.id, refOf(ref)]));
  const home = (previous?.selection.home ?? []).flatMap(({ id }) => refs.get(id) ?? []);
  const kept = new Set(previous?.selection.discover.map(({ id }) => id));

  const blank = [...new Set(lists.map(({ kind }) => kind))].map((kind) => refOf({ id: "", name: "", ...(kind ? { kind } : {}) }));
  let used = Math.max(manifestBytes({ home, discover: blank }), manifestBytes({ home: [], discover: blank }) + HOME_RESERVE);
  const open = new Set<string>();
  const add = (wanted: Listed[]) => {
    for (const { id, name } of wanted) {
      used += bytes(name) + 1;
      if (used > MANIFEST_BUDGET) return;
      open.add(id);
    }
  };
  add(lists.filter(({ id }) => kept.has(id)));
  add(lists.filter(({ id, adult }) => !adult && !previous?.known.has(id)));
  return { home, discover: [...refs.values()].filter(({ id }) => open.has(id)) };
}

/** Önceden kurulmuş bir seçime, yetişkin olmayan rafları Keşfet'te açık olarak ekler; gerisine dokunmaz. */
export function withShelves({ home, discover }: Selection, shelves: Listed[]): Selection {
  const chosen = [...discover, ...home].map((ref) => ({ ...ref, adult: false }));
  const known = new Set(chosen.map(({ id }) => id));
  return defaultSelection([...chosen, ...shelves], { known, selection: { home, discover } });
}

/** Adında bütün sözcükler geçen ilk 100 öğe. */
export function search<T>(items: T[], nameOf: (item: T) => string, query: string): T[] {
  const words = fold(query).split(" ").filter(Boolean);
  const found: T[] = [];
  if (words.length === 0) return found;
  for (const item of items) {
    const name = fold(nameOf(item));
    if (words.every((word) => name.includes(word)) && found.push(item) === PAGE) break;
  }
  return found;
}

export function searchChannels(categories: Category[], query: string): Channel[] {
  return search(categories.flatMap((c) => c.channels), ({ name }) => name, query);
}

function preview(channel: Channel, category?: string): Meta {
  return {
    id: ID_PREFIX + channel.id,
    type: "tv",
    name: channel.name,
    posterShape: "square",
    ...(channel.logo ? { poster: channel.logo } : {}),
    ...(category ? { genres: [category] } : {}),
  };
}

export function catalogBody(channels: Channel[], skip: number, category?: string): { metas: Meta[] } {
  return { metas: channels.slice(skip, skip + PAGE).map((channel) => preview(channel, category)) };
}

const clock = new Intl.DateTimeFormat("tr-TR", { timeZone: "Europe/Istanbul", hour: "2-digit", minute: "2-digit" });

export function metaBody(channel: Channel, category: string, epg: Programme[], now: number): { meta: Meta } {
  const current = epg.find((p) => p.start <= now && now < p.end);
  const next = epg.find((p) => p.start >= (current?.end ?? now));
  const line = (label: string, p?: Programme) =>
    p ? [`${label}  ${clock.format(p.start)}–${clock.format(p.end)}  ${p.title}`] : [];
  const schedule = [...line("Şimdi", current), ...line("Sonra", next)];
  const description = [category, ...(schedule.length > 0 ? ["", ...schedule] : [])].join("\n");
  return { meta: { ...preview(channel, category), description } };
}

const FORMAT_NAME: Record<Format, string> = { m3u8: "HLS", ts: "TS" };

/** Adresler yayın kapısını gösterir; sağlayıcının adresi yalnızca oynatma anında verilir. */
export function streamBody(
  channel: Channel,
  source: Source,
  formats: Format[],
  gate: string,
  order: Settings["order"] = "hls",
): { streams: Stream[] } {
  const stream = (description: string, format: GateFormat): Stream => ({
    name: "BizimTV",
    description,
    url: `${gate}/yayin/${channel.id}.${format}`,
    behaviorHints: { notWebReady: true },
  });
  if (channel.url) return { streams: [stream("Yayın", gateFormat(channel.url))] };
  if (source.kind !== "xtream") return { streams: [] };
  const both: Format[] = order === "ts" ? ["ts", "m3u8"] : ["m3u8", "ts"];
  const offered = both.filter((format) => formats.length === 0 || formats.includes(format));
  const [first] = offered;
  return {
    streams: offered.map((format) =>
      stream(format === first ? FORMAT_NAME[format] : `${FORMAT_NAME[format]} (${FORMAT_NAME[first!]} açılmazsa)`, format),
    ),
  };
}

export function streamTarget(channel: Channel, source: Source, format: GateFormat): string | undefined {
  if (channel.url) return channel.url;
  return source.kind === "xtream" && format !== "akis" ? liveUrl(source, channel.id, format) : undefined;
}

export function infoCard(code: InfoCode, type: MediaType = "tv"): Meta {
  return {
    id: INFO_PREFIX + code,
    type,
    name: INFO_TEXT[code],
    posterShape: "square",
    description: "Kurulum sayfasından denetleyin.",
  };
}

export function infoCodeOf(id: string): InfoCode | null {
  const code = id.startsWith(INFO_PREFIX) ? id.slice(INFO_PREFIX.length) : "";
  return Object.hasOwn(INFO_TEXT, code) ? (code as InfoCode) : null;
}
