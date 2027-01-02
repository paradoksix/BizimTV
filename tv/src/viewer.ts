import { fold, hash53 } from "../../src/core/text.ts";
import type { Episode } from "../../src/core/library.ts";
import type { Category, Channel, Kind, Shelf, Source, Title } from "../../src/core/types.ts";
import { fresh, LIMITS } from "./merge.ts";
import type { EpisodeRef, Mark, Picked, Progress, ViewerData } from "./types.ts";

/** Bundan kısa izleme "devam et"e girmez. */
const BEGUN_MS = 60_000;
/** Bu kadarı geçince izlenmiş sayılır; kalanı çoğunlukla jeneriktir. */
const DONE_PART = 0.95;

/** Hesabın özeti. Şifre girmez; M3U adresinin yolunda da şifre olabildiği için yalnızca sunucunun adı alınır. */
export const accountTag = (source: Source): string =>
  hash53(source.kind === "m3u" ? new URL(source.url).host : `${source.base}\n${source.username}`);

/** Ekranda görünecek kayıt. Kanal yoksa "Listede yok". */
export interface Listed {
  name: string;
  channel?: Channel;
}

/** Film ya da dizi; listede yoksa `title` bulunmaz. */
export interface ListedTitle {
  name: string;
  title?: Title;
  kind: Kind;
}

export type Continued = ListedTitle & { progress: Progress };

/** En son izlenen: kanal ya da yarım kalan film, dizi. */
export type Latest = { channel: Channel; entry?: undefined } | { entry: Continued; channel?: undefined };


interface Item {
  id: string;
  name: string;
}

/** Kategorinin durumu: görünür, kullanıcı gizledi ya da kapalı bir yetişkin kategorisi. */
type Place = "shown" | "hidden" | "adult";

interface Found<T extends Item = Item> {
  item: T;
  /** Kategori ya da raf. */
  group: string;
  place: Place;
  /** Yetişkin kategorisinde; yetişkinler açıkken de. */
  adult: boolean;
}

interface Group<T extends Item> {
  id: string;
  adult: boolean;
  items: T[];
}

interface Deps {
  now(): number;
  /** Yetişkin kategorileri açık. */
  adult(): boolean;
  save(data: ViewerData): void;
  onChange(): void;
}

/** Yüklü listedeki öğeler. Ad dizini yalnızca gereken kategori için ve ilk soruluşta çıkarılır. */
class Index<T extends Item> {
  readonly #byId = new Map<string, Found<T>>();
  readonly #groups = new Map<string, Found<T>[]>();
  readonly #names = new Map<string, Map<string, Found<T>[]>>();
  /** Kapalı yetişkin kategorileri. */
  readonly #shut: ReadonlySet<string>;

  constructor(shown: Group<T>[], hidden: Group<T>[], adult: Group<T>[]) {
    this.#shut = new Set(adult.map(({ id }) => id));
    for (const [groups, place] of [[adult, "adult"], [hidden, "hidden"], [shown, "shown"]] as const) {
      for (const { id, adult: grown, items } of groups) {
        const all = items.map((item) => ({ item, group: id, place, adult: grown }));
        for (const found of all) this.#byId.set(found.item.id, found);
        this.#groups.set(id, all);
      }
    }
  }

  isShut(group: string): boolean {
    return this.#shut.has(group);
  }

  numbered(id: string): Found<T> | undefined {
    return this.#byId.get(id);
  }

  /** Kategoride bu adı taşıyan tek öğe. */
  named(group: string, name: string): Found<T> | undefined {
    let names = this.#names.get(group);
    if (!names) {
      names = new Map();
      for (const found of this.#groups.get(group) ?? []) {
        const key = fold(found.item.name);
        const same = names.get(key);
        if (same) same.push(found);
        else names.set(key, [found]);
      }
      this.#names.set(group, names);
    }
    const same = names.get(fold(name));
    return same?.length === 1 ? same[0] : undefined;
  }
}

/** Son bölümü bittikten sonra sağlayıcı diziyi yenilemiş; yeni bölüm gelmiş olabilir. */
const hasNews = (title: Title | undefined, { at }: Mark, now: number): boolean => {
  const renewed = (title?.added ?? 0) * 1_000;
  // İleri bir tarih dizinin her zaman yeni görünmesi demekti.
  return renewed > at && renewed <= now;
};

/** Kanalın kimliği "x" ya da "m" ile başlar. */
const kindOf = (id: string): Kind | undefined => (id.startsWith("f") ? "movie" : id.startsWith("d") ? "series" : undefined);

/** İzlenmiş sayılacak kadar ilerledi mi. */
export const isDone = ({ ms, total }: { ms: number; total: number }): boolean => total > 0 && ms >= total * DONE_PART;

