import type { SortMode } from "../types.ts";
import type { Choice } from "./options.ts";

/** Bir bölümün (canlı, film ya da dizi) kategorilerini düzenleme. Değişiklik hemen geçerlidir. */
export interface Arranging {
  /** Hangi profile yazılacağı belli mi. */
  ready(): boolean;
  sort(): SortMode;
  /** Kategoriler daha önce elle dizildi. */
  dealt(): boolean;
  onSort(sort: SortMode): void;
  /** Görünen komşusunun ötesine taşır; sıra bundan sonra elledir. */
  onMove(id: string, by: 1 | -1): void;
  /** Gizliler arasında da `by` kadar öteye taşır. En başa ve en sona: -Infinity, Infinity. */
  onPlace(id: string, by: number): void;
  /** Gizler ya da (`on: false`) yeniden gösterir. */
  onHide(ids: readonly string[], on: boolean): void;
  /** Ayarlardaki kategori listesi. */
  onAll(): void;
}

export const SORTS: readonly (readonly [SortMode, string])[] = [["provider", "Sağlayıcının sırası"], ["name", "Ada göre"], ["manual", "Elle"]];

const LONGEST = 20;
/** Satırda ne yapılacağı da görünsün diye uzun ad kısalır. */
export const quoted = (name: string): string => `“${[...name].length > LONGEST ? `${[...name].slice(0, LONGEST - 1).join("").trimEnd()}…` : name}”`;

/** Yeşil tuşun listesi. `group`: seçili kategori; favoriler gibi taşınamayanda verilmez. */
export function sortChoices(groups: Arranging, group?: { id: string; name: string }): Choice[] {
  const now = groups.sort();
  return [
    ...SORTS.filter(([sort]) => sort !== "manual" || groups.dealt()).map(([sort, label]) => ({ label, chosen: sort === now, pick: () => groups.onSort(sort) })),
    ...(group ? [
      { label: `${quoted(group.name)} yukarı taşı`, act: () => groups.onMove(group.id, -1) },
      { label: `${quoted(group.name)} aşağı taşı`, act: () => groups.onMove(group.id, 1) },
    ] : []),
    { label: "Bütün kategoriler", pick: groups.onAll },
  ];
}
