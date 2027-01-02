import { make } from "../navigation.ts";
import type { SubtitleColor, SubtitleFont, SubtitleLook } from "../types.ts";
import { colorPanel, fontPanel, placePanel } from "./look-panels.ts";
import { type Choice, cycle, percent } from "./options.ts";

type Look = Required<SubtitleLook>;

const DEFAULT: Look = {
  size: 100, font: "vitv", weight: "normal", color: "white", opacity: 100, edge: "shadow", edgeColor: "black",
  ground: "black", groundOpacity: 0, height: 5, side: 0, align: "center", line: "normal", letter: "normal",
};

/** Yüzdeyle değişenlerin sınırları. */
const RANGES = {
  size: { from: 50, to: 300, step: 10 },
  opacity: { from: 20, to: 100, step: 10 },
  groundOpacity: { from: 0, to: 100, step: 10 },
  height: { from: 0, to: 100, step: 1 },
  side: { from: -100, to: 100, step: 1 },
} as const;

const COLUMNS = 8;
/** Renk tablosunun sırasıyla: nötrler, sonra sekiz rengin açık, canlı ve koyu tonu. */
const COLORS: Readonly<Record<SubtitleColor, readonly [name: string, hex: string]>> = {
  white: ["Beyaz", "#ffffff"], ivory: ["Kırık beyaz", "#f4efe4"], cream: ["Krem", "#ffe9b8"], light: ["Açık gri", "#c9c9cc"],
  silver: ["Gri", "#8f8f94"], gray: ["Koyu gri", "#48484c"], coal: ["Antrasit", "#1f1f22"], black: ["Siyah", "#000000"],
  "pale-red": ["Açık kırmızı", "#ffb0a8"], "pale-orange": ["Açık turuncu", "#ffcf9e"], "pale-yellow": ["Açık sarı", "#fff59a"], "pale-green": ["Açık yeşil", "#b6f7b8"],
  "pale-cyan": ["Açık turkuaz", "#aef6f3"], "pale-blue": ["Açık mavi", "#b0d5ff"], "pale-purple": ["Açık mor", "#dcc5ff"], "pale-pink": ["Açık pembe", "#ffc2e4"],
  red: ["Kırmızı", "#ff3b30"], orange: ["Turuncu", "#ff9500"], yellow: ["Sarı", "#ffe600"], green: ["Yeşil", "#2ee84a"],
  cyan: ["Turkuaz", "#00e5f0"], blue: ["Mavi", "#3d8bff"], purple: ["Mor", "#a765ff"], pink: ["Pembe", "#ff4fc3"],
  "deep-red": ["Koyu kırmızı", "#7d1410"], "deep-orange": ["Koyu turuncu", "#8a4300"], "deep-yellow": ["Koyu sarı", "#7a6600"], "deep-green": ["Koyu yeşil", "#0f5a24"],
  "deep-cyan": ["Koyu turkuaz", "#00565e"], navy: ["Lacivert", "#0c2250"], "deep-purple": ["Koyu mor", "#3e1a78"], "deep-pink": ["Koyu pembe", "#7d1452"],
};
export interface Swatch {
  key: SubtitleColor;
  name: string;
  hex: string;
}
const SWATCHES = Object.entries(COLORS).map(([key, [name, hex]]): Swatch => ({ key: key as SubtitleColor, name, hex }));
/** Tablonun satırları. */
export const PALETTE: readonly (readonly Swatch[])[] = Array.from({ length: SWATCHES.length / COLUMNS }, (_, row) => SWATCHES.slice(row * COLUMNS, (row + 1) * COLUMNS));

/** Yazı tipinin dosyasında bulunmayan kalınlık, harfin çevresine ince bir çizgi çekilerek verilir. */
type Weights = Record<Look["weight"], readonly [weight: string, stroke: string]>;
const FULL: Weights = { thin: ["400", "0"], normal: ["600", "0"], bold: ["750", "0"], black: ["900", "0"] };
const FIXED: Weights = { ...FULL, bold: ["700", "0"] };
const TO_BOLD: Weights = { ...FIXED, black: ["700", ".035em"] };
const PAIR: Weights = { ...TO_BOLD, normal: ["400", ".016em"] };

interface Font {
  name: string;
  /** Neye benzediği ya da nerede kullanıldığı. */
  note?: string;
  family: string;
  weights: Weights;
}
export const FONTS: Readonly<Record<SubtitleFont, Font>> = {
  vitv: { name: "ViTV", family: '"Mona Sans", sans-serif', weights: FULL },
  arimo: { name: "Arimo", note: "Arial eşi", family: '"Arimo Variable", sans-serif', weights: TO_BOLD },
  roboto: { name: "Roboto", note: "YouTube", family: '"Roboto Variable", sans-serif', weights: FULL },
  open: { name: "Open Sans", family: '"Open Sans Variable", sans-serif', weights: FULL },
  noto: { name: "Noto Sans", family: '"Noto Sans Variable", sans-serif', weights: FULL },
  lato: { name: "Lato", family: '"Lato", sans-serif', weights: FIXED },
  inter: { name: "Inter", family: '"Inter Variable", sans-serif', weights: FULL },
  source: { name: "Source Sans", family: '"Source Sans 3 Variable", sans-serif', weights: FULL },
  montserrat: { name: "Montserrat", family: '"Montserrat Variable", sans-serif', weights: FULL },
  poppins: { name: "Poppins", family: '"Poppins", sans-serif', weights: FIXED },
  dejavu: { name: "DejaVu Sans", note: "Verdana benzeri", family: '"DejaVu Sans", sans-serif', weights: PAIR },
  atkinson: { name: "Atkinson", note: "Kolay okunur", family: '"Atkinson Hyperlegible Next Variable", sans-serif', weights: FULL },
  serif: { name: "Tinos", note: "Times eşi", family: '"Tinos", serif', weights: PAIR },
  mono: { name: "Cousine", note: "Courier New eşi", family: '"Cousine", monospace', weights: PAIR },
  sans: { name: "TV yazısı", family: "sans-serif", weights: PAIR },
};
const FONT_NAMES = Object.entries(FONTS).map(([key, { name }]) => [key as SubtitleFont, name] as const);
const WEIGHTS = { thin: ["İnce"], normal: ["Normal"], bold: ["Kalın"], black: ["Çok kalın"] } as const;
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
  // Yatay konum gelmeden önce hizalama yazının yerini de belirliyordu.
  if (look.side === undefined) now.side = { left: -100, center: 0, right: 100 }[now.align as Look["align"]];
  return now as unknown as Look;
}

