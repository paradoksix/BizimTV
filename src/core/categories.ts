import { categoryId, isAdultName } from "./text.ts";
import type { Category, Channel } from "./types.ts";

/** Kanalları kategori adına göre toplar. Aynı adlı kategoriler birleşir, ilk görülme sırası korunur. */
export class CategoryList {
  readonly #byId = new Map<string, Category>();

  category(name: string): Category {
    const shown = name.trim() || "Diğer";
    const id = categoryId(shown);
    let category = this.#byId.get(id);
    if (!category) {
      category = { id, name: shown, adult: isAdultName(shown), channels: [] };
      this.#byId.set(id, category);
    }
    return category;
  }

  add(name: string, channel: Channel): void {
    this.category(name).channels.push(channel);
  }

  /** Kanalı olmayan kategoriler atılır. */
  list(): Category[] {
    return [...this.#byId.values()].filter((c) => c.channels.length > 0);
  }
}
