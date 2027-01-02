import type { GroupInfo } from "../library.ts";
import { LongList } from "../long-list.ts";
import { make, type Screen } from "../navigation.ts";
import type { Light } from "../pictures.ts";
import type { Section } from "../types.ts";
import { type Arranging, SORTS } from "./arranging.ts";
import { type Choice, choiceRow, cycle, ON_OFF, optionList } from "./options.ts";
import { undoBar } from "./undo.ts";

interface Deps {
  /** Açılınca gösterilen bölüm. */
  section: Section;
  light: Light;
  /** Sağlayıcıda olan bölümler. */
  sections(): Section[];
  groups(section: Section): GroupInfo[];
  arranging(section: Section): Arranging;
  /** Yetişkin kategorileri görünüyor. */
  adult(): boolean;
  /** Açarken onay sorar. */
  onAdult(on: boolean): void;
  profile(): { name: string; count: number };
}

const SECTIONS: Record<Section, { name: string; unit: string }> = {
  live: { name: "Canlı TV", unit: "kanal" },
  movie: { name: "Filmler", unit: "film" },
  series: { name: "Diziler", unit: "dizi" },
};

type Row = Choice & {
  /** Satır, liste değişince bununla bulunur. */
  key: string;
  note: string;
  group?: GroupInfo;
};

