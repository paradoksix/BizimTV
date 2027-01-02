import type { Channel, Programme, Title } from "../../../src/core/types.ts";
import { nowAndNext, remaining } from "../guide.ts";
import { make, type Screen } from "../navigation.ts";
import type { Light, Pictures } from "../pictures.ts";
import { PosterRow } from "../poster-row.ts";
import { type Continued, isDone, type Latest, type ListedTitle } from "../viewer.ts";
import { blankLogo, logoRows } from "./logo.ts";
import type { LiveView } from "./live.ts";
import { menu, tabItems, type Tabs } from "./menu.ts";
import { posters, titleParts, wideImage } from "./poster.ts";
import { episodeName, leftText } from "./title.ts";
import { ALL_HIDDEN, isAllHidden, isTroubled, troubleItems, troubleText } from "./trouble.ts";

interface Deps {
  tabs: Tabs;
  view(): LiveView;
  continuing(): Continued[];
  /** En yenisi başta. */
  fresh(): ListedTitle[];
  /** En son izlenen. */
  latest(): Latest | undefined;
  programmes(channel: Channel): Promise<Programme[]>;
  /** Geniş görselin adresi. */
  background(title: Title): Promise<string | undefined>;
  logos: Pictures;
  posters: Pictures;
  light: Light;
  placeOf(entry: ListedTitle): { ms: number; total: number } | undefined;
  isWatched(entry: ListedTitle): boolean;
  /** Ana sayfaya girildi; arkada yayın kalmaz. */
  onShown(): void;
  onTitle(title: Title): void;
  /** Doğrudan oynatır. Sıradaki bölüm soruluyorsa bitene kadar bekletir. */
  onContinue(entry: Continued): Promise<void>;
  onChannel(channel: Channel, favorite: boolean): void;
  onBrowse(): void;
  onFavorite(item: ListedTitle | Channel): void;
  onSearch(): void;
  onRetry(): void;
  onChangeAccount(): void;
  /** Gizlenen kategorileri açmaya götürür. */
  onGroups(): void;
}

type Item = { key: string; entry: ListedTitle; channel?: undefined } | { key: string; channel: Channel; entry?: undefined };

interface Row {
  id: "devam" | "favoriler" | "son" | "yeni";
  name: string;
  items: Item[];
}

const RESTORING = "Favorileriniz ve kaldığınız yerler geliyor";
const LOGO = { width: 220, height: 124 };
/** Afiş ve kanal raflarının boyu; `app.css` ile aynıdır. */
const HEIGHTS = { posters: 440, channels: 270 };

const ofTitle = (entry: ListedTitle): Item => ({ key: entry.title?.id ?? `?${entry.name}`, entry });
const ofChannel = (channel: Channel): Item => ({ key: channel.id, channel });
const nameOf = (item: Item): string => item.entry?.name ?? item.channel!.name;

