import { type Action, make } from "../navigation.ts";

/** Az önce yapılanı geri alma şeridi. Açıkken odak ondadır. */
export interface UndoBar {
  readonly el: HTMLElement;
  readonly isOpen: boolean;
  offer(text: string, undo: () => void): void;
  /** OK'u kullanır ve `true` döner; öteki tuşlarda kapanır, tuşu ekrana bırakır. */
  press(action: Action): boolean;
  close(): void;
}

const OFFER_MS = 8_000;

/** `onTimeout`: süresi doldu; odak ekrana döner. */
export function undoBar(onTimeout: () => void): UndoBar {
  const text = make("geri-al-metni");
  const el = make("geri-al", "", text, make("dugme odak", "Geri al"));
  let run: (() => void) | undefined;
  let closing: ReturnType<typeof setTimeout> | undefined;
  el.hidden = true;

  function close(): void {
    clearTimeout(closing);
    run = undefined;
    el.hidden = true;
  }

  return {
    el,
    close,
    get isOpen() {
      return run !== undefined;
    },
    offer: (what, undo) => {
      close();
      text.textContent = what;
      run = undo;
      el.hidden = false;
      closing = setTimeout(() => {
        close();
        onTimeout();
      }, OFFER_MS);
    },
    press: (action) => {
      const undo = run;
      close();
      if (action !== "ok" || !undo) return false;
      undo();
      return true;
    },
  };
}
