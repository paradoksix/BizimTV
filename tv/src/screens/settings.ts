import { LongList } from "../long-list.ts";
import { make, type Screen } from "../navigation.ts";
import type { Light } from "../pictures.ts";
import type { TvSettings } from "../types.ts";
import { menu, tabItems, type Tabs } from "./menu.ts";
import { type Choice, choiceRow, cycle, optionList } from "./options.ts";
import { lookChoices, SAMPLE_TEXT, subtitleBox } from "./subtitle-look.ts";

interface Deps {
  tabs: Tabs;
  light: Light;
  settings(): TvSettings;
  onChange(change: Partial<TvSettings>): void;
}

/** Sıradaki bölüm, bölümün bitmesine bu kadar saniye kala sayılmaya başlar. */
const DEFAULT_LEAD = 10;
const LEADS = [5, 10, 15, 20, 30, 45, 60, 90, 120].map((seconds) => [seconds, `${seconds} saniye`] as const);
/** Bilinmeyen kayıt ilk değere döner. */
const leadOf = ({ lead = DEFAULT_LEAD }: TvSettings): number => (LEADS.some(([seconds]) => seconds === lead) ? lead : DEFAULT_LEAD);
const ON_OFF = [[true, "Açık"], [false, "Kapalı"]] as const;

type Row = Choice & { note: string };

/** Ayarlar. Sağ, Sol ve OK değeri değiştirir; değişiklik hemen geçerlidir. */
export function settingsScreen({ tabs, light, settings, onChange }: Deps): Screen {
  let inMenu = false;
  let ticking: ReturnType<typeof setInterval> | undefined;

  const top = menu(tabItems("settings", tabs, () => (inMenu = false)));
  const host = make("ayarlar");
  const note = make("ayar-notu");
  const main = make("", "", top.el, host, note);
  /** Altyazının görünümü, filmdeki gibi bütün ekranda denenir. */
  const looks = optionList();
  const sample = subtitleBox();
  const scene = make("ayar-sahnesi", "", sample.el, looks.el);
  const el = make("ekran ayar-ekrani", "", main, scene);
  const list = new LongList<Row>(host, { rowHeight: 98, rows: 8, draw: (row) => choiceRow("ayar", row) });

  function rows(): Row[] {
    const now = settings();
    const auto = now.auto ?? true;
    return [
      { label: "Sonraki bölümü kendiliğinden aç", note: "Dizide bölüm bitince sıradaki açılır. Kapalıyken bölüm listesine dönülür.", ...cycle(ON_OFF, auto, (value) => onChange({ auto: value })) },
      ...(auto ? [{ label: "Geri sayım", note: "Bölümün bitmesine bu kadar kala sağ altta sıradaki bölüm görünür ve sayım başlar.", ...cycle(LEADS, leadOf(now), (lead) => onChange({ lead })) }] : []),
      {
        label: "Altyazı görünümü",
        note: "Boyut, yazı tipi, renk, kenar, zemin ve ekrandaki yeri. Film oynarken altyazı listesinden de değişir.",
        more: () => lookChoices(settings().look, (look) => onChange({ look })),
      },
    ];
  }

  function draw(): void {
    main.hidden = looks.isOpen;
    scene.hidden = !looks.isOpen;
    sample.look(settings().look);
    sample.show(SAMPLE_TEXT);
    list.set(rows(), list.index);
    list.activate(!inMenu);
    top.activate(inMenu);
    note.textContent = list.item?.note ?? "";
  }

  return {
    el,
    press: (action) => {
      if (looks.isOpen) {
        looks.press(action);
      } else if (action === "back") {
        return false;
      } else if (inMenu) {
        if (action === "down") inMenu = false;
        else top.press(action);
      } else if (action === "up" || action === "down") {
        if (!list.move(action === "down" ? 1 : -1) && action === "up") inMenu = true;
      } else if (action === "ok" && list.item?.more) {
        looks.open(list.item.more, true);
      } else if (action === "left" || action === "right" || action === "ok") {
        list.item?.change?.(action === "left" ? -1 : 1);
      }
      if (!el.hidden) draw();
      return true;
    },
    shown: () => {
      light.off();
      top.tick();
      ticking = setInterval(top.tick, 5_000);
      inMenu = false;
      draw();
    },
    hidden: () => {
      clearInterval(ticking);
      looks.close();
    },
  };
}

export const leadMs = (settings: TvSettings): number => leadOf(settings) * 1_000;
