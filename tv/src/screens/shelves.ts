import type { Kind, Shelf, Title } from "../../../src/core/types.ts";
import { make, type Screen } from "../navigation.ts";
import type { Light, Pictures } from "../pictures.ts";
import { PosterRow } from "../poster-row.ts";
import type { ListedTitle } from "../viewer.ts";
import { hintBar, type Hint, menu, tabItems, type Tabs } from "./menu.ts";
import { posters, titleParts } from "./poster.ts";

interface Row {
  id: string;
  name: string;
  /** Büyük rafta yalnızca çizilirken çıkarılır. */
  items(): ListedTitle[];
}

interface Deps {
  kind: Kind;
  tabs: Tabs;
  shelves(): Shelf[];
  /** En yenisi başta. */
  continuing(): ListedTitle[];
  favorites(): ListedTitle[];
  /** Son okuma başarısız; raflar eskisidir. */
  problem(): boolean;
  pictures: Pictures;
  light: Light;
  /** Arkada yayın sürüyorsa ışık çizilmez. */
  playing(): boolean;
  placeOf(entry: ListedTitle): { ms: number; total: number } | undefined;
  isWatched(entry: ListedTitle): boolean;
  hints: Hint[];
  onOpen(title: Title): void;
  /** Sarı tuş. Listede olmayan kayıt yalnızca çıkarılabilir. */
  onFavorite(entry: ListedTitle): void;
  onSearch(): void;
  onRetry(): void;
}

/** Bir rafın boyu; `app.css` ile aynıdır. */
const ROW_HEIGHT = 440;

const keyOf = ({ title, name }: ListedTitle): string => title?.id ?? `?${name}`;
export const listed = (kind: Kind, titles: readonly Title[]): ListedTitle[] => titles.map((title) => ({ name: title.name, title, kind }));

/** Afiş rafları. En çok üçü çizilir: seçili olan ve iki yanı. */
export function shelvesScreen(deps: Deps): Screen & { update(): void } {
  const { kind, pictures, light, playing } = deps;
  let rows: Row[] = [];
  let index = 0;
  let inMenu = false;
  let ticking: ReturnType<typeof setInterval> | undefined;
  /** Rafta kalınan öğe ve sırası. */
  const places = new Map<string, { key: string | undefined; index: number }>();
  const drawn = new Map<string, { el: HTMLElement; row: PosterRow<ListedTitle> }>();

  const top = menu([
    ...tabItems(kind, deps.tabs, () => (inMenu = false)),
    { label: "Yeniden dene", action: true, shown: deps.problem, run: deps.onRetry },
  ]);
  const name = make("baslik iki-satir");
  const about = make("ust-not");
  const strip = make("serit");
  const host = make("raflar", "", strip);
  const el = make("ekran raf-ekrani", "", make("perde tam"), top.el, make("ust-bilgi", "", name, about), host, hintBar(deps.hints));

  const current = () => drawn.get(rows[index]?.id ?? "")?.row;
  const cards = posters({ pictures, light, placeOf: deps.placeOf, isWatched: deps.isWatched, lit: () => (playing() || el.hidden ? undefined : current()?.item) });

  function build({ id, name: label, items }: Row): { el: HTMLElement; row: PosterRow<ListedTitle> } {
    const line = make("raf-seridi");
    const row = new PosterRow(line, { draw: cards.draw });
    const all = items();
    const kept = places.get(id);
    const at = all.findIndex((entry) => keyOf(entry) === kept?.key);
    row.set(all, at >= 0 ? at : (kept?.index ?? 0));
    const shelf = make("raf", "", make("raf-adi", label), line);
    strip.append(shelf);
    return { el: shelf, row };
  }

  function draw(): void {
    const near = new Set(rows.slice(Math.max(0, index - 1), index + 2).map(({ id }) => id));
    for (const [id, one] of drawn) {
      if (near.has(id)) continue;
      one.el.remove();
      drawn.delete(id);
    }
    rows.forEach((row, i) => {
      if (!near.has(row.id)) return;
      let one = drawn.get(row.id);
      if (!one) drawn.set(row.id, (one = build(row)));
      one.el.style.transform = `translateY(${i * ROW_HEIGHT}px)`;
      one.row.activate(!inMenu && i === index);
    });
    strip.style.transform = `translateY(${-index * ROW_HEIGHT}px)`;
    if (rows.length === 0) inMenu = true;
    top.status.textContent = deps.problem() ? `${kind === "movie" ? "Film" : "Dizi"} listesi yenilenemedi` : "";
    top.activate(inMenu);
    const entry = current()?.item;
    const parts = entry && titleParts(entry);
    name.textContent = parts?.name ?? "";
    about.textContent = entry ? [parts?.year, entry.title ? rows[index]!.name : "Listede yok"].filter(Boolean).join(" · ") : "";
  }

  /** Seçili rafın yerini saklar. */
  function keep(): void {
    const row = current();
    if (row) places.set(rows[index]!.id, { key: row.item && keyOf(row.item), index: row.index });
  }

  function update(): void {
    keep();
    const before = rows[index]?.id;
    const [continuing, favorites] = [deps.continuing(), deps.favorites()];
    rows = [
      ...(continuing.length > 0 ? [{ id: "devam", name: "İzlemeye devam et", items: deps.continuing }] : []),
      ...(favorites.length > 0 ? [{ id: "favoriler", name: "Favoriler", items: deps.favorites }] : []),
      ...deps.shelves().map(({ id, name: label, titles }) => ({ id, name: label, items: () => listed(kind, titles) })),
    ];
    const at = rows.findIndex(({ id }) => id === before);
    index = Math.max(0, at >= 0 ? at : Math.min(index, rows.length - 1));
    for (const { el: shelf } of drawn.values()) shelf.remove();
    drawn.clear();
    // Üste raf eklenince seçili raf ekranda kaymasın.
    strip.classList.add("sabit");
    draw();
    void strip.offsetHeight;
    strip.classList.remove("sabit");
    cards.settle();
  }

  return {
    el,
    update,
    press: (action) => {
      if (action === "back") return false;
      if (action === "blue") {
        deps.onSearch();
        return true;
      }
      const row = current();
      if (inMenu) {
        if (action === "down") inMenu = rows.length === 0;
        else top.press(action);
      } else if (action === "left" || action === "right") {
        if (row?.move(action === "right" ? 1 : -1)) cards.settle();
      } else if (action === "up" && index === 0) {
        inMenu = true;
      } else if (action === "up" || action === "down") {
        keep();
        const next = Math.min(rows.length - 1, index + (action === "down" ? 1 : -1));
        if (next !== index) cards.settle();
        index = next;
      } else if (action === "ok" && row?.item?.title) {
        deps.onOpen(row.item.title);
        return true;
      } else if (action === "yellow" && row?.item) {
        deps.onFavorite(row.item);
      }
      draw();
      return true;
    },
    shown: () => {
      top.tick();
      ticking = setInterval(top.tick, 5_000);
      inMenu = false;
      update();
    },
    hidden: () => {
      clearInterval(ticking);
      keep();
      cards.stop();
    },
  };
}
