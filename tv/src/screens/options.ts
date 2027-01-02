import { LongList } from "../long-list.ts";
import { type Action, make } from "../navigation.ts";
import type { Shape } from "../player.ts";
import { type Track, trackNames } from "../tracks.ts";

export interface Choice {
  label: string;
  /** Şu an geçerli olan. */
  chosen: boolean;
  pick(): void;
}

export interface Options {
  readonly el: HTMLElement;
  readonly isOpen: boolean;
  /** `direct`: denetimlerden değil renkli tuşla açıldı; kapanınca denetimler de kapanır. */
  open(choices: Choice[], direct: boolean): void;
  /** Kapandıysa ve doğrudan açılmışsa `true`. */
  press(action: Action): boolean;
  close(): boolean;
}

const ROW_HEIGHT = 78;
const ROWS = 7;

/** Oynatıcının seçenek listesi: görüntü, ses, altyazı. */
export function optionList(): Options {
  const el = make("secenekler");
  let list: LongList<Choice> | undefined;
  let direct = false;
  el.hidden = true;

  function close(): boolean {
    el.hidden = true;
    el.replaceChildren();
    list = undefined;
    return direct;
  }

  return {
    el,
    get isOpen() {
      return list !== undefined;
    },
    close,
    open: (choices, fromKey) => {
      close();
      direct = fromKey;
      const host = make("secenek-listesi");
      const rows = Math.min(ROWS, choices.length);
      host.style.height = `${rows * ROW_HEIGHT - 6}px`;
      el.append(host);
      list = new LongList<Choice>(host, { rowHeight: ROW_HEIGHT, rows, draw: ({ label, chosen }) => make(chosen ? "secenek isaretli" : "secenek", "", make("ad", label)) });
      list.set(choices, Math.max(0, choices.findIndex(({ chosen }) => chosen)));
      list.activate(true);
      el.hidden = false;
    },
    press: (action) => {
      if (action === "up" || action === "down") list?.move(action === "down" ? 1 : -1);
      if (action === "ok") list?.item?.pick();
      return action === "ok" || action === "back" ? close() : false;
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
