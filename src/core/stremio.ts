import { ERROR_TEXT, type ErrorCode } from "./errors.ts";
import { type GateFormat, gateFormat } from "./playback.ts";
import { fold } from "./text.ts";
import type { Category, Channel, Format, Programme, Selection, Source } from "./types.ts";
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
  resources: string[];
  types: string[];
  idPrefixes: string[];
  catalogs: { type: "tv"; id: string; name: string; extra: Extra[] }[];
  behaviorHints: { configurable: boolean };
}

export interface Meta {
  id: string;
  type: "tv";
  name: string;
  posterShape: "square";
  poster?: string;
  genres?: string[];
  description?: string;
}

export interface Stream {
  name: string;
  description: string;
  url: string;
  behaviorHints: { notWebReady: true };
}

export type Route =
  | { kind: "manifest" }
  | { kind: "catalog"; id: string; extra: Record<string, string> }
  | { kind: "meta" | "stream"; id: string };

/** `rawPath` çözülmemiş yoldur: kategori adındaki & ve / ancak bölündükten sonra çözülebilir. */
export function parseRoute(rawPath: string): Route | null {
  if (rawPath === "/manifest.json") return { kind: "manifest" };
  const match = /^\/(catalog|meta|stream)\/tv\/([^/]+?)(?:\/([^/]+))?\.json$/.exec(rawPath);
  if (!match) return null;
  const [, kind, rawId, rawExtra] = match;
  try {
    const id = decodeURIComponent(rawId!);
    if (kind === "catalog") {
      const pairs = (rawExtra ?? "").split("&").filter(Boolean).map((pair) => {
        const cut = pair.indexOf("=");
        return cut < 0 ? [pair, ""] : [pair.slice(0, cut), pair.slice(cut + 1)];
      });
      return { kind, id, extra: Object.fromEntries(pairs.map((pair) => pair.map(decodeURIComponent))) };
    }
    return rawExtra === undefined ? { kind: kind as "meta" | "stream", id } : null;
  } catch {
    return null;
  }
}

export function buildManifest(selection: Selection, revision: number): Manifest {
  const genres = selection.discover.map((c) => c.name);
  return {
    id: "tv.bizim.iptv",
    version: `1.0.${revision}`,
    name: "BizimTV",
    description: "Kendi IPTV kaynağınızdaki canlı kanallar",
    resources: ["catalog", "meta", "stream"],
    types: ["tv"],
    idPrefixes: [ID_PREFIX],
    catalogs: [
      ...selection.home.map(({ id, name }) => ({ type: "tv" as const, id, name, extra: [{ name: "skip" }] })),
      // Seçeneği olmayan zorunlu bir süzgeç, Stremio'da hiç açılamayan bir katalog olurdu.
      ...(genres.length > 0
        ? [{
            type: "tv" as const,
            id: "tum",
            name: "Tüm kanallar",
            extra: [{ name: "genre", isRequired: true, options: genres }, { name: "skip" }],
          }]
        : []),
      { type: "tv", id: "ara", name: "Kanallar", extra: [{ name: "search", isRequired: true }] },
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

/**
 * Keşfet dolu, ana sayfa boş gelir; yetişkin kategoriler kapalıdır. Önceki seçim verilirse
 * tanınan kategoriler durumunu korur, yalnızca yeni görülenler varsayılanı alır.
 */
export function defaultSelection(categories: Category[], previous?: PreviousChoice): Selection {
  const refs = new Map(categories.map(({ id, name }) => [id, { id, name }]));
  const home = (previous?.selection.home ?? []).flatMap(({ id }) => refs.get(id) ?? []);
  const kept = new Set(previous?.selection.discover.map(({ id }) => id));

  const blank = [{ id: "", name: "" }];
  let used = Math.max(manifestBytes({ home, discover: blank }), manifestBytes({ home: [], discover: blank }) + HOME_RESERVE);
  const open = new Set<string>();
  const add = (wanted: Category[]) => {
    for (const { id, name } of wanted) {
      used += bytes(name) + 1;
      if (used > MANIFEST_BUDGET) return;
      open.add(id);
    }
  };
  add(categories.filter(({ id }) => kept.has(id)));
  add(categories.filter(({ id, adult }) => !adult && !previous?.known.has(id)));
  return { home, discover: [...refs.values()].filter(({ id }) => open.has(id)) };
}

export function searchChannels(categories: Category[], query: string): Channel[] {
  const words = fold(query).split(" ").filter(Boolean);
  const found: Channel[] = [];
  if (words.length === 0) return found;
  for (const channel of categories.flatMap((c) => c.channels)) {
    const name = fold(channel.name);
    if (words.every((word) => name.includes(word)) && found.push(channel) === PAGE) break;
  }
  return found;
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

/** Adresler yayın kapısını gösterir; sağlayıcının adresi yalnızca oynatma anında verilir. */
export function streamBody(channel: Channel, source: Source, formats: Format[], gate: string): { streams: Stream[] } {
  const stream = (description: string, format: GateFormat): Stream => ({
    name: "BizimTV",
    description,
    url: `${gate}/yayin/${channel.id}.${format}`,
    behaviorHints: { notWebReady: true },
  });
  if (channel.url) return { streams: [stream("Yayın", gateFormat(channel.url))] };
  if (source.kind !== "xtream") return { streams: [] };
  const hls = formats.length === 0 || formats.includes("m3u8");
  const ts = formats.length === 0 || formats.includes("ts");
  return {
    streams: [
      ...(hls ? [stream("HLS", "m3u8")] : []),
      ...(ts ? [stream(hls ? "TS (HLS açılmazsa)" : "TS", "ts")] : []),
    ],
  };
}

export function streamTarget(channel: Channel, source: Source, format: GateFormat): string | undefined {
  if (channel.url) return channel.url;
  return source.kind === "xtream" && format !== "akis" ? liveUrl(source, channel.id, format) : undefined;
}

export function infoCard(code: InfoCode): Meta {
  return {
    id: INFO_PREFIX + code,
    type: "tv",
    name: INFO_TEXT[code],
    posterShape: "square",
    description: "Kurulum sayfasından denetleyin.",
  };
}

export function infoCodeOf(id: string): InfoCode | null {
  const code = id.startsWith(INFO_PREFIX) ? id.slice(INFO_PREFIX.length) : "";
  return Object.hasOwn(INFO_TEXT, code) ? (code as InfoCode) : null;
}
