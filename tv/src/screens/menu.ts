import { type Action, make } from "../navigation.ts";

export interface MenuItem {
  label: string;
  /** Açık olan ekran. */
  current?: boolean;
  /** Durum yazısının yanındaki düğme. */
  action?: boolean;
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
  /** Odaktaki düğme kalktı ve yerine geçecek düğme yok. */
  readonly stranded: boolean;
  /** Saati yeniler. */
  tick(): void;
}

const clock = new Intl.DateTimeFormat("tr-TR", { hour: "2-digit", minute: "2-digit" });

/** Ekranların ortak üst satırı: menü, durum ve saat. */
export function menu(items: MenuItem[]): Menu {
  const buttons = items.map(({ label, action }) => make(action ? "dugme" : "sekme", label));
  const part = (wanted: boolean) => buttons.filter((_, i) => Boolean(items[i]!.action) === wanted);
  const time = make("saat");
  const status = make("durum-metni");
  const el = make("menu", "", make("sekmeler", "", ...part(false)), make("durum", "", status, make("dugmeler", "", ...part(true))), time);
  let on = false;
  /** Seçilen düğme. Gizlenirse odağı ötekine bırakır, görününce geri alır. */
  let chosen = 0;

  const offered = (i: number) => items[i]!.shown?.() ?? true;
  const firstAction = () => items.findIndex(({ action }, i) => action && offered(i));
  const home = () => {
    const first = firstAction();
    return first >= 0 ? first : items.findIndex(({ current }) => current);
  };
  const index = () => (offered(chosen) ? chosen : home());

  function draw(): void {
    buttons.forEach((button, i) => {
      button.hidden = !offered(i);
      button.classList.toggle("odak", on && i === index());
      button.classList.toggle("secili", Boolean(items[i]!.current));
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
    get stranded() {
      return !offered(chosen) && firstAction() < 0;
    },
    tick: () => (time.textContent = clock.format()),
  };
}
