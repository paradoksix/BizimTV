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
    // Dosya adı: "film.adi.1974.1080p.x264"; yıldan sonrası atılır.
    .replace(/^(\S+)\.((?:19|20)\d\d)(?:\.\S*)?$/, (_, head: string, digits: string) => `${head.replace(/\.+/g, " ")} (${digits})`)
    .replace(/;\s/g, ": ")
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

interface Found {
  id: string;
  /** Yazım farkı ve noktalama dışında aranan adla aynı. */
  exact: boolean;
  /** "2010-2013" ise 2010. */
  year: number;
  /** Katalog en uygun bunu buldu; Türkçe adın karşılığı çoğu kez budur. */
  first: boolean;
}

/** Bundan aşağıdaki sonuçlar aranan adla ilgisizdir. */
const MAX_FOUND = 20;
/** Bir ad için en çok bu kadar katalog kaydı açılır. */
export const MAX_ENTRIES = 3;

const plain = (name: string): string => fold(name).replace(/[^\p{L}\p{N}]+/gu, " ").trim();

/** Kataloğun tarihi belli sonuçları, kendi sırasıyla. */
async function search(kind: Kind, text: string, f: Fetch): Promise<Found[]> {
  const { metas } = await ask(`/catalog/${kind}/top/search=${encodeURIComponent(text)}.json`, f);
  if (!Array.isArray(metas)) throw new SourceError("bad_response");
  const wanted = plain(text);
  return (metas as ({ id?: unknown; name?: unknown; releaseInfo?: unknown } | null)[]).slice(0, MAX_FOUND).flatMap((meta, index) => {
    const year = Number(/^\d{4}/.exec(String(meta?.releaseInfo ?? ""))?.[0]);
    if (typeof meta?.id !== "string" || !/^tt\d+$/.test(meta.id) || !year) return [];
    return [{ id: meta.id, exact: wanted !== "" && plain(String(meta.name ?? "")) === wanted, year, first: index === 0 }];
  });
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
 * Yanlış film göstermek, seçenek göstermemekten kötüdür. Yılı tutan ilk sonuç ile adı ve yılı birebir tutan sonuç
 * güçlü adaydır; tek güçlü aday doğrudan alınır. Birden çoksa sağlayıcının verdiği TMDB numarası seçer, numara
 * yoksa adı tutan alınır. Yalnız yılı ya da yalnız adı (bir yıl farkla) tutan sonucu ancak numara doğrular.
 * Ağ hatasında atar; "bulunamadı" ancak katalog yanıt verdiyse söylenir.
 */
export async function findImdb(kind: Kind, query: Query, f: Fetch, info: () => Promise<Info>): Promise<string | null> {
  const found = await search(kind, query.text, f);
  const strongIn = (year: number): Found[] => exactFirst(found.filter((one) => one.year === year && (one.exact || one.first)));
  const verified = async (candidates: Found[], tmdb: number): Promise<string | null> => {
    for (const { id } of candidates.slice(0, MAX_ENTRIES)) {
      if ((await catalogEntry(kind, id, f)).tmdb === tmdb) return id;
    }
    return null;
  };

  const { year } = query;
  if (year !== undefined) {
    const strong = strongIn(year);
    if (strong.length === 1) return strong[0]!.id;
    const near = found.filter((one) => one.year === year || (Math.abs(one.year - year) === 1 && (one.exact || one.first)));
    const candidates = strong.length > 0 ? strong : exactFirst(near);
    if (candidates.length === 0) return null;
    const { tmdb } = await info();
    return tmdb ? verified(candidates, tmdb) : (strong[0]?.id ?? null);
  }

  const candidates = exactFirst(found.filter((one) => one.exact || one.first));
  if (candidates.length === 0) return null;
  const detail = await info();
  if (!detail.tmdb) return (detail.year && strongIn(detail.year)[0]?.id) || null;
  const near = (one: Found): number => (one.year === detail.year ? 0 : 1);
  return verified(candidates.sort((a, b) => near(a) - near(b)), detail.tmdb);
}

const exactFirst = (all: Found[]): Found[] => [...all.filter((one) => one.exact), ...all.filter((one) => !one.exact)];
