import { type Keyed, keyed, ranked } from "../../../src/core/search.ts";
import type { Channel, Kind, Title } from "../../../src/core/types.ts";
import { LongList } from "../long-list.ts";
import { type Action, CANCEL_KEYS, DONE_KEYS, make, type Screen } from "../navigation.ts";
import type { Light, Pictures } from "../pictures.ts";
import { PosterRow } from "../poster-row.ts";
import type { ListedTitle } from "../viewer.ts";
import { blankLogo, logoRows } from "./logo.ts";
import { menu, tabItems, type Tabs } from "./menu.ts";
import { posters } from "./poster.ts";

/** Aranabilen kanal ve kategorisinin adı. */
export interface Result {
  channel: Channel;
  category: string;
}

interface Deps {
  /** Görünen bütün kanallar. */
  channels(): Result[];
  /** Görünen raflardaki filmler ya da diziler. */
  titles(kind: Kind): ListedTitle[];
  pictures: Pictures;
  posters: Pictures;
  light: Light;
  /** Arkada yayın sürüyorsa ışık çizilmez. */
  playing(): boolean;
  placeOf(entry: ListedTitle): { ms: number; total: number } | undefined;
  isWatched(entry: ListedTitle): boolean;
  onOpen(channel: Channel): void;
  onTitle(title: Title): void;
  onFavorite(entry: ListedTitle): void;
  tabs: Tabs;
}

export interface SearchScreen extends Screen {
  /** Bundan sonraki gösterilişte yazı alanı açılır. Oynatıcıdan dönüşte odak sonuçlarda kalır. */
  ask(): void;
  /** Yazılanı ve sonuçları siler; bulunanlar artık gösterilmeyebilir. */
  forget(): void;
}

/** Sonuçların bir bölümü. */
interface Section {
  el: HTMLElement;
  height: number;
  activate(on: boolean): void;
  /** Tuşu kullandıysa `true`; kullanmazsa odak komşu bölüme geçer. */
  press(action: Action): boolean;
  channel(): Channel | undefined;
  entry(): ListedTitle | undefined;
}

const MAX_RESULTS = 200;
const MAX_TITLES = 100;
/** Altında film varken kanal listesi kısalır, afişler de görünür. */
const ROWS = { alone: 6, shared: 4 };
const ROW_HEIGHT = 98;
const HEADING = 60;
const POSTERS_HEIGHT = 440;
/** Yazarken her harfte aranmaz. */
const TYPING_MS = 200;
const LOGO = { width: 108, height: 62 };
const KINDS = [["movie", "Filmler"], ["series", "Diziler"]] as const;

