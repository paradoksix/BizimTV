import type { Kind, Shelf, Title } from "../../../src/core/types.ts";
import { make, type Screen } from "../navigation.ts";
import type { Light, Pictures } from "../pictures.ts";
import { PosterRow } from "../poster-row.ts";
import type { ListedTitle } from "../viewer.ts";
import { hintBar, type Hint, menu, tabItems, type Tabs } from "./menu.ts";
import { keyOf, posters, titleParts } from "./poster.ts";
import { ALL_HIDDEN, groupsItem } from "./trouble.ts";

interface Row {
  id: string;
  name: string;
  /** Büyük rafta yalnızca çizilirken çıkarılır. */
  items(): ListedTitle[];
}

/** Rafın sonundaki kart: kategorinin kendi sayfasını açar. */
interface More {
  more: number;
}

type Card = ListedTitle | More;

interface Deps {
  kind: Kind;
  tabs: Tabs;
  shelves(): Shelf[];
  /** En yenisi başta. */
  continuing(): ListedTitle[];
  favorites(): ListedTitle[];
  /** Son okuma başarısız; raflar eskisidir. */
  problem(): boolean;
  /** Raf var ama hepsi gizli. */
  allHidden(): boolean;
  pictures: Pictures;
  light: Light;
  /** Arkada yayın sürüyorsa ışık çizilmez. */
  playing(): boolean;
  placeOf(entry: ListedTitle): { ms: number; total: number } | undefined;
  isWatched(entry: ListedTitle): boolean;
  hints: Hint[];
  onOpen(title: Title): void;
  /** Kategorinin kendi sayfası; `from`: rafta gösterilmeyen ilk film. */
  onMore(name: string, items: () => ListedTitle[], from: number): void;
  /** Sarı tuş. Listede olmayan kayıt yalnızca çıkarılabilir. */
  onFavorite(entry: ListedTitle): void;
  onSearch(): void;
  onRetry(): void;
  /** Gizlenen kategorileri açmaya götürür. */
  onGroups(): void;
}

/** Bir rafın boyu; `app.css` ile aynıdır. */
const ROW_HEIGHT = 440;

/** Rafta en yeniler durur; kalanı kategorinin sayfasındadır. */
const SHELF = 20;

const cardKey = (card: Card): string => ("more" in card ? "devami" : keyOf(card));
export const listed = (kind: Kind, titles: readonly Title[]): ListedTitle[] => titles.map((title) => ({ name: title.name, title, kind }));

/** Afiş rafları. En çok üçü çizilir: seçili olan ve iki yanı. */
export function shelvesScreen(deps: Deps): Screen & { update(): void } {
  const { kind, pictures, light, playing } = deps;
  const unit = kind === "movie" ? "film" : "dizi";
  let rows: Row[] = [];
  let index = 0;
  let inMenu = false;
  let ticking: ReturnType<typeof setInterval> | undefined;
  /** Rafta kalınan öğe ve sırası. */
  const places = new Map<string, { key: string | undefined; index: number }>();
  const drawn = new Map<string, { el: HTMLElement; row: PosterRow<Card>; count: number }>();

  const top = menu([
    ...tabItems(kind, deps.tabs, () => (inMenu = false)),
    { label: "Yeniden dene", action: true, shown: deps.problem, run: deps.onRetry },
    groupsItem(deps.allHidden, deps.onGroups),
  ]);
  const name = make("baslik iki-satir");
  const about = make("ust-not");
  const strip = make("serit");
  const host = make("raflar", "", strip);
  const el = make("ekran raf-ekrani", "", make("perde tam"), top.el, make("ust-bilgi", "", name, about), host, hintBar(deps.hints));

  const current = () => drawn.get(rows[index]?.id ?? "")?.row;
  const cards = posters({ pictures, light, placeOf: deps.placeOf, isWatched: deps.isWatched, lit: () => (playing() || el.hidden ? undefined : film()) });
  /** Odaktaki film; "Devamını gör" kartında yoktur. */
  function film(): ListedTitle | undefined {
    const card = current()?.item;
    return card && !("more" in card) ? card : undefined;
  }

  function drawCard(card: Card): HTMLElement {
    if (!("more" in card)) return cards.draw(card);
    const made = make("afis devami", "", make("afis-resmi", "", make("devami-yazisi", "Devamını gör"), make("devami-sayisi", `+${card.more}`)));
    made.setAttribute("aria-label", `Devamını gör, ${card.more} ${unit} daha`);
    return made;
  }

  function build({ id, name: label, items }: Row): { el: HTMLElement; row: PosterRow<Card>; count: number } {
    const line = make("raf-seridi");
    const row = new PosterRow<Card>(line, { draw: drawCard });
    const listed = items();
    const all: Card[] = listed.length > SHELF ? [...listed.slice(0, SHELF), { more: listed.length - SHELF }] : listed;
    const kept = places.get(id);
    const at = all.findIndex((card) => cardKey(card) === kept?.key);
    row.set(all, at >= 0 ? at : (kept?.index ?? 0));
    const shelf = make("raf", "", make("raf-adi", label), line);
    strip.append(shelf);
    return { el: shelf, row, count: listed.length };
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
    el.classList.toggle("bos", rows.length === 0);
    top.status.textContent = deps.problem() ? `${kind === "movie" ? "Film" : "Dizi"} listesi yenilenemedi` : deps.allHidden() ? ALL_HIDDEN : "";
    top.activate(inMenu);
    const entry = film();
    const parts = entry && titleParts(entry);
    const shelf = rows[index];
    name.textContent = parts?.name ?? shelf?.name ?? "";
    about.textContent = !entry ? (shelf ? `${drawn.get(shelf.id)!.count} ${unit}` : "") : [parts?.year, entry.title ? rows[index]!.name : "Listede yok"].filter(Boolean).join(" · ");
  }

  function rowsNow(): Row[] {
    const [continuing, favorites] = [deps.continuing(), deps.favorites()];
    return [
      ...(continuing.length > 0 ? [{ id: "devam", name: "İzlemeye devam et", items: deps.continuing }] : []),
      ...(favorites.length > 0 ? [{ id: "favoriler", name: "Favoriler", items: deps.favorites }] : []),
      ...deps.shelves().map(({ id, name: label, titles }) => ({ id, name: label, items: () => listed(kind, titles) })),
    ];
  }

  /** Seçili rafın yerini saklar. */
  function keep(): void {
    const row = current();
    if (row) places.set(rows[index]!.id, { key: row.item && cardKey(row.item), index: row.index });
  }

  /** Kategori sayfası açıkken liste yenilenebilir; raf her seferinde kimliğiyle bulunur. */
  const moreOf = (id: string) => () => rowsNow().find((row) => row.id === id)?.items() ?? [];

  function update(): void {
    keep();
    const before = rows[index]?.id;
    rows = rowsNow();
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
      } else if (action === "ok" && row?.item && "more" in row.item) {
        deps.onMore(rows[index]!.name, moreOf(rows[index]!.id), SHELF);
        return true;
      } else if (action === "ok" && film()?.title) {
        deps.onOpen(film()!.title!);
        return true;
      } else if (action === "yellow" && film()) {
        deps.onFavorite(film()!);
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
