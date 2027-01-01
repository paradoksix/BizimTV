export type Format = "m3u8" | "ts";

export interface XtreamSource {
  kind: "xtream";
  base: string;
  username: string;
  password: string;
  /** get.php bağlantısı yapıştırıldıysa, API çalışmazsa okunacak yedek liste. */
  m3uUrl?: string;
}

export interface M3uSource {
  kind: "m3u";
  url: string;
}

export type Source = XtreamSource | M3uSource;

export interface Account {
  status: "active" | "unknown";
  expiresAt?: number;
  maxConnections?: number;
  formats: Format[];
}

export interface Channel {
  id: string;
  name: string;
  logo?: string;
  /** Yalnızca M3U kanallarında bulunur. */
  url?: string;
  /** Sağlayıcının tam listesindeki sıra, 1'den. Yalnızca istenince bulunur; eklenti kullanmaz. */
  no?: number;
}

export interface Category {
  id: string;
  name: string;
  adult: boolean;
  channels: Channel[];
}

/** Canlı yayın dışındaki içerik. Türü olmayan kategori canlıdır. */
export type Kind = "movie" | "series";

export interface Title {
  /** Film "f12", dizi "d7". */
  id: string;
  name: string;
  poster?: string;
  /** Yalnızca filmde. */
  ext?: string;
  /** Yalnızca listesinde yıl olan dizilerde. */
  year?: number;
  added: number;
}

export interface Shelf {
  id: string;
  name: string;
  adult: boolean;
  kind: Kind;
  /** Yeni eklenen başta. */
  titles: Title[];
}

/** Türlerine göre raflar. Okunamayan tür bulunmaz; sağlayıcıda olmayan tür boştur. */
export type Shelves = Partial<Record<Kind, Shelf[]>>;

export interface Snapshot {
  version: 1;
  source: "xtream" | "m3u";
  fetchedAt: number;
  account: Account;
  categories: Category[];
  shelves: Shelves;
}

/** Kurulum sayfasındaki oynatma ayarları. */
export interface Settings {
  /** Sağlayıcı iki biçimi de veriyorsa önce gösterilen. */
  order: "hls" | "ts";
  /** Program saatlerine eklenen dakika. */
  guideShiftMin: number;
  /** Filmde altyazı için yapılan yan istek, hesap tek yayın verse de geçer. Görüntüyü kesebilir. */
  fileSubtitles?: true;
}

/** Zamanlar milisaniyedir. */
export interface Programme {
  title: string;
  start: number;
  end: number;
}

export interface CategoryRef {
  id: string;
  name: string;
  kind?: Kind;
}

export interface Selection {
  home: CategoryRef[];
  discover: CategoryRef[];
}

/** `maxBytes`: bir yanıtın en büyük boyu; verilmezse buluttaki sınır geçerlidir. */
export type Fetch = ((url: string, init?: RequestInit) => Promise<Response>) & { maxBytes?: number };
