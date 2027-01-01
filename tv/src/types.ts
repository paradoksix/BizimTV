import type { Account, Category, Format, Source } from "../../src/core/types.ts";

/** Kanal listesi. Kanalların `no` alanı doludur. */
export interface LiveList {
  at: number;
  account: Account;
  categories: Category[];
}

export interface SavedAccount {
  source: Source;
  /** TV sunucuya bağlı mı. Yoksa hesap alınmış ama sunucuya "aldım" daha denmemiştir. */
  linked?: boolean;
  /** Son tutan yayın biçimi. */
  format?: Format;
}
