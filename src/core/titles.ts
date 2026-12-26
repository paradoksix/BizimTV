import type { Episode, Info } from "./library.ts";
import { ID_PREFIX, type Meta, PAGE, type Stream } from "./stremio.ts";
import type { Kind, Title } from "./types.ts";

export interface Shown {
  title: Title;
  /** Eklerinden ayıklanmış ad; eşleşen film bununla gösterilir. */
  name: string;
  imdb?: string | undefined;
}

export interface FileOption {
  name: string;
  /** Kapıdaki dosya: film "f12", bölüm "d7-99". */
  file: string;
  ext: string;
  /** Stremio sonraki bölümde aynı kaynağı kendiliğinden seçsin. */
  group?: string;
}

function preview(kind: Kind, { title, name, imdb }: Shown): Meta {
  const poster = imdb ? `https://images.metahub.space/poster/small/${imdb}/img` : title.poster;
  return {
    id: imdb ?? ID_PREFIX + title.id,
    type: kind,
    name: imdb ? name : title.name,
    posterShape: "poster",
    ...(poster ? { poster } : {}),
  };
}

/** Eşleşenler Stremio'nun kendi film sayfasında açılır; bir filmin sürümleri satırda tek afiştir. */
export function titleRow(kind: Kind, titles: Shown[], skip: number): { metas: Meta[] } {
  const seen = new Set<string>();
  const unique = titles.filter(({ imdb }) => {
    if (!imdb) return true;
    if (seen.has(imdb)) return false;
    seen.add(imdb);
    return true;
  });
  return { metas: unique.slice(skip, skip + PAGE).map((shown) => preview(kind, shown)) };
}

/** Stremio'nun tanımadığı içeriğin sayfası. */
export function titleMeta(kind: Kind, title: Title, info: Info & { episodes?: Episode[] } = {}): { meta: Meta } {
  const { year, plot, genres, cast, background, runtime, episodes } = info;
  const videos = episodes
    ?.toSorted((a, b) => a.season - b.season || a.episode - b.episode)
    .map((e) => ({
      id: `${ID_PREFIX}${title.id}:${e.season}:${e.episode}`,
      title: e.title || `${e.episode}. bölüm`,
      season: e.season,
      episode: e.episode,
    }));
  return {
    meta: {
      ...preview(kind, { title, name: title.name }),
      ...(year ? { releaseInfo: String(year) } : {}),
      ...(plot ? { description: plot } : {}),
      ...(genres ? { genres } : {}),
      ...(cast ? { cast } : {}),
      ...(background ? { background } : {}),
      ...(runtime ? { runtime } : {}),
      ...(videos ? { videos } : {}),
    },
  };
}

export function titleStreams(options: FileOption[], gate: string): { streams: Stream[] } {
  return {
    streams: options.map(({ name, file, ext, group }) => ({
      name: "BizimTV",
      description: `IPTV · ${name}`,
      url: `${gate}/yayin/${file}.${ext}`,
      behaviorHints: { notWebReady: true, ...(group ? { bingeGroup: group } : {}) },
    })),
  };
}