/** Favoriler, son izlenenler, kalınan yerler ve izlenenler. Kayıt, öğe listeden kalksa da silinmez. */
export class Viewer {
  readonly #deps: Deps;
  #data: Required<ViewerData>;
  #account = "";
  #channels = new Index<Channel>([], [], []);
  #titles = new Index<Title>([], [], []);
  /** Kayıtların bugünkü listedeki karşılığı. */
  #found = new Map<Mark, Found | undefined>();
  #favorites: ReadonlySet<string> = new Set();
  #watched: ReadonlySet<string> = new Set();
  #places: ReadonlyMap<string, Progress> = new Map();
  readonly #marks = new WeakMap<object, Mark>();

  constructor(data: ViewerData | undefined, deps: Deps) {
    this.#data = { favorites: [], recent: [], progress: [], watched: [], ...data };
    this.#deps = deps;
  }

  /** Başka profilin ya da yedekten gelen kayıtlar; bağlı listeler kalır. */
  load(data: ViewerData): void {
    this.#data = { favorites: data.favorites, recent: data.recent, progress: data.progress ?? [], watched: data.watched ?? [] };
    this.#found.clear();
    this.#settle();
  }

  /** Liste yüklendi, kategori seçimi ya da hesap değişti. `adult`: kapalı yetişkin kategorileri. */
  bind(source: Source, shown: Category[], hidden: Category[], adult: Category[]): void {
    const groups = (list: Category[]) => list.map(({ id, adult: grown, channels }) => ({ id, adult: grown, items: channels }));
    this.#account = accountTag(source);
    this.#channels = new Index(groups(shown), groups(hidden), groups(adult));
    this.#found.clear();
    this.#settle();
  }

  /** Film ve dizi rafları yüklendi ya da seçim değişti; iki tür birlikte verilir. */
  bindTitles(shown: Shelf[], hidden: Shelf[], adult: Shelf[]): void {
    const groups = (list: Shelf[]) => list.map(({ id, adult: grown, titles }) => ({ id, adult: grown, items: titles }));
    this.#titles = new Index(groups(shown), groups(hidden), groups(adult));
    this.#found.clear();
    this.#settle();
  }

  /** Favoriye ekler ya da çıkarır; yeni durumu döndürür. */
  toggle(channel: Channel): boolean {
    return this.#toggle(channel);
  }

  toggleTitle(title: Title): boolean {
    return this.#toggle(title);
  }

