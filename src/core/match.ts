import { SourceError } from "./errors.ts";
import { getText } from "./http.ts";
import type { Info } from "./library.ts";
import { fold, hash53 } from "./text.ts";
import type { Fetch, Kind, Title } from "./types.ts";

/** Stremio'nun kendi film kataloğu. Türkçe adla arar, üyelik ve anahtar istemez. */
const CATALOG = "https://v3-cinemeta.strem.io";
const CATALOG_STALL_MS = 15_000;

export interface Query {
  text: string;
  year?: number;
}

const PREFIX = "(?:TR|EN|DE|FR|AR|NF|AMZN|DSNP|HBO|4K|UHD|FHD|HD|VIP)";
const LEADING = new RegExp(`^(?:\\|\\s*${PREFIX}\\s*\\||${PREFIX}\\s*(?:\\||:|\\s-\\s))\\s*`);
const LANGUAGE = /^(TR|TUR|EN|ENG|DE|FR|AR)$/;
const QUALITY = new Set([
  "turkce", "dublaj", "dublajli", "altyazi", "altyazili", "dual", "multi", "4k", "uhd", "fhd", "hd", "hdr", "hdr10", "sdr", "imax",
  "2160p", "1080p", "720p", "480p", "web-dl", "webdl", "webrip", "bluray", "blu-ray", "brrip", "hdrip", "x264", "x265", "h264", "h265", "hevc",
]);

const isNoise = (words: string): boolean =>
  words.split(/[\s/+,]+/).filter(Boolean).every((word) => LANGUAGE.test(word) || QUALITY.has(fold(word)));

/** Sağlayıcının adından aranacak adı ve yılı çıkarır; dil, kalite ve platform eklerini atar. */
export function queryOf(title: Title, now: number): Query {
  const latest = new Date(now).getUTCFullYear() + 1;
  const isYear = (digits: string): boolean => Number(digits) >= 1900 && Number(digits) <= latest;
  let year: number | undefined;
  let rest = title.name
    .replace(/\[([^\]]*)\]/g, (_, inside: string) => (/^\d{4}$/.test(inside) ? ` (${inside}) ` : " "))
    .replace(/\s+/g, " ")
    .trim();

  for (let before = ""; before !== rest; ) {
    before = rest;
    rest = rest.replace(LEADING, "");
    // Adın tamamı sayıysa ("1917") yıl değildir; önünde bir ad kalmalıdır.
    const [, head, inBrackets, bare] = /^(\S.*?)\s*(?:\((\d{4})\)|[\s-](\d{4}))$/.exec(rest) ?? [];
    const digits = inBrackets ?? bare;
    if (year === undefined && digits && isYear(digits)) {
      year = Number(digits);
      rest = head!;
    } else {
      const [tail, inside, word] = /\s*\(([^)]*)\)$|\s(\S+)$/.exec(rest) ?? [];
      if (tail && isNoise(inside ?? word!)) rest = rest.slice(0, -tail.length);
    }
    rest = rest.replace(/[\s|:-]+$/, "");
  }
  const text = isNoise(rest) ? title.name.trim() : rest;
  const known = title.year ?? year;
  return { text, ...(known ? { year: known } : {}) };
}

/** Yılı bilinmeyen adın anahtarı bununla başlar. */
export const UNDATED = "-";

/**
 * Eşleşmeler bununla saklanır; adı ve yılı belli olan içerik her sağlayıcıda aynı anahtarı verir.
 * Yılı bilinmeyen adaşlar ("Aslan Kral") başka filmler olabilir, bu yüzden anahtara içeriğin kimliği de girer.
 */
export function matchKey(kind: Kind, { text, year }: Query, titleId: string): string {
  const name = `${kind}|${fold(text)}|`;
  return year ? hash53(name + year) : UNDATED + hash53(name + titleId);
}

async function ask(path: string, f: Fetch): Promise<Record<string, unknown>> {
  const reply = await getText(CATALOG + path, f, CATALOG_STALL_MS);
  try {
    return JSON.parse(reply) as Record<string, unknown>;
  } catch {
    throw new SourceError("bad_response");
  }
}

/** Kataloğun bulduğu içeriğin kimliği ve yılı ("2010-2013" ise 2010). */
interface Found {
  id: string;
  releaseInfo?: unknown;
}

async function first(kind: Kind, text: string, f: Fetch): Promise<Found | undefined> {
  const { metas } = await ask(`/catalog/${kind}/top/search=${encodeURIComponent(text)}.json`, f);
  if (!Array.isArray(metas)) throw new SourceError("bad_response");
  const found = metas[0] as Found | undefined;
  return typeof found?.id === "string" && /^tt\d+$/.test(found.id) ? found : undefined;
}

export interface Entry {
  name: string;
  year: string;
  tmdb?: number;
}

export async function catalogEntry(kind: Kind, imdb: string, f: Fetch): Promise<Entry> {
  const meta = ((await ask(`/meta/${kind}/${imdb}.json`, f)).meta ?? {}) as Record<string, unknown>;
  const tmdb = Number(meta.moviedb_id);
  return { name: String(meta.name ?? ""), year: String(meta.releaseInfo ?? ""), ...(tmdb > 0 ? { tmdb } : {}) };
}

/**
 * Yanlış film göstermek, seçenek göstermemekten kötüdür. Bu yüzden yalnızca ilk sonuca bakılır ve yılı aynı
 * olmalıdır. Yıl bilinmiyorsa ya da bir yıl fark varsa sağlayıcının verdiği bilgi karar verir.
 * Ağ hatasında atar; "bulunamadı" ancak katalog yanıt verdiyse söylenir.
 */
export async function findImdb(kind: Kind, query: Query, f: Fetch, info: () => Promise<Info>): Promise<string | null> {
  const found = await first(kind, query.text, f);
  const year = Number(/^\d{4}/.exec(String(found?.releaseInfo ?? ""))?.[0]);
  if (!found || !year) return null;
  if (query.year === year) return found.id;
  if (query.year !== undefined && Math.abs(query.year - year) > 1) return null;

  const detail = await info();
  if (detail.tmdb) {
    const { tmdb } = await catalogEntry(kind, found.id, f);
    return tmdb === detail.tmdb ? found.id : null;
  }
  return query.year === undefined && detail.year === year ? found.id : null;
}
