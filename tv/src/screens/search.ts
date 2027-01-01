import { type Keyed, keyed, ranked } from "../../../src/core/search.ts";
import type { Channel } from "../../../src/core/types.ts";
import { LongList } from "../long-list.ts";
import { type Action, CANCEL_KEYS, DONE_KEYS, make, type Screen } from "../navigation.ts";
import type { Light, Pictures } from "../pictures.ts";
import { blankLogo, logoRows } from "./logo.ts";
import { menu } from "./menu.ts";

/** Aranabilen kanal ve kategorisinin adı. */
export interface Result {
  channel: Channel;
  category: string;
}

interface Deps {
  /** Görünen bütün kanallar. */
  channels(): Result[];
  pictures: Pictures;
  light: Light;
  /** Arkada yayın sürüyorsa ışık çizilmez. */
  playing(): boolean;
  onOpen(channel: Channel): void;
  /** Menüden kanal listesi istendi. */
  onLive(): void;
}

export interface SearchScreen extends Screen {
  /** Bundan sonraki gösterilişte yazı alanı açılır. Oynatıcıdan dönüşte odak sonuçlarda kalır. */
  ask(): void;
}

const MAX_RESULTS = 200;
const ROWS = 6;
/** Yazarken her harfte aranmaz. */
const TYPING_MS = 200;
const LOGO = { width: 108, height: 62 };

/** Kanal arama. Gizli kategorilerde aranmaz. */
export function searchScreen({ channels, pictures, light, playing, onOpen, onLive }: Deps): SearchScreen {
  let column: "menu" | "field" | "results" = "field";
  /** Yalın adlar ilk aramada çıkarılır; 20.000 kanalda zaman alır. */
  let all: Keyed<Result>[] | undefined;
  let found: Result[] = [];
  let wanted = false;
  let typing: ReturnType<typeof setTimeout> | undefined;
  let ticking: ReturnType<typeof setInterval> | undefined;

  const input = document.createElement("input");
  input.type = "text";
  input.autocomplete = "off";
  input.spellcheck = false;
  input.setAttribute("aria-label", "Kanal ara");
  const field = make("arama", "", make("etiket", "Kanal ara"));
  field.append(input);
  const top = menu([
    { label: "Canlı TV", run: onLive },
    { label: "Ara", current: true, run: () => type() },
  ]);
  const host = make("kanallar sonuclar");
  const none = make("liste-bos", "Bulunamadı. Gizli kategorilerde aranmadı.");
  const el = make("ekran ara", "", make("perde"), top.el, field, host, none);

  const results = new LongList<Result>(host, {
    rowHeight: 98,
    rows: ROWS,
    draw: ({ channel, category }) => {
      const box = make("logo");
      blankLogo(box, channel);
      const row = make("kanal", "", make("no", String(channel.no ?? "")), box, make("ad", channel.name), make("kategori-adi", category));
      logos.add(row, box, channel);
      return row;
    },
  });
  const logos = logoRows({ pictures, light, ...LOGO, lit: () => (playing() || el.hidden ? undefined : results.item?.channel) });

  function find(): void {
    clearTimeout(typing);
    all ??= keyed(channels(), ({ channel }) => channel.name);
    found = ranked(all, input.value, MAX_RESULTS);
    const longest = found.reduce((most, { channel }) => Math.max(most, channel.no ?? 0), 0);
    host.style.setProperty("--basamak", String(Math.max(2, String(longest).length)));
    results.set(found, 0);
    logos.settle();
    draw();
  }

  function draw(): void {
    if (column === "results" && found.length === 0) column = "field";
    none.hidden = found.length > 0 || input.value.trim() === "" || typing !== undefined;
    top.activate(column === "menu");
    field.classList.toggle("odak", column === "field");
    results.activate(column === "results");
  }

  function type(): void {
    column = "field";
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
    } else if (action === "up" || action === "down" || action === "next" || action === "previous") {
      const step = { up: -1, down: 1, next: -ROWS, previous: ROWS }[action];
      if (results.move(step)) logos.settle();
      else if (action === "up") column = "field";
    } else if (action === "ok" && results.item) {
      onOpen(results.item.channel);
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
    shown: () => {
      top.tick();
      ticking = setInterval(top.tick, 5_000);
      if (wanted) {
        // Liste bu arada yenilenmiş olabilir; son yazılan durur.
        if (input.value.trim() !== "") find();
        type();
      } else {
        draw();
        logos.settle();
      }
      wanted = false;
    },
    hidden: () => {
      clearInterval(ticking);
      logos.stop();
      input.blur();
    },
  };
}
