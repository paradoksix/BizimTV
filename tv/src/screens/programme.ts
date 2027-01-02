import type { Programme } from "../../../src/core/types.ts";
import { nowAndNext } from "../guide.ts";
import { make } from "../navigation.ts";

const clock = new Intl.DateTimeFormat("tr-TR", { hour: "2-digit", minute: "2-digit" });

export const hoursOf = ({ start, end }: Programme): string => `${clock.format(start)}–${clock.format(end)}`;

/** Süren programın ne kadarının geçtiği. */
export function progressBar(): { el: HTMLElement; show(programme: Programme | undefined): void } {
  const filled = make("ilerleme-dolu");
  const el = make("ilerleme", "", filled);
  el.hidden = true;
  return {
    el,
    show: (programme) => {
      el.hidden = !programme;
      if (!programme) return;
      const part = (Date.now() - programme.start) / (programme.end - programme.start);
      filled.style.transform = `scaleX(${Math.max(0, Math.min(1, part)).toFixed(3)})`;
    },
  };
}

/** Listede odaktaki kanalın programı. Bilgi yoksa alan boş kalır. */
export function programmeCard(): { el: HTMLElement; show(list: Programme[]): void } {
  const title = make("program-adi");
  const hours = make("program-saati");
  const bar = progressBar();
  const after = make("program-sonra");
  const el = make("program", "", title, hours, bar.el, after);
  return {
    el,
    show: (list) => {
      const { current, next } = nowAndNext(list, Date.now());
      title.textContent = current?.title ?? "";
      hours.textContent = current ? hoursOf(current) : "";
      bar.show(current);
      after.textContent = next ? `Sonra ${clock.format(next.start)} ${next.title}` : "";
    },
  };
}
