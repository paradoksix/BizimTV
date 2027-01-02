import type { SubtitleLook } from "../types.ts";
import { type Choice, cycle } from "./options.ts";

const DEFAULT: Required<SubtitleLook> = { size: "medium", color: "white", ground: "none", place: "low" };

const SIZES = [["small", "Küçük"], ["medium", "Orta"], ["large", "Büyük"], ["huge", "Çok büyük"]] as const;
const COLORS = [["white", "Beyaz"], ["yellow", "Sarı"], ["green", "Yeşil"], ["blue", "Mavi"]] as const;
const GROUNDS = [["none", "Yok"], ["shade", "Yarı saydam"], ["black", "Siyah"]] as const;
const PLACES = [["low", "Altta"], ["middle", "Biraz yukarıda"], ["high", "Daha yukarıda"]] as const;

export const SAMPLE_TEXT = "Altyazı böyle görünür";

/** Altyazının görünüm satırları. `long`: satır tek başına, Ayarlar'da durur. */
export function lookChoices(look: SubtitleLook = {}, onLook: (look: SubtitleLook) => void, long = false): Choice[] {
  const now = { ...DEFAULT, ...look };
  const change = (part: SubtitleLook) => onLook({ ...now, ...part });
  return [
    { label: long ? "Altyazı boyutu" : "Boyut", ...cycle(SIZES, now.size, (size) => change({ size })) },
    { label: long ? "Altyazı rengi" : "Renk", ...cycle(COLORS, now.color, (color) => change({ color })) },
    { label: long ? "Altyazı zemini" : "Zemin", ...cycle(GROUNDS, now.ground, (ground) => change({ ground })) },
    { label: long ? "Altyazının yeri" : "Yer", ...cycle(PLACES, now.place, (place) => change({ place })) },
  ];
}

/** Görünümü altyazı öğesine uygular; değerlerin karşılığı `app.css` içindedir. */
export function applyLook(el: HTMLElement, look: SubtitleLook = {}): void {
  const { size, color, ground, place } = { ...DEFAULT, ...look };
  Object.assign(el.dataset, { boyut: size, renk: color, zemin: ground, yer: place });
}
