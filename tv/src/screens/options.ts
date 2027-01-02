import { LongList } from "../long-list.ts";
import { type Action, make } from "../navigation.ts";
import type { Shape } from "../player.ts";
import { type Track, trackNames } from "../tracks.ts";

/** Listenin satırı: seçilir, sağ ve solla değeri değişir ya da başka bir liste açar. */
export interface Choice {
  label: string;
  /** Şu an geçerli olan. */
  chosen?: boolean;
  pick?(): void;
  /** Değiştirilen değerin yazısı. */
  value?: string;
  /** Uçta başa döner. */
  change?(step: 1 | -1): void;
  more?(): Choice[];
  /** OK ile yapılır, liste açık kalır. */
  act?(): void;
  /** Değerin önünde görünen renk. */
  swatch?: string;
  /** OK ile listenin yerine açılan ayar penceresi. */
  panel?(): Panel;
}

/** Listenin yerine geçen ayar penceresi. Değişiklik hemen uygulanır; OK bitirir, Geri eskisine döndürür. */
export interface Panel {
  readonly el: HTMLElement;
  /** İşi bittiyse `true`. */
  press(action: Action, held: boolean): boolean;
}

export interface Options {
  readonly el: HTMLElement;
  readonly isOpen: boolean;
  /** İç içe açılan listelerin kaçıncısı; kapalıyken 0. */
  readonly level: number;
  /** `direct`: denetimlerden değil renkli tuşla açıldı; kapanınca denetimler de kapanır. */
  open(choices: () => Choice[], direct: boolean): void;
  /** Kapandıysa ve doğrudan açılmışsa `true`. */
  press(action: Action, held: boolean): boolean;
  close(): boolean;
}

const ROW_HEIGHT = 78;
const ROWS = 7;

export function choiceRow(className: string, { label, chosen, value, change, more, swatch, panel }: Choice): HTMLElement {
  const shown = value === undefined ? undefined : make(change ? "ayar-degeri" : "ayar-degeri duz", value);
  if (swatch) {
    const dot = make("renk-karesi");
    dot.style.backgroundColor = swatch;
    shown?.prepend(dot);
  }
  const extra = [...(shown ? [shown] : []), ...(more || (panel && !change) ? [make("ok-isareti")] : [])];
  return make(chosen ? `${className} isaretli` : className, "", make("ad", label), ...extra);
}

/** Oynatıcının seçenek listesi: görüntü, ses, altyazı ve altyazının görünümü. */
export function optionList(): Options {
  const el = make("secenekler");
  let list: LongList<Choice> | undefined;
  let panel: Panel | undefined;
  let direct = false;
  /** Açık listeler; sonuncusu görünür. */
  let levels: { choices: () => Choice[]; at: number }[] = [];
  el.hidden = true;

  function close(): boolean {
    el.hidden = true;
    el.replaceChildren();
    list = undefined;
    panel = undefined;
    levels = [];
    return direct;
  }

  function show(): void {
    const { choices, at } = levels.at(-1)!;
    const all = choices();
    const rows = Math.min(ROWS, all.length);
    const host = make("secenek-listesi");
    host.style.height = `${rows * ROW_HEIGHT - 6}px`;
    el.replaceChildren(host);
    list = new LongList<Choice>(host, { rowHeight: ROW_HEIGHT, rows, draw: (choice) => choiceRow("secenek", choice) });
    list.set(all, at);
    list.activate(true);
    el.hidden = false;
  }

  function enter(choices: () => Choice[]): void {
    levels.push({ choices, at: Math.max(0, choices().findIndex(({ chosen }) => chosen)) });
    show();
  }

  /** Değer değişti; satırlar yeniden yazılır. Üste satır eklenmişse odak kendi satırıyla kayar. */
  function renew(): void {
    const { index, item } = list!;
    const all = levels.at(-1)!.choices();
    const moved = all.findIndex(({ label }) => label === item?.label);
    list!.set(all, all[index]?.label === item?.label || moved < 0 ? index : moved);
  }

  return {
    el,
    get isOpen() {
      return list !== undefined;
    },
    get level() {
      return levels.length + (panel ? 1 : 0);
    },
    close,
    open: (choices, fromKey) => {
      close();
      direct = fromKey;
      enter(choices);
    },
    press: (action, held) => {
      if (!list) return false;
      if (panel) {
        if (!panel.press(action, held)) return false;
        panel = undefined;
        show();
        return false;
      }
      const { item } = list;
      if (action === "up" || action === "down") {
        list.move(action === "down" ? 1 : -1);
      } else if (action === "left" || action === "right") {
        item?.change?.(action === "right" ? 1 : -1);
        renew();
      } else if (action === "ok" && item?.panel) {
        levels.at(-1)!.at = list.index;
        panel = item.panel();
        el.replaceChildren(panel.el);
      } else if (action === "ok" && (item?.change || item?.act)) {
        if (item.act) item.act();
        else item.change!(1);
        renew();
      } else if (action === "ok" && item?.more) {
        levels.at(-1)!.at = list.index;
        enter(item.more);
      } else if (action === "back" && levels.length > 1) {
        levels.pop();
        show();
      } else if (action === "ok" || action === "back") {
        if (action === "ok") item?.pick?.();
        return close();
      }
      return false;
    },
  };
}

const SHAPES: { shape: Shape; label: string }[] = [
  { shape: "auto", label: "Otomatik" },
  { shape: "fit", label: "Sığdır" },
  { shape: "fill", label: "Doldur" },
];

export const shapeName = (shape: Shape): string => SHAPES.find((one) => one.shape === shape)!.label;

export const shapeChoices = (now: Shape, onShape: (shape: Shape) => void): Choice[] =>
  SHAPES.map(({ shape, label }) => ({ label, chosen: shape === now, pick: () => onShape(shape) }));

/** Seçili izin adı. */
export function nameOfTrack(tracks: Track[], chosen: Track | undefined): string {
  const place = tracks.findIndex(({ index }) => index === chosen?.index);
  return place >= 0 ? trackNames(tracks)[place]! : "";
}

export function trackChoices(tracks: Track[], chosen: Track | undefined, onPick: (track: Track) => void): Choice[] {
  const names = trackNames(tracks);
  return tracks.map((track, i) => ({ label: names[i]!, chosen: track.index === chosen?.index, pick: () => onPick(track) }));
}

export const ON_OFF = [[true, "Açık"], [false, "Kapalı"]] as const;

/** Sırayla gezilen değerler. Bilinmeyen değer ilkidir. */
export function cycle<T>(values: readonly (readonly [T, string])[], now: T, onChange: (value: T) => void): Required<Pick<Choice, "value" | "change">> {
  const at = Math.max(0, values.findIndex(([value]) => value === now));
  return {
    value: values[at]![1],
    change: (step) => onChange(values[(at + step + values.length) % values.length]![0]),
  };
}

/** Yüzdeyle değişen değer. Uçta durur; basılı tutulunca başa dönmesin. */
export function percent(now: number, { from, to, step }: { from: number; to: number; step: number }, onChange: (value: number) => void): Required<Pick<Choice, "value" | "change">> {
  return {
    value: `%${now}`,
    change: (way) => onChange(Math.max(from, Math.min(now + way * step, to))),
  };
}
