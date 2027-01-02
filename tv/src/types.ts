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
  /** Yetişkin kategorisindeydi; yetişkinler kapalıyken listede bulunmasa da adı görünmez. */
  adult?: true;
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
  /** Dizinin son bölümü bitti; sağlayıcı diziyi yenileyene kadar "devam et"te durmaz. */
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

type Hue = "red" | "orange" | "yellow" | "green" | "cyan" | "blue" | "purple" | "pink";
/** `light` ve `gray` ilk sürümden kalma adlardır: açık gri ve koyu gri. `navy` koyu mavidir. */
export type SubtitleColor = "white" | "ivory" | "cream" | "light" | "silver" | "gray" | "coal" | "black" | Hue | `pale-${Hue}` | `deep-${Exclude<Hue, "blue">}` | "navy";

/** `serif` ve `mono` ilk sürümden kalma adlardır: Tinos ve Cousine. `sans` TV'nin kendi yazısıdır. */
export type SubtitleFont = "vitv" | "arimo" | "roboto" | "open" | "noto" | "inter" | "source" | "montserrat" | "atkinson" | "lato" | "poppins" | "dejavu" | "serif" | "mono" | "sans";

/** Altyazının görünümü; verilmeyen ilk değerdedir. */
export interface SubtitleLook {
  /** Yüzde. */
  size?: number;
  font?: SubtitleFont;
  weight?: "thin" | "normal" | "bold" | "black";
  color?: SubtitleColor;
  /** Yazının opaklığı, yüzde. */
  opacity?: number;
  edge?: "none" | "shadow" | "outline" | "thick";
  edgeColor?: SubtitleColor;
  ground?: SubtitleColor;
  /** Zeminin opaklığı, yüzde; 0 zeminsizdir. */
  groundOpacity?: number;
  /** Dikey yeri, yüzde; 0 en alttır. */
  height?: number;
  /** Yatay yeri, yüzde; eksi sola, artı sağadır, 0 ortadır. */
  side?: number;
  /** Satırların birbirine göre hizası. */
  align?: "left" | "center" | "right";
  line?: "tight" | "normal" | "wide";
  letter?: "tight" | "normal" | "wide" | "wider";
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
  /** Açılışta "Kim izliyor?" sorulsun. */
  ask?: boolean;
  /** Yetişkin kategorileri görünsün. */
  adult?: boolean;
  /** Kopan yayının sürmesi için dolacak tampon, saniye. */
  buffer?: number;
  /** Program saatlerine eklenen dakika. */
  shift?: number;
}

/** Kategorilerin ayrı dizildiği bölümler. */
export type Section = "live" | "movie" | "series";
export type SortMode = "provider" | "name" | "manual";

/** Değer ve son değiştiği an. `null`: kaldırıldı. */
export interface Timed<T> {
  value: T;
  at: number;
}
export type Prefs<T> = { [K in keyof T]?: Timed<Exclude<T[K], undefined> | null> };

/** Evdeki herkes için geçerli ayarlar. */
export type SharedSettings = Pick<TvSettings, "shape" | "auto" | "lead" | "ask" | "buffer" | "shift">;
/** Profile özel ayarlar. */
export type ProfileSettings = Pick<TvSettings, "audio" | "subtitle" | "look" | "adult">;
/** Profilin kategori seçimleri. Her kategori kendi anahtarındadır; iki TV'de gizlenenler böyle birleşir. */
export type LayoutPrefs =
  & { [K in `hide-${string}`]?: Timed<true | null> }
  & { [K in `sort-${Section}`]?: Timed<SortMode | null> }
  & { [K in `manual-${Section}`]?: Timed<readonly string[] | null> };

export type ProfileColor = "red" | "orange" | "yellow" | "green" | "cyan" | "blue" | "purple" | "pink";

export interface ProfileMark {
  id: string;
  name: string;
  color: ProfileColor;
  /** Oluştuğu an; profillerin sırası buradan gelir. */
  made: number;
  at: number;
  gone?: true;
  /** Kendiliğinden oluştu, kullanıcı daha dokunmadı. */
  auto?: true;
}

/** Yedeğin ortak parçası. */
export interface SharedPart {
  v: number;
  profiles: ProfileMark[];
  settings: Prefs<SharedSettings>;
}

/** Yedeğin bir profile ait parçası. */
export interface ProfilePart extends Required<ViewerData> {
  v: number;
  prefs: Prefs<ProfileSettings> & LayoutPrefs;
}

export interface SavedAccount {
  source: Source;
  /** TV sunucuya bağlı mı. Yoksa hesap alınmış ama sunucuya "aldım" daha denmemiştir. */
  linked?: boolean;
  /** Son tutan yayın biçimi. */
  format?: Format;
}
