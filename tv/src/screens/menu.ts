import { type Action, make } from "../navigation.ts";
import type { ProfileMark } from "../types.ts";
import { avatar } from "./people.ts";

export interface MenuItem {
  label: string;
  /** Açık olan ekran. */
  current?: boolean;
  /** Durum yazısının yanındaki düğme. */
  action?: boolean;
  /** Saatin yanındaki profil düğmesi. */
  profile?(): ProfileMark;
  /** Şu an sunuluyor mu; verilmezse hep sunulur. */
  shown?(): boolean;
  run(): void;
}

export interface Menu {
  readonly el: HTMLElement;
  /** Durum yazısı; düğmeler yanında durur. */
  readonly status: HTMLElement;
  /** Yalnızca sol, sağ ve OK'u kullanır. */
  press(action: Action): boolean;
  /** Odak menüde mi. Yeni gelen odak önce durum düğmesine, yoksa açık ekranın adına düşer. */
  activate(on: boolean): void;
  /** Saati yeniler. */
  tick(): void;
}

export type Tab = "home" | "live" | "movie" | "series" | "search" | "settings";

/** Sekmeler arası geçiş. */
export interface Tabs {
  /** Listesi olmayan tür menüde çıkmaz. */
  offered(tab: Tab): boolean;
  go(tab: Tab): void;
  /** Açık profil. */
  profile(): ProfileMark;
  /** "Kim izliyor?" */
  people(): void;
}

const TABS: [Tab, string][] = [["home", "Ana sayfa"], ["live", "Canlı TV"], ["movie", "Filmler"], ["series", "Diziler"], ["search", "Ara"], ["settings", "Ayarlar"]];

/** Üst menünün sekmeleri ve profil düğmesi. Açık sekmede OK ekranın içine döner. */
export const tabItems = (current: Tab, tabs: Tabs, enter: () => void): MenuItem[] => [
  ...TABS.map(([tab, label]) => ({
    label,
    current: tab === current,
    shown: () => tab === current || tabs.offered(tab),
    run: tab === current ? enter : () => tabs.go(tab),
  })),
  { label: "", profile: tabs.profile, run: tabs.people },
];

/** TV'nin gönderebildiği renkli tuşun ne yaptığı. */
export interface Hint {
  color: "sari" | "mavi";
  label: string;
}

export const hintBar = (hints: Hint[]): HTMLElement => make("ipuclari", "", ...hints.map(({ color, label }) => make("ipucu", "", make(`tus ${color}`), make("", label))));

const clock = new Intl.DateTimeFormat("tr-TR", { hour: "2-digit", minute: "2-digit" });

/** Ekranların ortak üst satırı: menü, durum ve saat. */
export function menu(all: MenuItem[]): Menu {
  // Profil en sağdadır; odak durum düğmelerinden sonra ona geçer.
  const items = [...all.filter(({ profile }) => !profile), ...all.filter(({ profile }) => profile)];
  const buttons = items.map(({ label, action, profile }) => make(profile ? "profil" : action ? "dugme" : "sekme", label));
  const part = (wanted: boolean) => buttons.filter((_, i) => !items[i]!.profile && Boolean(items[i]!.action) === wanted);
  const time = make("saat");
  const status = make("durum-metni");
  const el = make("menu", "", make("sekmeler", "", ...part(false)), make("durum", "", status, make("dugmeler", "", ...part(true))), time, ...buttons.filter((_, i) => items[i]!.profile));
  let on = false;
  /** Seçilen düğme. Gizlenirse odağı ötekine bırakır, görününce geri alır. */
  let chosen = 0;

  const offered = (i: number) => items[i]!.shown?.() ?? true;
  const home = () => {
    const first = items.findIndex(({ action }, i) => action && offered(i));
    return first >= 0 ? first : items.findIndex(({ current }) => current);
  };
  const index = () => (offered(chosen) ? chosen : home());

  function draw(): void {
    buttons.forEach((button, i) => {
      button.hidden = !offered(i);
      button.classList.toggle("odak", on && i === index());
      button.classList.toggle("secili", Boolean(items[i]!.current));
      const mark = items[i]!.profile?.();
      if (!mark) return;
      button.setAttribute("aria-label", `Profil: ${mark.name}`);
      button.replaceChildren(avatar(mark));
    });
  }

  return {
    el,
    status,
    press: (action) => {
      if (action === "left" || action === "right") {
        const shown = items.map((_, i) => i).filter(offered);
        chosen = shown[Math.max(0, Math.min(shown.indexOf(index()) + (action === "right" ? 1 : -1), shown.length - 1))]!;
        draw();
        return true;
      }
      if (action === "ok") items[index()]!.run();
      return action === "ok";
    },
    activate: (next) => {
      if (next && !on) chosen = home();
      on = next;
      draw();
    },
    tick: () => (time.textContent = clock.format()),
  };
}
