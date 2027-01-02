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

/** Filmde seçilen ses ya da altyazı. Dosyaların çoğunda dil yazmadığı için türündeki sırası da tutulur. */
export interface TrackChoice {
  /** Sıfırdan. */
  order: number;
  language?: string;
}

/** Bir filmde ya da dizide seçilenler. `subtitle: null`: altyazı bilerek kapatıldı. */
export interface Picked {
  audio?: TrackChoice;
  subtitle?: TrackChoice | null;
}

export interface EpisodeRef {
  /** Dosyanın numarası. Kayıt başka hesaptansa boş verilir. */
  id: string;
  season: number;
  episode: number;
  ext: string;
}

/** Kalınan yer. Dizinin tek kaydı vardır: son izlenen bölüm. */
export interface Progress extends Mark, Picked {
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

/** Altyazının görünümü; verilmeyen ilk değerdedir. */
export interface SubtitleLook {
  size?: "small" | "medium" | "large" | "huge";
  color?: "white" | "yellow" | "green" | "blue";
  ground?: "none" | "shade" | "black";
  place?: "low" | "middle" | "high";
}

export interface TvSettings {
  /** Seçilen görüntü biçimi; ilk değer "auto". */
  shape?: Shape;
  /** Son seçilen ses dili. */
  audio?: string;
  /** Son seçilen altyazı dili; yoksa altyazı kapalı açılır. */
  subtitle?: string;
  look?: SubtitleLook;
  /** Bölüm bitince sıradaki açılsın mı; ilk değer `true`. */
  auto?: boolean;
  /** Sıradaki bölümün sayımı bitime kaç saniye kala başlar. */
  lead?: number;
}

export interface SavedAccount {
  source: Source;
  /** TV sunucuya bağlı mı. Yoksa hesap alınmış ama sunucuya "aldım" daha denmemiştir. */
  linked?: boolean;
  /** Son tutan yayın biçimi. */
  format?: Format;
}
