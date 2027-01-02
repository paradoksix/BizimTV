import { LongList } from "../long-list.ts";
import { make } from "../navigation.ts";
import type { SubtitleColor, SubtitleFont, SubtitleLook } from "../types.ts";
import type { Panel } from "./options.ts";
import { FONTS, lookStyle, moved, PALETTE, type Place, placeOf, placeText } from "./subtitle-look.ts";

const FONT_ROWS = 7;
const FONT_HEIGHT = 78;

/** Yazı tipleri, her biri kendi biçimiyle. Gezdikçe altyazı değişir. */
export function fontPanel(start: SubtitleFont, onFont: (font: SubtitleFont) => void): Panel {
  const fonts = Object.keys(FONTS) as SubtitleFont[];
  const host = make("secenek-listesi");
  host.style.height = `${FONT_ROWS * FONT_HEIGHT - 6}px`;
  const list = new LongList<SubtitleFont>(host, {
    rowHeight: FONT_HEIGHT,
    rows: FONT_ROWS,
    draw: (font) => {
      const { name, note, family, weights } = FONTS[font];
      const label = make("ad", name);
      label.style.fontFamily = family;
      [label.style.fontWeight, label.style.webkitTextStroke] = [weights.normal[0], `${weights.normal[1]} currentColor`];
      return make(font === start ? "secenek isaretli" : "secenek", "", label, ...(note ? [make("secenek-notu", note)] : []));
    },
  });
  list.set(fonts, fonts.indexOf(start));
  list.activate(true);
  return {
    el: host,
    press: (action) => {
      if (action === "up" || action === "down") {
        if (list.move(action === "down" ? 1 : -1)) onFont(list.item!);
      }
      if (action === "back") onFont(start);
      return action === "ok" || action === "back";
    },
  };
}

/** Renk tablosu; seçili rengin adı üstünde yazar. */
export function colorPanel(title: string, start: SubtitleColor, onColor: (color: SubtitleColor) => void): Panel {
  let y = Math.max(0, PALETTE.findIndex((row) => row.some(({ key }) => key === start)));
  let x = Math.max(0, PALETTE[y]!.findIndex(({ key }) => key === start));
  const name = make("renk-adi");
  const cells = PALETTE.map((row) => row.map(({ name: label, hex }) => {
    const cell = make("renk");
    cell.style.backgroundColor = hex;
    cell.setAttribute("aria-label", label);
    return cell;
  }));
  const el = make("renk-paneli", "", make("panel-basligi", "", make("", title), name), make("renkler", "", ...cells.flat()));
  const draw = () => {
    cells.forEach((row, i) => row.forEach((cell, j) => cell.classList.toggle("odak", i === y && j === x)));
    name.textContent = PALETTE[y]![x]!.name;
  };
  draw();
  return {
    el,
    press: (action) => {
      if (action === "back") onColor(start);
      if (action === "ok" || action === "back") return true;
      const [nextX, nextY] = [x + (action === "right" ? 1 : action === "left" ? -1 : 0), y + (action === "down" ? 1 : action === "up" ? -1 : 0)];
      const next = PALETTE[nextY]?.[nextX];
      if (next && (nextX !== x || nextY !== y)) {
        [x, y] = [nextX, nextY];
        draw();
        onColor(next.key);
      }
      return false;
    },
  };
}

const ARROWS = ["up", "down", "left", "right"] as const;
const PRESSED_MS = 220;

/** Konum: dört yöne kaydırır; yönü, yüzdesi ve küçük ekrandaki yeri hemen görünür. Yazı nerede değilse pencere oradadır. */
export function placePanel(start: SubtitleLook, onPlace: (place: Place) => void): Panel {
  const before = placeOf(start);
  let now = before;
  let pressed: ReturnType<typeof setTimeout> | undefined;
  const arrows = { up: make("yon yukari"), down: make("yon asagi"), left: make("yon sol"), right: make("yon sag") };
  const screen = make("konum-ekrani", "", make("konum-yazisi"));
  const [sideText, heightText] = [make("konum-degeri"), make("konum-degeri")];
  const rows = [make("konum-satiri", "", make("", "Yatay"), sideText), make("konum-satiri", "", make("", "Dikey"), heightText)];
  const el = make("konum-paneli odak", "", make("konum-haritasi", "", ...Object.values(arrows), screen), make("konum-bilgisi", "", ...rows, make("konum-notu", "Yön tuşlarıyla taşıyın, basılı tutunca hızlanır. OK bitirir, Geri eski yerine döndürür.")));

  function draw(): void {
    const text = placeText(now);
    sideText.textContent = text.side;
    heightText.textContent = text.height;
    el.setAttribute("aria-label", `Konum: ${text.side}, ${text.height}`);
    el.classList.toggle("altta", now.height > 50);
    for (const [name, value] of Object.entries(lookStyle(now).place)) screen.style.setProperty(name, value);
    for (const arrow of ARROWS) {
      const next = moved(now, arrow, false);
      arrows[arrow].classList.toggle("uc", next.side === now.side && next.height === now.height);
    }
  }
  draw();

  return {
    el,
    press: (action, held) => {
      if (action === "back") onPlace(before);
      if (action === "ok" || action === "back") {
        clearTimeout(pressed);
        return true;
      }
      const arrow = ARROWS.find((one) => one === action);
      if (!arrow) return false;
      now = moved(now, arrow, held);
      for (const one of ARROWS) arrows[one].classList.toggle("basili", one === arrow);
      rows[0]!.classList.toggle("degisen", arrow === "left" || arrow === "right");
      rows[1]!.classList.toggle("degisen", arrow === "up" || arrow === "down");
      clearTimeout(pressed);
      pressed = setTimeout(() => arrows[arrow].classList.remove("basili"), PRESSED_MS);
      onPlace(now);
      draw();
      return false;
    },
  };
}
