import { ERROR_TEXT, SourceError } from "../../../src/core/errors.ts";
import { parseSource } from "../../../src/core/source.ts";
import type { Source } from "../../../src/core/types.ts";
import { make, type Screen } from "../navigation.ts";

/** TV klavyesinin tuşları. */
const DONE = [65376, 13];
const CANCEL = [65385, 10009];

interface Row {
  el: HTMLElement;
  input?: HTMLInputElement;
  ok(): void;
}

/** Hesabı kumandayla yazma: telefon ya da sunucu yokken yedek yol. */
export function manualScreen({ onAccount }: { onAccount(source: Source): void }): Screen {
  let kind: Source["kind"] = "xtream";
  let index = 0;
  const message = make("form-iletisi");

  const field = (label: string, type: string): Row & { input: HTMLInputElement } => {
    const input = document.createElement("input");
    input.type = type;
    input.autocomplete = "off";
    input.spellcheck = false;
    input.setAttribute("autocapitalize", "off");
    input.setAttribute("aria-label", label);
    input.addEventListener("keydown", (event) => {
      const done = DONE.includes(event.keyCode);
      if (!done && !CANCEL.includes(event.keyCode)) return;
      event.preventDefault();
      event.stopPropagation();
      input.blur();
      if (done) move(1);
    });
    const el = make("satir alan", "", make("etiket", label));
    el.append(input);
    return { el, input, ok: () => input.focus() };
  };
  const choice = (label: string, ok: () => void): Row & { value: HTMLElement } => {
    const value = make("deger");
    return { el: make("satir", "", make("etiket", label), value), value, ok };
  };

  const type = choice("Hesap türü", () => {
    kind = kind === "xtream" ? "m3u" : "xtream";
    draw();
  });
  const server = field("Sunucu", "url");
  const user = field("Kullanıcı adı", "text");
  const secret = field("Şifre", "password");
  const list = field("Liste adresi", "url");
  const reveal = choice("Şifreyi göster", () => {
    secret.input.type = secret.input.type === "password" ? "text" : "password";
    draw();
  });
  const connect: Row = { el: make("dugme buyuk", "Bağlan"), ok: submit };

  const rows = (): Row[] => (kind === "xtream" ? [type, server, user, secret, reveal, connect] : [type, list, connect]);
  const body = make("form");
  const el = make("ekran kumandayla", "", make("baslik", "Kumandayla gir"), body, message);

  function draw(): void {
    type.value.textContent = kind === "xtream" ? "Xtream hesabı" : "M3U bağlantısı";
    reveal.value.textContent = secret.input.type === "password" ? "Kapalı" : "Açık";
    const now = rows();
    index = Math.min(index, now.length - 1);
    body.replaceChildren(...now.map((row) => row.el));
    now.forEach((row, i) => row.el.classList.toggle("odak", i === index));
  }

  function move(step: number): void {
    index = Math.max(0, Math.min(index + step, rows().length - 1));
    draw();
  }

  function submit(): void {
    const fields = kind === "xtream" ? [server, user, secret] : [list];
    const [first, username, password] = fields.map(({ input }) => input.value.trim());
    if (fields.some(({ input }) => input.value.trim() === "")) {
      message.textContent = "Bütün alanları doldurun";
      return;
    }
    try {
      onAccount(parseSource(kind === "xtream" ? { kind, server: first, username, password } : { kind, url: first }));
    } catch (error) {
      message.textContent = ERROR_TEXT[error instanceof SourceError ? error.code : "invalid_input"];
    }
  }

  draw();
  return {
    el,
    press: (action) => {
      if (action === "up" || action === "down") move(action === "down" ? 1 : -1);
      if (action === "ok") {
        message.textContent = "";
        rows()[index]!.ok();
      }
      return action !== "back";
    },
    // Yazılan şifre ekranda ve bellekte beklemesin.
    hidden: () => {
      for (const { input } of [server, user, secret, list]) input.value = "";
    },
  };
}
