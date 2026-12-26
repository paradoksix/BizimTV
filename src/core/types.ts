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
}

export interface Category {
  id: string;
  name: string;
  adult: boolean;
  channels: Channel[];
}

export interface Snapshot {
  version: 1;
  source: "xtream" | "m3u";
  fetchedAt: number;
  account: Account;
  categories: Category[];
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
}

export interface Selection {
  home: CategoryRef[];
  discover: CategoryRef[];
}

export type Fetch = (url: string, init?: RequestInit) => Promise<Response>;
