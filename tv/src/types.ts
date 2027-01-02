import type { Account, Category, Format, Shelves, Source } from "../../src/core/types.ts";
import type { Shape } from "./player.ts";

/** Kanal listesi. Kanalların `no` alanı doludur. */
export interface LiveList {
  at: number;
  account: Account;
  categories: Category[];
}

/** Film ve dizi rafları. Yalnızca okunabilen tür bulunur. */
export interface Archive {
  at: number;
  shelves: Shelves;
}

/** Bir kanalın, filmin ya da dizinin kaydı. Numara tek başına yetmez: sağlayıcı değişince başkasını gösterir. */
export interface Mark {
  /** Hesabın özeti. */
  account: string;
  id: string;
  name: string;
  /** Kategorinin ya da rafın kimliği. */
  category: string;
  /** Son değiştiği an. */
  at: number;
  /** Silindi izi; yoksa öteki kopyadan geri gelirdi. */
  gone?: true;
}

export interface EpisodeRef {
  /** Dosyanın numarası. Kayıt başka hesaptansa boş verilir. */
  id: string;
  season: number;
  episode: number;
  ext: string;
}

/** Kalınan yer. Dizinin tek kaydı vardır: son izlenen bölüm. */
export interface Progress extends Mark {
  ms: number;
  /** Bilinmiyorsa 0. */
  total: number;
  episode?: EpisodeRef;
  /** Dizinin son bölümü bitti; sıradaki gelene kadar "devam et"te durmaz. */
  over?: true;
}

export interface ViewerData {
  /** Kanal, film ve dizi; türü kimliğinin ilk harfinden bellidir. */
  favorites: Mark[];
  recent: Mark[];
  progress?: Progress[];
  /** Film "f12", bölüm "d7-99". */
  watched?: Mark[];
}

export interface TvSettings {
  /** Seçilen görüntü biçimi; ilk değer "auto". */
  shape?: Shape;
  /** Son seçilen ses dili. */
  audio?: string;
  /** Son seçilen altyazı dili; yoksa altyazı kapalı açılır. */
  subtitle?: string;
}

export interface SavedAccount {
  source: Source;
  /** TV sunucuya bağlı mı. Yoksa hesap alınmış ama sunucuya "aldım" daha denmemiştir. */
  linked?: boolean;
  /** Son tutan yayın biçimi. */
  format?: Format;
}