/** Kanal, film ve dizi arama. Gizli kategorilerde aranmaz. */
export function searchScreen(deps: Deps): SearchScreen {
  const { light, playing, onOpen, tabs } = deps;
  let column: "menu" | "field" | "results" = "field";
  /** Yalın adlar ilk aramada çıkarılır; 20.000 kanalda zaman alır. */
  let all: { channels: Keyed<Result>[]; movie: Keyed<ListedTitle>[]; series: Keyed<ListedTitle>[] } | undefined;
  let sections: Section[] = [];
  let at = 0;
  let wanted = false;
  let typing: ReturnType<typeof setTimeout> | undefined;
  let ticking: ReturnType<typeof setInterval> | undefined;

  const input = document.createElement("input");
  input.type = "text";
  input.autocomplete = "off";
  input.spellcheck = false;
  const label = make("etiket");
  const field = make("arama", "", label);
  field.append(input);
  const top = menu(tabItems("search", tabs, () => type()));
  const strip = make("serit");
  const host = make("sonuclar", "", strip);
  const none = make("liste-bos", "Bulunamadı. Gizli kategorilerde aranmadı.");
  const el = make("ekran ara", "", make("perde tam"), top.el, field, host, none);
  el.hidden = true;

  const lit = () => (playing() || el.hidden ? undefined : sections[column === "results" ? at : 0]);
  const logos = logoRows({ pictures: deps.pictures, light, ...LOGO, lit: () => lit()?.channel() });
  const cards = posters({ pictures: deps.posters, light, placeOf: deps.placeOf, isWatched: deps.isWatched, lit: () => lit()?.entry() });
  const settle = () => {
    logos.settle();
    cards.settle();
  };

  function channelSection(found: Result[], rows: number): Section {
    const list = make("sonuc-kanallari");
    const shown = Math.min(rows, found.length);
    list.style.height = `${shown * ROW_HEIGHT - 6}px`;
    const longest = found.reduce((most, { channel }) => Math.max(most, channel.no ?? 0), 0);
    list.style.setProperty("--basamak", String(Math.max(2, String(longest).length)));
    const results = new LongList<Result>(list, {
      rowHeight: ROW_HEIGHT,
      rows: shown,
      draw: ({ channel, category }) => {
        const box = make("logo");
        blankLogo(box, channel);
        const row = make("kanal", "", make("no", String(channel.no ?? "")), box, make("ad", channel.name), make("kategori-adi", category));
        logos.add(box, channel);
        return row;
      },
    });
    results.set(found, 0);
    return {
      el: make("raf", "", make("raf-adi", "Kanallar"), list),
      height: HEADING + shown * ROW_HEIGHT + 24,
      activate: (on) => results.activate(on),
      press: (action) => {
        const step = { up: -1, down: 1, next: -shown, previous: shown }[action as string];
        if (step) return results.move(step) || action === "next" || action === "previous";
        if (action === "ok") onOpen(results.item!.channel);
        return action !== "right";
      },
      channel: () => results.item?.channel,
      entry: () => undefined,
    };
  }

  function titleSection(name: string, found: ListedTitle[]): Section {
    const line = make("raf-seridi");
    const row = new PosterRow<ListedTitle>(line, { draw: cards.draw });
    row.set(found, 0);
    return {
      el: make("raf", "", make("raf-adi", name), line),
      height: POSTERS_HEIGHT,
      activate: (on) => row.activate(on),
      press: (action) => {
        if (action === "left" || action === "right") row.move(action === "right" ? 1 : -1);
        if (action === "ok" && row.item?.title) deps.onTitle(row.item.title);
        if (action === "yellow" && row.item) deps.onFavorite(row.item);
        return action !== "up" && action !== "down";
      },
      channel: () => undefined,
      entry: () => row.item,
    };
  }

  function find(): void {
    clearTimeout(typing);
    all ??= {
      channels: keyed(deps.channels(), ({ channel }) => channel.name),
      movie: keyed(deps.titles("movie"), ({ name }) => name),
      series: keyed(deps.titles("series"), ({ name }) => name),
    };
    const channels = ranked(all.channels, input.value, MAX_RESULTS);
    const titles = KINDS.map(([kind, name]) => ({ name, found: ranked(all![kind], input.value, MAX_TITLES) })).filter(({ found }) => found.length > 0);
    strip.replaceChildren();
    sections = [
      ...(channels.length > 0 ? [channelSection(channels, titles.length > 0 ? ROWS.shared : ROWS.alone)] : []),
      ...titles.map(({ name, found }) => titleSection(name, found)),
    ];
    at = 0;
    strip.append(...sections.map((section) => section.el));
    settle();
    draw();
  }

  function draw(): void {
    if (column === "results" && sections.length === 0) column = "field";
    none.hidden = sections.length > 0 || input.value.trim() === "" || typing !== undefined;
    top.activate(column === "menu");
    field.classList.toggle("odak", column === "field");
    let y = 0;
    let start = 0;
    sections.forEach((section, i) => {
      if (i === at) start = y;
      section.el.style.transform = `translateY(${y}px)`;
      section.activate(column === "results" && i === at);
      y += section.height;
    });
    strip.style.transform = `translateY(${-start}px)`;
  }

  function type(): void {
    column = "field";
    at = 0;
    draw();
    input.focus();
  }

  input.addEventListener("input", () => {
    clearTimeout(typing);
    typing = setTimeout(() => {
      typing = undefined;
      find();
    }, TYPING_MS);
  });
  input.addEventListener("keydown", (event) => {
    // TV klavyesinin kendi yön tuşları da gelebilir; yazarken odak alandan ayrılmaz.
    if (event.keyCode >= 37 && event.keyCode <= 40) return event.stopPropagation();
    const done = DONE_KEYS.includes(event.keyCode);
    if (!done && !CANCEL_KEYS.includes(event.keyCode)) return;
    event.preventDefault();
    event.stopPropagation();
    input.blur();
    if (!done) return;
    clearTimeout(typing);
    typing = undefined;
    column = "results";
    find();
  });

  function press(action: Action): boolean {
    if (action === "back") return false;
    if (column === "menu") {
      if (action === "down") column = "field";
      else top.press(action);
    } else if (column === "field") {
      if (action === "up") column = "menu";
      if (action === "down") column = "results";
      if (action === "ok") type();
    } else {
      const used = sections[at]!.press(action);
      if (el.hidden) return true;
      // Uzun kanal listesinin sonuna inmeden de Sağ ile filmlere geçilir.
      if (!used && (action === "down" || action === "right")) at = Math.min(sections.length - 1, at + 1);
      if (!used && action === "up") {
        if (at === 0) column = "field";
        else at--;
      }
      settle();
    }
    draw();
    return true;
  }

  return {
    el,
    press,
    ask: () => {
      wanted = true;
      all = undefined;
    },
    forget: () => {
      clearTimeout(typing);
      typing = undefined;
      input.value = "";
      all = undefined;
      sections = [];
      strip.replaceChildren();
      column = "field";
      at = 0;
      draw();
    },
    shown: () => {
      top.tick();
      ticking = setInterval(top.tick, 5_000);
      label.textContent = tabs.offered("movie") || tabs.offered("series") ? "Kanal, film, dizi ara" : "Kanal ara";
      input.setAttribute("aria-label", label.textContent);
      if (wanted) {
        // Liste bu arada yenilenmiş olabilir; son yazılan durur.
        if (input.value.trim() !== "") find();
        type();
      } else {
        draw();
        settle();
      }
      wanted = false;
    },
    hidden: () => {
      clearInterval(ticking);
      logos.stop();
      cards.stop();
      input.blur();
    },
  };
}