  #toggle(item: Item): boolean {
    const { favorites } = this.#data;
    const on = !this.#favorites.has(item.id);
    this.#change({ favorites: on ? [...this.#without(favorites, item), this.#mark(item, favorites)] : this.#erase(favorites, (mark) => this.#is(mark, item)) });
    return on;
  }

  /** Kaydı çıkarır. Listede olmayan kayıt başka yoldan silinemez. */
  remove(entry: Listed | ListedTitle): void {
    const mark = this.#marks.get(entry);
    const { favorites, recent, progress } = this.#data;
    const mine = (one: Mark) => one === mark;
    this.#change({ favorites: this.#erase(favorites, mine), recent: this.#erase(recent, mine), progress: this.#erase(progress, mine) });
  }

  isFavorite(channel: Channel): boolean {
    return this.#favorites.has(channel.id);
  }

  isFavoriteTitle(title: Title): boolean {
    return this.#favorites.has(title.id);
  }

  /** Kanal geçerken uğranmadı, izlendi. */
  watched(channel: Channel): void {
    this.#change({ recent: [...this.#without(this.#data.recent, channel), this.#mark(channel, this.#data.recent)] });
  }

  /** Eklenme sırasıyla. Kullanıcının gizlediği kategoridekiler de vardır: onları kendisi seçti. */
  get favorites(): Listed[] {
    return this.#listed(this.#data.favorites, ["shown", "hidden"]);
  }

  /** En yenisi başta. Gizlenen kategoridekiler yoktur. */
  get recent(): Listed[] {
    return this.#listed(this.#data.recent, ["shown"]).reverse();
  }

  /** Eklenme sırasıyla. */
  favoriteTitles(kind: Kind): ListedTitle[] {
    return this.#data.favorites.flatMap((mark) => (kindOf(mark.id) === kind ? this.#listedTitle(mark) : []));
  }

  /** Kalınan yeri yazar. Sonuna gelen film ve bölüm izlendi olur. */
  saveProgress(title: Title, ms: number, total: number, episode?: EpisodeRef, picked: Picked = {}): void {
    if (ms < BEGUN_MS) return;
    const { progress, watched } = this.#data;
    const rest = this.#without(progress, title);
    const place: Progress = { ...this.#mark(title, this.#data.progress), ms, total, ...(episode ? { episode } : {}), ...picked };
    if (!isDone(place)) return this.#change({ progress: [...rest, place] });
    // Dizinin kaydı durur: sıradaki bölüm ondan bulunur.
    const done = episode ? place : { ...place, gone: true as const };
    this.#change({ progress: [...rest, done], watched: this.#withWatched(watched, episode ? `${title.id}-${episode.id}` : title.id, title.name) });
  }

  /** Dizinin son bölümü bitti. */
  finish(title: Title): void {
    this.#change({ progress: this.#data.progress.map((mark) => (this.#is(mark, title) ? { ...mark, over: true, at: this.#after(mark) } : mark)) });
  }

  progressOf(title: Title): Progress | undefined {
    const place = this.#places.get(title.id);
    return place && this.#own(place);
  }

  /** Dosya numarası yalnızca kendi hesabında geçerlidir; başkasında ilgisiz bir dosyayı açardı. */
  #own(place: Progress): Progress {
    return place.episode && place.account !== this.#account ? { ...place, episode: { ...place.episode, id: "" } } : place;
  }

  /** En yenisi başta. */
  get continuing(): Continued[] {
    return this.#data.progress
      .flatMap((mark) => this.#listedTitle(mark).filter(({ title }) => !mark.over || hasNews(title, mark, this.#deps.now())).map((entry) => Object.assign(entry, { progress: this.#own(mark) })))
      .reverse();
  }

  /** Listede duranların en yenisi. */
  get latest(): Latest | undefined {
    const entry = this.continuing.find(({ title }) => title);
    const recent = this.recent.find(({ channel }) => channel);
    if (!entry || (recent && this.#marks.get(recent)!.at > entry.progress.at)) return recent && { channel: recent.channel! };
    return { entry };
  }

  /** `id`: film "f12", bölüm "d7-99". İzlenen film devam edilenlerden düşer. */
  markWatched(id: string, name: string, on: boolean): void {
    const { watched, progress } = this.#data;
    if (on) this.#change({ watched: this.#withWatched(watched, id, name), progress: this.#erase(progress, (mark) => this.#idOf(mark) === id) });
    else this.#change({ watched: this.#erase(watched, (mark) => this.#idOf(mark) === id) });
  }

  isWatched(id: string): boolean {
    return this.#watched.has(id);
  }

  #withWatched(watched: Mark[], id: string, name: string): Mark[] {
    return [...this.#replaced(watched, id, (mark) => this.#idOf(mark) === id), this.#mark({ id, name }, watched)];
  }

  /** Yalnızca bu durumdaki kategorilerin kanalları görünür; ötekilerin kaydı durur. */
  #listed(marks: Mark[], places: readonly Place[]): Listed[] {
    return marks.flatMap((mark) => {
      if (mark.gone || kindOf(mark.id)) return [];
      const found = this.#find(mark) as Found<Channel> | undefined;
      if (this.#isShut(mark, found) || (found && !places.includes(found.place))) return [];
      const entry: Listed = found ? { name: found.item.name, channel: found.item } : { name: mark.name };
      this.#marks.set(entry, mark);
      return [entry];
    });
  }

  /** Kapalı yetişkin rafındaki film görünmez; kaydı durur. */
  #listedTitle(mark: Mark): ListedTitle[] {
    const kind = kindOf(mark.id);
    if (mark.gone || !kind) return [];
    const found = this.#find(mark) as Found<Title> | undefined;
    if (this.#isShut(mark, found)) return [];
    const entry: ListedTitle = found ? { name: found.item.name, title: found.item, kind } : { name: mark.name, kind };
    this.#marks.set(entry, mark);
    return [entry];
  }

  /** Kapalı yetişkin kategorisinin kaydı mı. Listede bulunmayanı kendi işareti ya da kategorisi ele verir; adı "Listede yok" diye yazmasın. */
  #isShut(mark: Mark, found: Found | undefined): boolean {
    if (found) return found.place === "adult";
    return !this.#deps.adult() && (mark.adult === true || this.#index(mark.id).isShut(mark.category));
  }

  #is(mark: Mark, { id }: Item): boolean {
    return this.#find(mark)?.item.id === id;
  }

  /** Kaydın bugünkü kimliği. Bölüm listede bulunmaz; kendi hesabında numarası geçerlidir. */
  #idOf(mark: Mark): string | undefined {
    return this.#find(mark)?.item.id ?? (mark.id.includes("-") && mark.account === this.#account ? mark.id : undefined);
  }

  #without<M extends Mark>(marks: M[], item: Item): M[] {
    return this.#replaced(marks, item.id, (mark) => this.#is(mark, item));
  }

  /** Yerine yenisi yazılacak kayıtlar çıkar. Numarası ya da hesabı başka olan iz bırakır; yoksa yedekten ikinci bir kayıt olarak dönerdi. */
  #replaced<M extends Mark>(marks: M[], id: string, which: (mark: M) => boolean): M[] {
    const others = marks.filter((mark) => !(mark.account === this.#account && mark.id === id));
    return this.#erase(others, which);
  }

  /** Silindi izi bırakır. İz, TV'nin saati geri kalsa da silinen kayıttan yenidir; yoksa yedekten geri gelirdi. */
  #erase<M extends Mark>(marks: M[], which: (mark: M) => boolean): M[] {
    return marks.map((mark) => (!mark.gone && which(mark) ? { ...mark, at: this.#after(mark), gone: true } : mark));
  }

  #after({ at }: Mark): number {
    return Math.max(this.#deps.now(), at + 1);
  }

  #index(id: string): Index<Channel> | Index<Title> {
    return kindOf(id) ? this.#titles : this.#channels;
  }

  /** `marks`: yerine geçeceği kaydın bulunduğu liste; saat geri kalmışsa da ondan yeni olur. */
  #mark({ id, name }: Item, marks: Mark[]): Mark {
    const now = this.#deps.now();
    const known = marks.find((mark) => mark.account === this.#account && mark.id === id);
    const found = this.#index(id).numbered(id);
    return { account: this.#account, id, name, category: found?.group ?? "", at: known && known.at > now ? known.at + 1 : now, ...(found?.adult ? { adult: true as const } : {}) };
  }

  /** Önce numara ve ad birlikte, sonra aynı kategorideki tek adaş, sonra yalnızca numara (ad değişmiştir). */
  #find(mark: Mark): Found | undefined {
    if (this.#found.has(mark)) return this.#found.get(mark);
    const index = this.#index(mark.id);
    const numbered = mark.account === this.#account ? index.numbered(mark.id) : undefined;
    const same = numbered && fold(numbered.item.name) === fold(mark.name);
    const found = same ? numbered : (index.named(mark.category, mark.name) ?? numbered);
    this.#found.set(mark, found);
    return found;
  }

  #change(change: Partial<ViewerData>): void {
    const now = this.#deps.now();
    const { favorites, recent, progress, watched } = { ...this.#data, ...change };
    this.#data = {
      favorites: fresh(favorites, LIMITS.favorites, now),
      recent: fresh(recent, LIMITS.recent, now),
      progress: fresh(progress, LIMITS.progress, now),
      watched: fresh(watched, LIMITS.watched, now),
    };
    this.#settle();
    this.#deps.save(this.#data);
    this.#deps.onChange();
  }

  #settle(): void {
    const { favorites, progress, watched } = this.#data;
    const live = <M extends Mark>(marks: M[]) => marks.filter(({ gone }) => !gone);
    this.#favorites = new Set(live(favorites).flatMap((mark) => this.#find(mark)?.item.id ?? []));
    this.#watched = new Set(live(watched).flatMap((mark) => this.#idOf(mark) ?? []));
    this.#places = new Map(live(progress).flatMap((mark) => {
      const id = this.#find(mark)?.item.id;
      return id ? [[id, mark] as const] : [];
    }));
  }
}