/** Ayarlar > Kategoriler: gizleme, sıra ve yetişkin kategorileri. Renkli tuş gerektirmez. */
export function groupsScreen(deps: Deps): Screen & { update(): void } {
  let { section } = deps;
  /** Kalkmış satır ve listedeki yeni yeri; bırakılınca yazılır. */
  let moving: { id: string; at: number } | undefined;

  const host = make("ayarlar");
  const note = make("ayar-notu");
  const options = optionList();
  const undo = undoBar(() => draw());
  const el = make("ekran kategori-ekrani", "", make("perde"), make("sayfa-adi", "Kategoriler"), host, note, options.el, undo.el);
  const list = new LongList<Row>(host, {
    rowHeight: 98,
    rows: 8,
    draw: (row) => {
      const made = choiceRow("ayar", row);
      // Oklar, sayının değiştiğini sandırırdı; ne yapılacağı sağda yazar.
      if (row.group) made.querySelector(".ayar-degeri")!.classList.add("duz");
      made.classList.toggle("gizli", Boolean(row.group?.hidden));
      made.classList.toggle("tasinan", row.key === moving?.id);
      return made;
    },
  });

  /** Kategoriler, taşınan yeni yerinde. */
  function groups(): GroupInfo[] {
    const all = deps.groups(section);
    const from = all.findIndex(({ id }) => id === moving?.id);
    if (!moving || from < 0) {
      moving = undefined;
      return all;
    }
    moving.at = Math.max(0, Math.min(moving.at, all.length - 1));
    return all.toSpliced(from, 1).toSpliced(moving.at, 0, all[from]!);
  }

  function groupRow(group: GroupInfo): Row {
    const { id, name, count, hidden } = group;
    const size = `${count} ${SECTIONS[section].unit}`;
    const where = hidden ? "Gizli: listelerde ve aramada çıkmaz. Sağ ya da Sol ile yeniden görünür." : "Sağ ya da Sol ile gizlenir.";
    return {
      key: id,
      label: name,
      group,
      value: hidden ? `Gizli · ${size}` : size,
      note: id === moving?.id ? "Yukarı ve Aşağı ile taşıyın. OK bırakır, Geri eski yerine döndürür." : `${where} Taşımak için OK’a basın.`,
      change: () => deps.arranging(section).onHide([id], !hidden),
    };
  }

  /** Hepsini gizler ya da gösterir. Tek tek seçilenler bir basışta kaybolmasın diye geri alınabilir. */
  function hideAll(on: boolean): void {
    const tools = deps.arranging(section);
    const changing = groups().filter(({ hidden }) => hidden !== on).map(({ id }) => id);
    if (changing.length === 0) return;
    tools.onHide(changing, on);
    undo.offer(`${changing.length} kategori ${on ? "gizlendi" : "yeniden görünüyor"}`, () => tools.onHide(changing, !on));
  }

  function rows(): Row[] {
    const tools = deps.arranging(section);
    const offered = deps.sections();
    const { name, count } = deps.profile();
    const mine = count > 1 ? ` Buradaki seçimler yalnızca “${name}” profilindedir.` : "";
    return [
      ...(offered.length > 1 ? [{
        key: "bolum",
        label: "Bölüm",
        note: `Kanalların, filmlerin ve dizilerin kategorileri ayrı ayrı düzenlenir.${mine}`,
        ...cycle(offered.map((one) => [one, SECTIONS[one].name] as const), section, (next) => (section = next)),
      }] : []),
      { key: "yetiskin", label: "Yetişkin kategorilerini göster", note: `Kapalıyken hiçbir listede, aramada ve favorilerde görünmezler.${mine}`, ...cycle(ON_OFF, deps.adult(), deps.onAdult) },
      {
        key: "sira",
        label: "Sıra",
        note: "Kategorilerin sırası. Bir kategoriyi taşırsanız “Elle” olur; öteki sıralara geçince elle dizdiğiniz silinmez.",
        ...cycle(SORTS.filter(([sort]) => sort !== "manual" || tools.dealt()), tools.sort(), (sort) => tools.onSort(sort)),
      },
      { key: "hepsi-gizli", label: "Hepsini gizle", note: "Sonra yalnızca istediklerinizi açın. Favoriler ve yarım kalanlar görünmeye devam eder.", act: () => hideAll(true) },
      { key: "hepsi-acik", label: "Hepsini göster", note: `${SECTIONS[section].name} bölümündeki bütün kategoriler yeniden görünür.`, act: () => hideAll(false) },
      ...groups().map(groupRow),
    ];
  }

  function draw(): void {
    list.activate(!options.isOpen && !undo.isOpen);
    note.textContent = list.item?.note ?? "";
  }

  /** Liste ya da seçim değişti; odak kendi satırında kalır. */
  function update(): void {
    const held = list.item?.key;
    const now = rows();
    const at = now.findIndex(({ key }) => key === held);
    list.set(now, at >= 0 ? at : list.index);
    draw();
  }

  function choices({ id, hidden }: GroupInfo): Choice[] {
    const tools = deps.arranging(section);
    return [
      { label: hidden ? "Göster" : "Gizle", pick: () => tools.onHide([id], !hidden) },
      { label: "Taşı", pick: () => (moving = { id, at: placeOf(id) }) },
      { label: "En başa al", pick: () => tools.onPlace(id, -Infinity) },
      { label: "En sona al", pick: () => tools.onPlace(id, Infinity) },
    ];
  }

  const placeOf = (id: string) => deps.groups(section).findIndex((group) => group.id === id);

  function carry(action: string): void {
    const { id, at } = moving!;
    if (action === "up" || action === "down") {
      moving = { id, at: at + (action === "down" ? 1 : -1) };
    } else if (action === "back") {
      moving = undefined;
    } else if (action === "ok") {
      const by = at - placeOf(id);
      moving = undefined;
      if (by !== 0) deps.arranging(section).onPlace(id, by);
    }
  }

  return {
    el,
    update,
    press: (action, held) => {
      if (undo.isOpen && undo.press(action)) {
        update();
        return true;
      }
      if (options.isOpen) {
        options.press(action, held);
      } else if (moving) {
        carry(action);
      } else if (action === "back") {
        return false;
      } else if (action === "up" || action === "down" || action === "next" || action === "previous") {
        // CH bir ekran götürür.
        list.move({ up: -1, down: 1, next: -8, previous: 8 }[action]);
        draw();
        return true;
      } else if (action === "ok" && list.item?.group) {
        const { group } = list.item;
        options.open(() => choices(group), true);
      } else if (action === "ok" && list.item?.act) {
        list.item.act();
      } else if ((action === "left" || action === "right" || action === "ok") && !held) {
        list.item?.change?.(action === "left" ? -1 : 1);
      }
      if (!el.hidden) update();
      return true;
    },
    shown: () => {
      deps.light.off();
      update();
    },
    hidden: () => {
      moving = undefined;
      options.close();
      undo.close();
    },
  };
}