export type Place = Required<Pick<SubtitleLook, "side" | "height">>;

export function placeOf(look: SubtitleLook | undefined): Place {
  const { side, height } = whole(look);
  return { side, height };
}

/** Yön tuşuyla kaydırılmış konum; basılı tutulunca hızlanır, kenarda durur. */
export function moved(look: SubtitleLook | undefined, action: "up" | "down" | "left" | "right", held: boolean): Place {
  const { side, height } = placeOf(look);
  const step = (action === "up" || action === "right" ? 1 : -1) * (held ? 3 : 1);
  const within = (value: number, { from, to }: { from: number; to: number }) => Math.max(from, Math.min(value, to));
  return action === "left" || action === "right" ? { side: within(side + step, RANGES.side), height } : { side, height: within(height + step, RANGES.height) };
}

/** Konumun yönü ve yüzdesi. */
export function placeText(look: SubtitleLook | undefined): { side: string; height: string } {
  const { side, height } = whole(look);
  return {
    side: side === 0 ? "Ortada" : Math.abs(side) === 100 ? (side < 0 ? "En solda" : "En sağda") : `${side < 0 ? "Sola" : "Sağa"} %${Math.abs(side)}`,
    height: height === 0 ? "En altta" : height === 100 ? "En üstte" : `Alttan %${height}`,
  };
}

/** Altyazının görünüm satırları. Değişiklik hemen uygulanır. */
export function lookChoices(look: SubtitleLook | undefined, onLook: (look: SubtitleLook) => void): Choice[] {
  const now = whole(look);
  const scale = (label: string, key: keyof typeof RANGES): Choice => ({ label, ...percent(now[key], RANGES[key], (value) => onLook({ ...now, [key]: value })) });
  const named = (label: string, key: Exclude<keyof typeof NAMED, "font">): Choice => {
    const values = Object.entries(NAMED[key]).map(([value, [name]]) => [value, name] as const);
    return { label, ...cycle<string>(values, now[key], (value) => onLook({ ...now, [key]: value })) };
  };
  const color = (label: string, key: "color" | "edgeColor" | "ground"): Choice => ({
    ...named(label, key),
    swatch: COLORS[now[key]][1],
    panel: () => colorPanel(label, now[key], (value) => onLook({ ...now, [key]: value })),
  });
  return [
    scale("Boyut", "size"),
    { label: "Yazı tipi", ...cycle<SubtitleFont>(FONT_NAMES, now.font, (font) => onLook({ ...now, font })), panel: () => fontPanel(now.font, (font) => onLook({ ...now, font })) },
    named("Kalınlık", "weight"),
    color("Renk", "color"),
    scale("Opaklık", "opacity"),
    named("Kenar", "edge"),
    color("Kenar rengi", "edgeColor"),
    color("Zemin rengi", "ground"),
    scale("Zemin opaklığı", "groundOpacity"),
    { label: "Konum", value: `${now.side === 0 ? "" : `${now.side < 0 ? "←" : "→"} %${Math.abs(now.side)}  `}↑ %${now.height}`, panel: () => placePanel(now, (place) => onLook({ ...now, ...place })) },
    named("Satırların hizası", "align"),
    named("Satır aralığı", "line"),
    named("Harf aralığı", "letter"),
    { label: "İlk görünüme dön", act: () => onLook({}) },
  ];
}

const SIZE = 44;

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

/** Yazının yeri. Kenara yaklaştıkça kendi boyu kadar geri çekilir, ekrandan taşmaz; hesabı `app.css` yapar. */
const placeStyle = ({ side, height }: Look) => ({ "--sol": `${(side + 100) / 2}%`, "--alt": `${height}%` });

/** Görünümün CSS karşılığı. */
export function lookStyle(look?: SubtitleLook) {
  const now = whole(look);
  const { family, weights } = FONTS[now.font];
  const [weight, stroke] = weights[now.weight];
  return {
    place: placeStyle(now),
    box: {
      fontSize: `${(SIZE * now.size) / 100}px`,
      fontFamily: family,
      fontWeight: weight,
      textAlign: now.align,
      lineHeight: LINES[now.line][1],
      letterSpacing: LETTERS[now.letter][1],
    },
    ground: { backgroundColor: rgb(COLORS[now.ground][1], now.groundOpacity) },
    text: { color: COLORS[now.color][1], opacity: String(now.opacity / 100), textShadow: EDGE_SHADOWS[now.edge](COLORS[now.edgeColor][1]), webkitTextStroke: `${stroke} currentColor` },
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
      const { box, place, ground: back, text } = lookStyle(look);
      Object.assign(el.style, box);
      for (const [name, value] of Object.entries(place)) el.style.setProperty(name, value);
      // Dosyası şimdi okunur; ilk altyazıda yazı gecikmesin.
      void document.fonts.load(`${box.fontWeight} 40px ${box.fontFamily}`, "ağ");
      Object.assign(ground.style, back);
      Object.assign(words.style, text);
    },
  };
}
