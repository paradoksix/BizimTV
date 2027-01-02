import { make } from "../navigation.ts";
import type { SubtitleColor, SubtitleLook } from "../types.ts";
import { type Choice, cycle, percent } from "./options.ts";

type Look = Required<SubtitleLook>;

const DEFAULT: Look = {
  size: 100, font: "vitv", weight: "normal", color: "white", opacity: 100, edge: "shadow", edgeColor: "black",
  ground: "black", groundOpacity: 0, height: 5, align: "center", line: "normal", letter: "normal",
};

/** Yüzdeyle değişenlerin sınırları. */
const RANGES = {
  size: { from: 50, to: 300, step: 10 },
  opacity: { from: 20, to: 100, step: 10 },
  groundOpacity: { from: 0, to: 100, step: 10 },
  height: { from: 0, to: 100, step: 5 },
} as const;

const COLORS = {
  white: ["Beyaz", "#ffffff"], light: ["Açık gri", "#c9c9c9"], yellow: ["Sarı", "#ffe14a"], orange: ["Turuncu", "#ffae3b"], red: ["Kırmızı", "#ff5a4f"],
  pink: ["Pembe", "#ff92d0"], purple: ["Mor", "#c7a0ff"], blue: ["Mavi", "#6fb5ff"], cyan: ["Turkuaz", "#6ee7df"], green: ["Yeşil", "#7df09a"],
  gray: ["Koyu gri", "#3a3a3c"], navy: ["Lacivert", "#0c2250"], black: ["Siyah", "#000000"],
} as const satisfies Record<SubtitleColor, readonly [string, string]>;
const FONTS = { vitv: ["ViTV", '"Mona Sans", sans-serif'], sans: ["TV yazısı", "sans-serif"], serif: ["Tırnaklı", "serif"], mono: ["Eş aralıklı", "monospace"] } as const;
const WEIGHTS = { thin: ["İnce", "400"], normal: ["Normal", "600"], bold: ["Kalın", "750"], black: ["Çok kalın", "900"] } as const;
const EDGES = { shadow: ["Gölge"], outline: ["Kenarlık"], thick: ["Kalın kenarlık"], none: ["Yok"] } as const;
const ALIGNS = { center: ["Ortada"], left: ["Solda"], right: ["Sağda"] } as const;
const LINES = { tight: ["Dar", "1.15"], normal: ["Normal", "1.35"], wide: ["Geniş", "1.65"] } as const;
const LETTERS = { tight: ["Dar", "-0.025em"], normal: ["Normal", "0em"], wide: ["Geniş", "0.045em"], wider: ["Çok geniş", "0.09em"] } as const;

const NAMED = { font: FONTS, weight: WEIGHTS, color: COLORS, edge: EDGES, edgeColor: COLORS, ground: COLORS, align: ALIGNS, line: LINES, letter: LETTERS } as const;

export const SAMPLE_TEXT = "Altyazı böyle görünür,\nikinci satırı da böyle.";

/** Eksik, eski ya da bozuk değer ilk değerdir. */
function whole(look: SubtitleLook = {}): Look {
  const now: Record<string, unknown> = { ...DEFAULT };
  for (const [key, { from, to, step }] of Object.entries(RANGES)) {
    const value = look[key as keyof typeof RANGES];
    if (typeof value === "number" && value >= from && value <= to && (value - from) % step === 0) now[key] = value;
  }
  for (const [key, values] of Object.entries(NAMED)) {
    const value = look[key as keyof typeof NAMED];
    if (typeof value === "string" && Object.hasOwn(values, value)) now[key] = value;
  }
  return now as unknown as Look;
}

