import type { Section, SortMode } from "./types.ts";

/** Bir profilin kategori seçimleri. */
export interface Layout {
  adult: boolean;
  /** Gizlenen kategorilerin kimlikleri; canlı, film ve dizi kimlikleri zaten ayrıdır. */
  hidden: ReadonlySet<string>;
  sort: Readonly<Record<Section, SortMode>>;
  manual: Readonly<Record<Section, readonly string[]>>;
}

interface Group {
  id: string;
  name: string;
  adult: boolean;
}

export interface Arranged<T> {
  /** Bütün kategoriler, geçerli sırayla. */
  all: readonly T[];
  shown: T[];
  hidden: T[];
  /** Kapalı yetişkin kategorileri; `hidden`'da yoktur. */
  adult: T[];
}

/** "Spor 2", "Spor 10"dan önce gelir. */
const names = new Intl.Collator("tr", { numeric: true });

/** Elle dizilen sıra. Listede olmayan kategori, sağlayıcının sırasında önündeki tanıdık kategorinin ardına girer. */
function dealt<T extends Group>(groups: readonly T[], manual: readonly string[]): T[] {
  const listed = new Set(manual);
  const known = new Map<string, T>();
  const strangers = new Map<string, T[]>();
  let previous = "";
  for (const group of groups) {
    if (listed.has(group.id)) {
      known.set(group.id, group);
      previous = group.id;
    } else {
      const beside = strangers.get(previous);
      if (beside) beside.push(group);
      else strangers.set(previous, [group]);
    }
  }
  return ["", ...listed].flatMap((id) => [...(known.has(id) ? [known.get(id)!] : []), ...(strangers.get(id) ?? [])]);
}

/** Sağlayıcının kategorilerini profilin seçimine göre dizer ve ayırır. */
export function arrange<T extends Group>(groups: readonly T[], section: Section, { adult, hidden, sort, manual }: Layout): Arranged<T> {
  const mode = sort[section];
  const ordered = mode === "name" ? groups.toSorted((a, b) => names.compare(a.name, b.name)) : mode === "manual" ? dealt(groups, manual[section]) : groups;
  const made: Arranged<T> = { all: ordered, shown: [], hidden: [], adult: [] };
  for (const group of ordered) (group.adult && !adult ? made.adult : hidden.has(group.id) ? made.hidden : made.shown).push(group);
  return made;
}

/**
 * Elle dizilen sıranın bugün listede olmayanlarını yenisine taşır: her biri önündeki tanıdık kategorinin ardında durur.
 * Sağlayıcının bir süre göndermediği kategori dönünce yerini bulur. `most`: yazılabilecek en çok kategori.
 */
export function withAbsent(order: readonly string[], before: readonly string[], most: number): string[] {
  const listed = new Set(order);
  const beside = new Map<string, string[]>();
  let previous = "";
  let room = most - order.length;
  for (const id of new Set(before)) {
    if (listed.has(id)) previous = id;
    else if (room-- > 0) beside.set(previous, [...(beside.get(previous) ?? []), id]);
  }
  return [...(beside.get("") ?? []), ...order.flatMap((id) => [id, ...(beside.get(id) ?? [])])];
}

/**
 * Gizliler dahil bütün sıra; `id`, `by` kadar görünen komşunun ötesine geçer. Komşusu yoksa yerinde kalır.
 * `by`: -1, 1, -Infinity, Infinity.
 */
export function placed(order: readonly string[], id: string, by: number, hidden: ReadonlySet<string>): string[] {
  const from = order.indexOf(id);
  if (from < 0) return [...order];
  const rest = order.toSpliced(from, 1);
  const step = Math.sign(by);
  let to = by === Infinity ? rest.length : by === -Infinity ? 0 : from;
  for (let at = from, left = Number.isFinite(by) ? Math.abs(by) : 0; left > 0; ) {
    const neighbour = rest[step > 0 ? at : at - 1];
    if (neighbour === undefined) break;
    at += step;
    if (hidden.has(neighbour)) continue;
    to = at;
    left--;
  }
  return rest.toSpliced(to, 0, id);
}