/** Ana sayfa: üstte en son izlenen, altında kalınanlar, kanallar ve yeni filmler. Yayın başlatmaz. */
export function homeScreen(deps: Deps): Screen & { update(): void; /** Program bilgisini yeniden sorar. */ tell(): void } {
  const { light } = deps;
  let rows: Row[] = [];
  /** Odağın yeri; sayı rafın sırasıdır. */
  let focus: "menu" | "hero" | number = "hero";
  let latest: Latest | undefined;
  let newest: ListedTitle | undefined;
  /** Vitrinin görseli ve programı bir kez istenir. */
  let heroKey = "";
  let heroPicture: string | undefined;
  let waiting = false;
  let ticking: ReturnType<typeof setInterval>[] = [];
  const places = new Map<string, { key: string | undefined; index: number }>();
  const drawn = new Map<string, { el: HTMLElement; row: PosterRow<Item> }>();

  const top = menu([...tabItems("home", deps.tabs, () => (focus = "hero")), ...troubleItems(deps.view, deps.onRetry, deps.onChangeAccount)]);
  const wide = make("genis");
  const image = wideImage(wide);
  const name = make("baslik iki-satir");
  const note = make("ust-not");
  const button = make("dugme buyuk");
  const hero = make("vitrin", "", name, note, make("dugmeler", "", button));
  const itemName = make("baslik iki-satir");
  const itemNote = make("ust-not");
  const info = make("ust-bilgi", "", itemName, itemNote);
  const strip = make("serit");
  const host = make("raflar", "", strip);
  const pending = make("bekleniyor", "Açılıyor");
  const el = make("ekran ana raf-ekrani", "", wide, make("perde ana-perdesi"), top.el, hero, info, host, pending);

  const rowAt = (index: number) => drawn.get(rows[index]?.id ?? "")?.row;
  const selected = (): Item | undefined => (typeof focus === "number" ? rowAt(focus)?.item : undefined);
  /** Işığın geleceği öğe: seçili olan, yoksa vitrindeki. */
  const lit = (): Item | undefined => {
    if (el.hidden) return undefined;
    const item = selected();
    if (item) return item;
    return latest?.channel ? ofChannel(latest.channel) : latest?.entry ? ofTitle(latest.entry) : newest && ofTitle(newest);
  };
  const cards = posters({ pictures: deps.posters, light, placeOf: deps.placeOf, isWatched: deps.isWatched, lit: () => lit()?.entry });
  const logos = logoRows({ pictures: deps.logos, light, ...LOGO, lit: () => lit()?.channel });
  const settle = () => {
    cards.settle();
    logos.settle();
  };

  function drawItem(item: Item): HTMLElement {
    if (item.entry) return cards.draw(item.entry);
    const box = make("logo");
    blankLogo(box, item.channel);
    const card = make("kanal-karti", "", box, make("ad", item.channel.name));
    card.setAttribute("aria-label", item.channel.name);
    logos.add(card, box, item.channel);
    return card;
  }

  function build({ id, name: label, items }: Row): { el: HTMLElement; row: PosterRow<Item> } {
    const line = make("raf-seridi");
    const row = new PosterRow<Item>(line, { draw: drawItem });
    const kept = places.get(id);
    const at = items.findIndex(({ key }) => key === kept?.key);
    row.set(items, at >= 0 ? at : (kept?.index ?? 0));
    const shelf = make("raf", "", make("raf-adi", label), line);
    strip.append(shelf);
    return { el: shelf, row };
  }

  function keep(): void {
    for (const [id, { row }] of drawn) places.set(id, { key: row.item?.key, index: row.index });
  }

  const heroTitle = (): ListedTitle | undefined => latest?.entry ?? (latest ? undefined : newest);

  /** Kaçıncı soruş; program saati değişince eskisinin yanıtı boş gelir ve sayılmaz. */
  let asking = 0;
  /** Vitrindeki kanalın süren programı. */
  function tell(): void {
    const channel = latest?.channel;
    if (!channel) return;
    const mine = ++asking;
    void deps.programmes(channel).then((list) => {
      const { current } = nowAndNext(list, Date.now());
      if (mine === asking && latest?.channel?.id === channel.id) note.textContent = current ? `${current.title} · ${remaining(list, Date.now())}` : "";
    });
  }

  /** Vitrinin yazısı, düğmesi ve görseli. */
  function drawHero(): void {
    const title = heroTitle();
    const channel = latest?.channel;
    const closed = isAllHidden(deps.view());
    name.textContent = title ? titleParts(title).name : channel ? channel.name : closed ? ALL_HIDDEN : "Kanallarınız hazır";
    button.textContent = latest ? (channel ? "İzle" : "Devam et") : newest ? "Ayrıntılar" : closed ? "Kategorileri aç" : "Kanallara göz at";
    const key = title?.title?.id ?? channel?.id ?? "";
    if (latest?.entry) {
      const { progress } = latest.entry;
      const left = progress.total > 0 ? leftText(progress.total - progress.ms) : "";
      const { episode } = progress;
      note.textContent = episode ? (isDone(progress) ? "Sıradaki bölüm" : [episodeName(episode), left].filter(Boolean).join(" · ")) : left;
    } else if (!channel) {
      note.textContent = newest ? "Yeni eklendi" : "";
    } else if (key !== heroKey) {
      note.textContent = "";
    }
    if (key === heroKey) return;
    heroKey = key;
    heroPicture = undefined;
    image.clear();
    if (channel) {
      tell();
    } else if (title?.title) {
      void deps.background(title.title).then((url) => {
        if (heroKey !== key || !url) return;
        heroPicture = url;
        if (!el.hidden) void image.show(url);
      });
    }
  }

  function draw(): void {
    const view = deps.view();
    const listed = view.categories !== undefined && !view.restoring;
    // Liste ilk kez geldi: odak düğmelerden ana sayfanın kendisine iner.
    if (listed && el.classList.contains("bos")) focus = "hero";
    if (!listed) focus = "menu";
    el.classList.toggle("bos", !listed);
    if (typeof focus === "number") focus = rows.length > 0 ? Math.min(focus, rows.length - 1) : "hero";
    const inRows = typeof focus === "number";
    top.status.textContent = view.restoring && !view.problem ? RESTORING : troubleText(view);
    top.status.hidden = !view.restoring && !isTroubled(view);
    top.activate(focus === "menu");
    hero.hidden = !listed || inRows;
    button.classList.toggle("odak", focus === "hero");
    info.hidden = !inRows;
    host.hidden = !listed;
    // Raflarda ışık seçili öğeden gelir; vitrinin görseli geri çekilir.
    el.classList.toggle("raflarda", inRows);
    pending.hidden = !waiting;

    let y = 0;
    let start = 0;
    rows.forEach((row, i) => {
      const one = drawn.get(row.id)!;
      if (i === focus) start = y;
      one.el.style.transform = `translateY(${y}px)`;
      one.row.activate(i === focus);
      y += row.id === "devam" || row.id === "yeni" ? HEIGHTS.posters : HEIGHTS.channels;
    });
    strip.style.transform = `translateY(${-start}px)`;
    const item = selected();
    const parts = item?.entry && titleParts(item.entry);
    itemName.textContent = item ? (parts?.name ?? nameOf(item)) : "";
    itemNote.textContent = item ? [parts?.year, rows[focus as number]!.name].filter(Boolean).join(" · ") : "";
  }

  function update(): void {
    keep();
    const before = typeof focus === "number" ? rows[focus]?.id : undefined;
    const { favorites, recent } = deps.view();
    const channels = (list: LiveView["favorites"]) => list.flatMap(({ channel }) => (channel ? [ofChannel(channel)] : []));
    const fresh = deps.fresh();
    latest = deps.latest();
    newest = fresh[0];
    const all: Row[] = [
      { id: "devam", name: "İzlemeye devam et", items: deps.continuing().map(ofTitle) },
      { id: "favoriler", name: "Favori kanallar", items: channels(favorites) },
      { id: "son", name: "Son kanallar", items: channels(recent) },
      { id: "yeni", name: "Yeni filmler", items: fresh.map(ofTitle) },
    ];
    rows = all.filter(({ items }) => items.length > 0);
    for (const { el: shelf } of drawn.values()) shelf.remove();
    drawn.clear();
    for (const row of rows) drawn.set(row.id, build(row));
    if (before) {
      const at = rows.findIndex(({ id }) => id === before);
      if (at >= 0) focus = at;
    }
    strip.classList.add("sabit");
    drawHero();
    draw();
    void strip.offsetHeight;
    strip.classList.remove("sabit");
    settle();
  }

  function resume(entry: Continued): void {
    if (waiting) return;
    waiting = true;
    void deps.onContinue(entry).finally(() => {
      waiting = false;
      draw();
    });
  }

  function openItem({ entry, channel }: Item, row: Row): void {
    if (channel) deps.onChannel(channel, row.id === "favoriler");
    else if (row.id === "devam") resume(entry as Continued);
    else if (entry?.title) deps.onTitle(entry.title);
  }

  function openHero(): void {
    if (latest?.channel) deps.onChannel(latest.channel, false);
    else if (latest?.entry) resume(latest.entry);
    else if (newest?.title) deps.onTitle(newest.title);
    else if (isAllHidden(deps.view())) deps.onGroups();
    else deps.onBrowse();
  }

  return {
    el,
    update,
    tell,
    press: (action) => {
      if (action === "back") return false;
      const listed = !el.classList.contains("bos");
      if (action === "blue" && listed) {
        deps.onSearch();
      } else if (focus === "menu") {
        if (action === "down" && listed) focus = "hero";
        else top.press(action);
      } else if (focus === "hero") {
        if (action === "up") focus = "menu";
        if (action === "down" && rows.length > 0) focus = 0;
        if (action === "ok") openHero();
      } else {
        const row = rowAt(focus);
        if (action === "left" || action === "right") row?.move(action === "right" ? 1 : -1);
        const at = focus;
        if (action === "up") focus = at === 0 ? "hero" : at - 1;
        if (action === "down") focus = Math.min(rows.length - 1, at + 1);
        if (action === "ok" && row?.item) openItem(row.item, rows[at]!);
        if (action === "yellow" && row?.item) deps.onFavorite(row.item.channel ?? row.item.entry!);
      }
      if (el.hidden) return true;
      draw();
      if (["up", "down", "left", "right"].includes(action)) settle();
      return true;
    },
    shown: () => {
      deps.onShown();
      top.tick();
      ticking = [setInterval(top.tick, 5_000), setInterval(tell, 60_000)];
      if (focus === "menu") focus = "hero";
      // Ekran kapalıyken program değişmiş olabilir.
      if (heroKey !== "") tell();
      update();
      if (heroPicture) void image.show(heroPicture);
    },
    hidden: () => {
      ticking.forEach(clearInterval);
      keep();
      image.clear();
      cards.stop();
      logos.stop();
    },
  };
}
