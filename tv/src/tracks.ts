import type { TrackChoice } from "./types.ts";

export interface Track {
  type: "AUDIO" | "TEXT";
  index: number;
  /** İki harfli dil kodu; bilinmiyorsa yoktur. */
  language?: string;
}

/** Dosyalarda görülen eski üç harfli kodlar; tarayıcı yalnızca yenilerini tanır. */
const OLD: Record<string, string> = {
  alb: "sq", arm: "hy", baq: "eu", bur: "my", chi: "zh", cze: "cs", dut: "nl", fre: "fr", geo: "ka", ger: "de", gre: "el",
  ice: "is", mac: "mk", may: "ms", per: "fa", rum: "ro", slo: "sk", wel: "cy",
};
const NONE = ["und", "mul", "zxx", "mis"];
const names = new Intl.DisplayNames(["tr"], { type: "language", fallback: "none" });

const nameOf = (language: string): string | undefined => names.of(language);

/** "tur" ve "tr" aynı dildir. Adı bilinmeyen dil yok sayılır. */
export function languageOf(raw: unknown): string | undefined {
  const [, code] = /^([a-z]{2,3})(?:[-_][a-z0-9]{2,8})*$/i.exec(typeof raw === "string" ? raw.slice(0, 40).trim() : "") ?? [];
  if (!code || NONE.includes(code.toLowerCase())) return undefined;
  const short = Intl.getCanonicalLocales(OLD[code.toLowerCase()] ?? code)[0];
  return short && nameOf(short) ? short : undefined;
}

/** `order`: türündeki sırası, 1'den. */
export const trackName = ({ type, language }: Track, order: number): string => (language && nameOf(language)) || `${type === "AUDIO" ? "Ses" : "Altyazı"} ${order}`;

/** Aynı türün izleri. Aynı dildekiler numarayla ayrılır. */
export function trackNames(tracks: Track[]): string[] {
  const seen = new Map<string, number>();
  return tracks.map((track, i) => {
    const name = trackName(track, i + 1);
    const count = (seen.get(name) ?? 0) + 1;
    seen.set(name, count);
    return count > 1 ? `${name} ${count}` : name;
  });
}

export const preferred = (tracks: Track[], language: string | undefined): Track | undefined => (language ? tracks.find((track) => track.language === language) : undefined);

/** Seçilen izin saklanacak hâli. `tracks`: aynı türün izleri. */
export function choiceOf(tracks: Track[], { index, language }: Track): TrackChoice {
  return { order: tracks.findIndex((track) => track.index === index), ...(language ? { language } : {}) };
}

/** Saklanan seçim: aynı sıradaki iz, sıra değişmişse aynı dildeki. Yoksa genel dil tercihi. */
export function recall(tracks: Track[], choice: TrackChoice | undefined, language: string | undefined): Track | undefined {
  const same = choice && tracks[choice.order];
  if (same && same.language === choice.language) return same;
  return preferred(tracks, choice?.language) ?? preferred(tracks, language);
}

const MAX_TEXT = 500;

/** Altyazının ekrana yazılacak hâli: biçim işaretleri atılır, satırlar kalır. */
export const subtitleText = (raw: string): string =>
  raw
    .slice(0, MAX_TEXT * 4)
    .replace(/<br\s*\/?>|\\N|\r\n?/gi, "\n")
    .replace(/<\/?[a-z][^<>]*>|\{\\[^{}]*\}/gi, "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .join("\n")
    .slice(0, MAX_TEXT);
