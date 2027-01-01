import { fold } from "./text.ts";

const LIMIT = 100;

const wordsOf = (query: string): string[] => fold(query).split(" ").filter(Boolean);

/** Adında bütün sözcükler geçen ilk 100 öğe. */
export function search<T>(items: T[], nameOf: (item: T) => string, query: string): T[] {
  const words = wordsOf(query);
  const found: T[] = [];
  if (words.length === 0) return found;
  for (const item of items) {
    const name = fold(nameOf(item));
    if (words.every((word) => name.includes(word)) && found.push(item) === LIMIT) break;
  }
  return found;
}

/** Aranacak öğe ve yalın adı. Uzun listede her harfte yeniden yalınlaştırmak yavaştır. */
export interface Keyed<T> {
  item: T;
  key: string;
}

export const keyed = <T>(items: readonly T[], nameOf: (item: T) => string): Keyed<T>[] => items.map((item) => ({ item, key: fold(nameOf(item)) }));

/** Adında bütün sözcükler geçenler; adı sorguyla başlayanlar önce gelir. */
export function ranked<T>(items: readonly Keyed<T>[], query: string, limit: number): T[] {
  const words = wordsOf(query);
  if (words.length === 0) return [];
  const start = words.join(" ");
  const first: T[] = [];
  const rest: T[] = [];
  for (const { item, key } of items) {
    if (words.every((word) => key.includes(word))) (key.startsWith(start) ? first : rest).push(item);
  }
  return [...first, ...rest].slice(0, limit);
}