const later = (a: { season: number; episode: number }, b: { season: number; episode: number }) => a.season - b.season || a.episode - b.episode;

/** Sezon ve bölüm sırasıyla. */
export const inOrder = (episodes: Episode[]): Episode[] => episodes.toSorted(later);

/** Kayıttaki bölümün bugünkü karşılığı: dosya numarası, yoksa sezon ve bölüm numarası. */
export const findEpisode = (episodes: Episode[], { id, season, episode }: EpisodeRef): Episode | undefined =>
  episodes.find((one) => one.id === id) ?? episodes.find((one) => one.season === season && one.episode === episode);

/** Sıradaki bölüm. Kayıttaki bölüm bulunamıyorsa sıra da bilinemez. */
export function nextEpisode(episodes: Episode[], after: EpisodeRef): Episode | undefined {
  const now = findEpisode(episodes, after);
  return now && inOrder(episodes).find((one) => later(one, now) > 0);
}

/** "Devam et"in açacağı bölüm ve konum: kalınan bölüm, bitmişse sıradaki. Bilinemiyorsa yoktur; yanlış bölüm açılmaz. */
export function resumePoint(episodes: Episode[], progress: Pick<Progress, "ms" | "total" | "episode">): { episode: Episode; from: number } | undefined {
  if (!progress.episode) return undefined;
  const done = isDone(progress);
  const episode = (done ? nextEpisode : findEpisode)(episodes, progress.episode);
  return episode && { episode, from: done ? 0 : progress.ms };
}
