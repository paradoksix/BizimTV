import { CANCEL_KEYS, DONE_KEYS, make } from "../navigation.ts";

/** TV klavyesiyle doldurulan satır. Klavyenin Bitti'si alandan çıkar ve `onDone`'ı çağırır. */
export function textField(label: string, type: string, onDone: () => void): { el: HTMLElement; input: HTMLInputElement } {
  const input = document.createElement("input");
  input.type = type;
  input.autocomplete = "off";
  input.spellcheck = false;
  input.setAttribute("autocapitalize", "off");
  input.setAttribute("aria-label", label);
  input.addEventListener("keydown", (event) => {
    const done = DONE_KEYS.includes(event.keyCode);
    if (!done && !CANCEL_KEYS.includes(event.keyCode)) return;
    event.preventDefault();
    event.stopPropagation();
    input.blur();
    if (done) onDone();
  });
  const el = make("satir alan", "", make("etiket", label));
  el.append(input);
  return { el, input };
}
