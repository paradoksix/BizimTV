import { SourceError } from "./errors.ts";
import { LIST_STALL_MS } from "./http.ts";
import { isAdultName, refId, webAddress } from "./text.ts";
import type { Fetch, Kind, Shelf, Shelves, Title, XtreamSource } from "./types.ts";
import { api, type Fields, isFields, rows, text } from "./xtream.ts";

/** Sağlayıcının tek bir film ya da dizi için verdiği ayrıntı. */
export interface Info {
  year?: number;
  tmdb?: number;
  plot?: string;
  genres?: string[];
  cast?: string[];
  background?: string;
  runtime?: string;
}

export interface Episode {
  id: string;
  season: number;
  episode: number;
  title: string;
  ext: string;
}

/** Film sayfası bunu bekler; bu yüzden listeden çok daha sabırsızdır. */
const INFO_STALL_MS = 6_000;

const LISTS = {
  movie: { categories: "get_vod_categories", titles: "get_vod_streams", id: "stream_id", poster: "stream_icon", added: "added", prefix: "f", unnamed: "Film" },
  series: { categories: "get_series_categories", titles: "get_series", id: "series_id", poster: "cover", added: "last_modified", prefix: "d", unnamed: "Dizi" },
} as const;

const yearOf = (value: unknown): number | undefined => {
  const [year] = /^\d{4}(?!\d)/.exec(text(value)) ?? [];
  return year ? Number(year) : undefined;
};

/** Dosya uzantısı adrese girer; beklenmeyen bir değer mp4 sayılır. */
const extOf = (value: unknown): string => /^[a-z0-9]{2,5}$/.exec(text(value).toLowerCase())?.[0] ?? "mp4";

async function shelvesOf(kind: Kind, source: XtreamSource, f: Fetch): Promise<Shelf[]> {
  const list = LISTS[kind];
  const shelves = new Map<string, Shelf>();
  /** Raf her filmde adından aranmaz; çok uzun bir ad bütün listeyi kilitlerdi. */
  const named = new Map<string, Shelf>();
  const shelf = (name: string): Shelf => {
    const shown = name || "Diğer";
    const seen = named.get(shown);
    if (seen) return seen;
    const id = refId(shown, kind);
    const found = shelves.get(id) ?? { id, name: shown, adult: isAdultName(shown), kind, titles: [] };
    shelves.set(id, found);
    named.set(shown, found);
    return found;
  };

  const names = new Map<string, string>();
  for (const row of rows(await api(source, f, list.categories, {}, LIST_STALL_MS))) {
    names.set(text(row.category_id), text(row.category_name));
    shelf(text(row.category_name));
  }
  for (const row of rows(await api(source, f, list.titles, {}, LIST_STALL_MS))) {
    const id = text(row[list.id]);
    if (!/^[a-z0-9]+$/.test(id)) continue;
    const poster = webAddress(text(row[list.poster]));
    const year = kind === "series" ? yearOf(row.releaseDate ?? row.release_date) : undefined;
    const target = shelf(names.get(text(row.category_id)) ?? "");
    if (text(row.is_adult) === "1") target.adult = true;
    target.titles.push({
      id: list.prefix + id,
      name: text(row.name) || `${list.unnamed} ${id}`,
      ...(poster ? { poster } : {}),
      ...(kind === "movie" ? { ext: extOf(row.container_extension) } : {}),
      ...(year ? { year } : {}),
      added: Number(text(row[list.added])) || 0,
    });
  }
  const filled = [...shelves.values()].filter(({ titles }) => titles.length > 0);
  for (const { titles } of filled) titles.sort((a: Title, b: Title) => b.added - a.added);
  return filled;
}

/** Türler ayrı okunur: bozuk ya da çok büyük bir liste ötekini ve canlı kanalları engellemez. */
export async function fetchShelves(source: XtreamSource, f: Fetch): Promise<Shelves> {
  const movie = await shelvesOf("movie", source, f).catch(() => undefined);
  const series = await shelvesOf("series", source, f).catch(() => undefined);
  return { ...(movie ? { movie } : {}), ...(series ? { series } : {}) };
}

const list = (value: unknown): string[] => text(value).split(",").map((part) => part.trim()).filter(Boolean);

function infoOf(info: Fields): Info {
  const year = yearOf(info.releasedate) ?? yearOf(info.release_date) ?? yearOf(info.releaseDate);
  const tmdb = Number(text(info.tmdb_id) || text(info.tmdb));
  const plot = text(info.plot) || text(info.description);
  const genres = list(info.genre);
  const cast = list(info.cast);
  const background = webAddress(text(Array.isArray(info.backdrop_path) ? info.backdrop_path[0] : info.backdrop_path));
  const runtime = text(info.duration);
  return {
    ...(year ? { year } : {}),
    ...(tmdb > 0 ? { tmdb } : {}),
    ...(plot ? { plot } : {}),
    ...(genres.length > 0 ? { genres } : {}),
    ...(cast.length > 0 ? { cast } : {}),
    ...(background ? { background } : {}),
    ...(runtime ? { runtime } : {}),
  };
}

const plainId = (titleId: string): string => titleId.slice(1);

async function detail(source: XtreamSource, action: string, query: Record<string, string>, f: Fetch): Promise<Fields> {
  const reply = await api(source, f, action, query, INFO_STALL_MS);
  if (typeof reply !== "object" || reply === null) throw new SourceError("bad_response");
  return isFields(reply) ? reply : {};
}

export async function fetchFilmInfo(source: XtreamSource, titleId: string, f: Fetch): Promise<Info> {
  const { info } = await detail(source, "get_vod_info", { vod_id: plainId(titleId) }, f);
  return isFields(info) ? infoOf(info) : {};
}

export async function fetchSeriesInfo(source: XtreamSource, titleId: string, f: Fetch): Promise<Info & { episodes: Episode[] }> {
  const { info, episodes } = await detail(source, "get_series_info", { series_id: plainId(titleId) }, f);
  // Sezona göre nesne ya da dizi gelir; dizide sezon numarası yalnızca satırda yazar.
  const seasons = typeof episodes === "object" && episodes !== null ? Object.entries(episodes) : [];
  const found = seasons.flatMap(([key, list]) =>
    (Array.isArray(list) ? list : []).filter(isFields).map((row) => ({
      id: text(row.id),
      season: Number(text(row.season) || key),
      episode: Number(text(row.episode_num)),
      title: text(row.title),
      ext: extOf(row.container_extension),
    })),
  );
  return {
    ...(isFields(info) ? infoOf(info) : {}),
    episodes: found.filter(({ id, season, episode }) => /^[a-z0-9]+$/.test(id) && season >= 0 && episode > 0),
  };
}

/** `id`: film "f12", bölüm "d7-99" (dizi 7, dosya 99). */
export function fileUrl(source: XtreamSource, id: string, ext: string): string {
  const [folder, file] = id.startsWith("f") ? ["movie", id.slice(1)] : ["series", id.slice(id.indexOf("-") + 1)];
  const path = [source.username, source.password, file].map(encodeURIComponent).join("/");
  return `${source.base}/${folder}/${path}.${ext}`;
}
