import { COLORS, MAX_PROFILE_NAME } from "../merge.ts";
import { make, type Question, type Screen } from "../navigation.ts";
import type { Light } from "../pictures.ts";
import type { ProfileColor, ProfileMark } from "../types.ts";
import { textField } from "./field.ts";

const COLOR_NAMES: Record<ProfileColor, string> = {
  red: "Kırmızı", orange: "Turuncu", yellow: "Sarı", green: "Yeşil", cyan: "Turkuaz", blue: "Mavi", purple: "Mor", pink: "Pembe",
};

/** Profilin renkli dairesi ve adının ilk harfi. */
export function avatar({ name, color }: Pick<ProfileMark, "name" | "color">): HTMLElement {
  const [first = ""] = name;
  return make(`daire renk-${color}`, first.toLocaleUpperCase("tr"));
}

interface Deps {
  list(): ProfileMark[];
  active(): ProfileMark;
  /** Yeni profil eklenemez. */
  full(): boolean;
  light: Light;
  onPick(mark: ProfileMark): void;
  /** `mark` yoksa yeni profil. */
  onEdit(mark?: ProfileMark): void;
}

/** "Kim izliyor?" Seçili profilin altında "Düzenle" durur. */
export function peopleScreen({ list, active, full, light, onPick, onEdit }: Deps): Screen & { select(id: string): void; update(): void } {
  let index = 0;
  let editing = false;
  /** Düzenlenmeye gidilen profil; silindiyse odak "Düzenle"de kalmaz. */
  let edited: string | undefined;
  let returning = false;
  /** Ekranda görünen profiller; liste altından değişirse seçim kimliğiyle korunur. */
  let shown: string[] = [];
  const row = make("kisiler");
  const el = make("ekran kim", "", make("baslik", "Kim izliyor?"), row);

  function draw(): void {
    const marks = list();
    shown = marks.map(({ id }) => id);
    const tiles = [
      ...marks.map((mark) => ({ tile: make("kisi", "", avatar(mark), make("ad", mark.name)), label: mark.name })),
      ...(full() ? [] : [{ tile: make("kisi", "", make("daire ekle", "+"), make("ad", "Profil ekle")), label: "Profil ekle" }]),
    ];
    index = Math.max(0, Math.min(index, tiles.length - 1));
    if (index >= marks.length) editing = false;
    row.replaceChildren(...tiles.map(({ tile, label }, i) => {
      tile.setAttribute("aria-label", label);
      tile.classList.toggle("odak", i === index && !editing);
      if (i === index && i < marks.length) tile.append(make(`dugme${editing ? " odak" : ""}`, "Düzenle"));
      return tile;
    }));
  }

  return {
    el,
    update: () => {
      const at = list().findIndex(({ id }) => id === shown[index]);
      if (at >= 0) index = at;
      else editing = false;
      draw();
    },
    select: (id) => (index = list().findIndex((mark) => mark.id === id)),
    press: (action) => {
      if (action === "back") return false;
      const mark = list()[index];
      if (action === "down") editing = mark !== undefined;
      if (action === "up") editing = false;
      if (action === "left" || action === "right") {
        editing = false;
        index += action === "right" ? 1 : -1;
      }
      if (action === "ok") {
        if (mark && !editing) {
          onPick(mark);
        } else {
          edited = mark?.id;
          returning = true;
          onEdit(mark);
        }
      }
      if (!el.hidden) draw();
      return true;
    },
    shown: () => {
      light.off();
      if (!returning || list()[index]?.id !== edited) editing = false;
      // Düzenlemeden dönünce yerinde kalır; yeni açılınca açık profildedir.
      if (!returning || !list()[index]) index = list().findIndex(({ id }) => id === active().id);
      returning = false;
      draw();
    },
  };
}

interface EditDeps {
  /** Yoksa yeni profil. */
  mark?: ProfileMark;
  /** Son profil silinemez. */
  removable: boolean;
  /** Yeni profilin rengi, kullanılmayanlardan. */
  color: ProfileColor;
  onSave(name: string, color: ProfileColor): void;
  onRemove(): void;
  ask(question: Question): void;
}

/** Profilin adı ve rengi. */
export function personScreen({ mark, removable, color, onSave, onRemove, ask }: EditDeps): Screen {
  let index = 0;
  let chosen = mark?.color ?? color;
  const name = textField("Ad", "text", () => move(1));
  name.el.setAttribute("aria-label", "Ad");
  name.input.maxLength = MAX_PROFILE_NAME;
  name.input.value = mark?.name ?? "";
  const dots = COLORS.map((one) => make(`nokta renk-${one}`));
  const label = make("deger");
  const colors = make("satir", "", make("etiket", "Renk"), make("noktalar", "", ...dots), label);
  const save = make("dugme buyuk", "Kaydet");
  const remove = make("dugme buyuk", "Profili sil");
  const rows = [name.el, colors, save, ...(mark && removable ? [remove] : [])];
  const preview = make("kisi buyuk-kisi");
  const el = make("ekran kisi-ekrani", "", make("baslik", mark ? "Profili düzenle" : "Yeni profil"), make("form", "", ...rows), preview);

  function draw(): void {
    rows.forEach((row, i) => row.classList.toggle("odak", i === index));
    dots.forEach((dot, i) => dot.classList.toggle("secili", COLORS[i] === chosen));
    label.textContent = COLOR_NAMES[chosen];
    preview.replaceChildren(avatar({ name: name.input.value.trim() || "P", color: chosen }));
  }
  function move(step: number): void {
    // Alan açık kalırsa OK'u "Bitti" sayardı.
    name.input.blur();
    index = Math.max(0, Math.min(index + step, rows.length - 1));
    draw();
  }
  name.input.addEventListener("input", draw);
  draw();

  return {
    el,
    press: (action) => {
      if (action === "back") return false;
      const row = rows[index];
      if (action === "up" || action === "down") move(action === "down" ? 1 : -1);
      if (row === colors && (action === "left" || action === "right")) {
        chosen = COLORS[(COLORS.indexOf(chosen) + (action === "right" ? 1 : COLORS.length - 1)) % COLORS.length]!;
        draw();
      }
      if (action === "ok") {
        if (row === name.el) name.input.focus();
        if (row === colors) move(1);
        if (row === save) onSave(name.input.value, chosen);
        if (row === remove) ask({ title: `“${mark!.name}” silinsin mi?`, text: "Bu profilin favorileri ve kaldığı yerler silinir, yedekten de kalkar.", action: "Sil", run: onRemove });
      }
      return true;
    },
  };
}
