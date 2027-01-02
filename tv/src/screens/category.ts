import type { Title } from "../../../src/core/types.ts";
import { make, type Screen } from "../navigation.ts";
import type { Light, Pictures } from "../pictures.ts";
import { PosterGrid } from "../poster-grid.ts";
import type { ListedTitle } from "../viewer.ts";
import { keyOf, posters, titleParts } from "./poster.ts";

interface Deps {
  name: string;
  /** "film" ya da "dizi" */
  unit: string;
  items(): ListedTitle[];
  /** Rafta kalınan yer; sayfa oradan sürer. */
  from: number;
  pictures: Pictures;
  light: Light;
  playing(): boolean;
  placeOf(entry: ListedTitle): { ms: number; total: number } | undefined;
  isWatched(entry: ListedTitle): boolean;
  onOpen(title: Title): void;
  onFavorite(entry: ListedTitle): void;
  /** Kategoriyi gizler ve raflara döner; gizlenemeyende yoktur. */
  onHide?(): void;
  onSearch(): void;
  onLeave(): void;
}

/** Tek bir kategorinin bütün film ya da dizileri. */
export function categoryScreen(deps: Deps): Screen & { update(): void } {
  const name = make("baslik");
  const about = make("ust-not");
  const heading = make("sayfa-adi");
  const host = make("afis-izgarasi");
  /** Liste boşalınca odak burada kalır. */
  const leave = make("dugme buyuk odak", "Geri dön");
  const el = make("ekran kategori-sayfasi", "", make("perde tam"), heading, make("sayfa-filmi", "", name, about, make("dugmeler", "", leave)), host);
  const cards = posters({ ...deps, lit: () => (deps.playing() || el.hidden ? undefined : grid.item) });
  const grid = new PosterGrid<ListedTitle>(host, { draw: cards.draw });
  let first = true;

  function draw(): void {
    const entry = grid.item;
    const parts = entry && titleParts(entry);
    name.textContent = parts?.name ?? "";
    leave.hidden = entry !== undefined;
    about.textContent = entry ? String(entry.title ? (parts?.year ?? "") : "Listede yok") : "Bu kategoride bir şey kalmadı";
  }

  /** Liste ya da favoriler değişti; odak filmin kimliğiyle korunur. */
  function update(): void {
    const held = grid.item && keyOf(grid.item);
    const items = deps.items();
    const at = items.findIndex((entry) => keyOf(entry) === held);
    grid.set(items, first ? deps.from : at >= 0 ? at : grid.index);
    first = false;
    heading.textContent = `${deps.name} · ${items.length} ${deps.unit}`;
    grid.activate(true);
    draw();
    cards.settle();
  }

  return {
    el,
    update,
    press: (action) => {
      if (action === "back") return false;
      const step = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1], next: [0, -2], previous: [0, 2] }[action as string];
      if (step) {
        // CH iki satır götürür; sonda bir satır kalmışsa ona.
        if (grid.move(step[0]!, step[1]!) || (Math.abs(step[1]!) > 1 && grid.move(0, Math.sign(step[1]!)))) cards.settle();
      } else if (action === "ok" && !grid.item) {
        deps.onLeave();
        return true;
      } else if (action === "ok" && grid.item?.title) {
        deps.onOpen(grid.item.title);
        return true;
      } else if (action === "yellow" && grid.item) {
        deps.onFavorite(grid.item);
      } else if (action === "red" && deps.onHide) {
        deps.onHide();
        return true;
      } else if (action === "blue") {
        deps.onSearch();
        return true;
      }
      draw();
      return true;
    },
    shown: update,
    hidden: () => cards.stop(),
  };
}