/** Altyazının görünüm satırları. Değişiklik hemen uygulanır. */
export function lookChoices(look: SubtitleLook | undefined, onLook: (look: SubtitleLook) => void): Choice[] {
  const now = whole(look);
  const scale = (label: string, key: keyof typeof RANGES): Choice => ({ label, ...percent(now[key], RANGES[key], (value) => onLook({ ...now, [key]: value })) });
  const named = (label: string, key: keyof typeof NAMED): Choice => {
    const values = Object.entries(NAMED[key]).map(([value, [name]]) => [value, name] as const);
    return { label, ...cycle<string>(values, now[key], (value) => onLook({ ...now, [key]: value })) };
  };
  return [
    scale("Boyut", "size"),
    named("Yazı tipi", "font"),
    named("Kalınlık", "weight"),
    named("Renk", "color"),
    scale("Opaklık", "opacity"),
    named("Kenar", "edge"),
    named("Kenar rengi", "edgeColor"),
    named("Zemin rengi", "ground"),
    scale("Zemin opaklığı", "groundOpacity"),
    scale("Yükseklik", "height"),
    named("Hizalama", "align"),
    named("Satır aralığı", "line"),
    named("Harf aralığı", "letter"),
    { label: "İlk görünüme dön", act: () => onLook({}) },
  ];
}

const SIZE = 44;
/** Yazının ekranın altında ve üstünde bıraktığı pay. */
const MARGIN = 24;

/** Yazının çevresine eşit aralıklı gölgeler: TV'nin motoru harfin dışına çizgi çekemiyor. */
const ring = (em: number, count: number, color: string): string =>
  Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * 2 * Math.PI;
    return `${(Math.cos(angle) * em).toFixed(3)}em ${(Math.sin(angle) * em).toFixed(3)}em 0 ${color}`;
  }).join(", ");

const EDGE_SHADOWS: Record<Look["edge"], (color: string) => string> = {
  none: () => "none",
  shadow: (color) => `0 0 .14em ${color}, 0 .045em .09em ${color}, 0 0 .32em ${color}`,
  outline: (color) => ring(0.055, 12, color),
  thick: (color) => `${ring(0.1, 16, color)}, ${ring(0.05, 8, color)}`,
};

const rgb = (hex: string, percentage: number): string => `rgb(${[1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16)).join(" ")} / ${percentage / 100})`;

/** Görünümün CSS karşılığı. `lift`: yukarı çıktıkça yazı kendi boyu kadar aşağı iner, ekrandan taşmaz. */
export function lookStyle(look?: SubtitleLook) {
  const now = whole(look);
  return {
    box: {
      fontSize: `${(SIZE * now.size) / 100}px`,
      fontFamily: FONTS[now.font][1],
      fontWeight: WEIGHTS[now.weight][1],
      textAlign: now.align,
      lineHeight: LINES[now.line][1],
      letterSpacing: LETTERS[now.letter][1],
      bottom: `${MARGIN + Math.round(((1_080 - 2 * MARGIN) * now.height) / 100)}px`,
      lift: `${now.height}%`,
    },
    ground: { backgroundColor: rgb(COLORS[now.ground][1], now.groundOpacity) },
    text: { color: COLORS[now.color][1], opacity: String(now.opacity / 100), textShadow: EDGE_SHADOWS[now.edge](COLORS[now.edgeColor][1]) },
  };
}

export interface SubtitleBox {
  readonly el: HTMLElement;
  show(text: string): void;
  look(look: SubtitleLook | undefined): void;
}

/** Ekrandaki altyazı. */
export function subtitleBox(): SubtitleBox {
  const words = document.createElement("span");
  const ground = make("", "", words);
  const el = make("altyazi", "", ground);
  let drawn: SubtitleLook | undefined | null = null;
  el.hidden = true;
  return {
    el,
    show: (text) => {
      if (words.textContent !== text) words.textContent = text;
      el.hidden = text === "";
    },
    look: (look) => {
      if (look === drawn) return;
      drawn = look;
      const { box: { bottom, lift, ...box }, ground: back, text } = lookStyle(look);
      Object.assign(el.style, box);
      el.style.setProperty("--alt", bottom);
      el.style.setProperty("--in", lift);
      Object.assign(ground.style, back);
      Object.assign(words.style, text);
    },
  };
}
