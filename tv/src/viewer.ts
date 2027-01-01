import { fold, hash53 } from "../../src/core/text.ts";
import type { Category, Channel, Source } from "../../src/core/types.ts";
import type { Mark, ViewerData } from "./types.ts";

const GONE_MS = 90 * 86_400_000;
const MAX_FAVORITES = 1_000;
const MAX_RECENT = 50;

/** Hesabın özeti. Şifre girmez; M3U adresinin yolunda da şifre olabildiği için yalnızca sunucunun adı alınır. */
export const accountTag = (source: Source): string =>
  hash53(source.kind === "m3u" ? new URL(source.url).host : `${source.base}\n${source.username}`);

/** Ekranda görünecek kayıt. Kanal yoksa "Listede yok". */
export interface Listed {
  name: string;
  channel?: Channel;
}

interface Found {
  channel: Channel;
  category: string;
  hidden: boolean;
}

interface Deps {
  now(): number;
  save(data: ViewerData): void;
  onChange(): void;
}

/** Yüklü listedeki kanallar. Ad dizini yalnızca gereken kategori için ve ilk soruluşta çıkarılır. */
class Index {
  readonly #byId = new Map<string, Found>();
  readonly #categories = new Map<string, Found[]>();
  readonly #names = new Map<string, Map<string, Found[]>>();

  constructor(shown: Category[], hidden: Category[]) {
    for (const [categories, isHidden] of [[hidden, true], [shown, false]] as const) {
      for (const { id, channels } of categories) {
        const all = channels.map((channel) => ({ channel, category: id, hidden: isHidden }));
        for (const found of all) this.#byId.set(found.channel.id, found);
        this.#categories.set(id, all);
      }
    }
  }

  numbered(id: string): Found | undefined {
    return this.#byId.get(id);
  }

  /** Kategoride bu adı taşıyan tek kanal. */
  named(category: string, name: string): Found | undefined {
    let names = this.#names.get(category);
    if (!names) {
      names = new Map();
      for (const found of this.#categories.get(category) ?? []) {
        const key = fold(found.channel.name);
        const same = names.get(key);
        if (same) same.push(found);
        else names.set(key, [found]);
      }
      this.#names.set(category, names);
    }
    const same = names.get(fold(name));
    return same?.length === 1 ? same[0] : undefined;
  }
}

/** Favoriler ve son izlenenler. Kayıt, kanal listeden kalksa da silinmez. */
export class Viewer {
  readonly #deps: Deps;
  #data: ViewerData;
  #account = "";
  #index = new Index([], []);
  /** Kayıtların bugünkü listedeki karşılığı. */
  #found = new Map<Mark, Found | undefined>();
  #favorites: ReadonlySet<string> = new Set();
  readonly #marks = new WeakMap<Listed, Mark>();

  constructor(data: ViewerData | undefined, deps: Deps) {
    this.#data = data ?? { favorites: [], recent: [] };
    this.#deps = deps;
  }

  /** Liste yüklendi ya da hesap değişti. */
  bind(source: Source, shown: Category[], hidden: Category[]): void {
    this.#account = accountTag(source);
    this.#index = new Index(shown, hidden);
    this.#found.clear();
    this.#settle();
  }

  /** Favoriye ekler ya da çıkarır; yeni durumu döndürür. */
  toggle(channel: Channel): boolean {
    const { favorites } = this.#data;
    const on = !this.isFavorite(channel);
    const at = this.#deps.now();
    const next: Mark[] = on
      ? [...this.#without(favorites, channel), this.#mark(channel)]
      : favorites.map((mark) => (this.#is(mark, channel) && !mark.gone ? { ...mark, at, gone: true } : mark));
    this.#change({ ...this.#data, favorites: next });
    return on;
  }

  /** Kaydı çıkarır. Kanalı listede olmayan kayıt başka yoldan silinemez. */
  remove(entry: Listed): void {
    const mark = this.#marks.get(entry);
    const { favorites, recent } = this.#data;
    this.#change({
      favorites: favorites.map((one) => (one === mark ? { ...one, at: this.#deps.now(), gone: true } : one)),
      recent: recent.filter((one) => one !== mark),
    });
  }

  isFavorite(channel: Channel): boolean {
    return this.#favorites.has(channel.id);
  }

  /** Kanal geçerken uğranmadı, izlendi. */
  watched(channel: Channel): void {
    this.#change({ ...this.#data, recent: [...this.#without(this.#data.recent, channel), this.#mark(channel)] });
  }

  /** Eklenme sırasıyla. */
  get favorites(): Listed[] {
    return this.#listed(this.#data.favorites);
  }

  /** En yenisi başta. */
  get recent(): Listed[] {
    return this.#listed(this.#data.recent).reverse();
  }

  /** Gizli kategorideki kanal görünmez; kaydı durur. */
  #listed(marks: Mark[]): Listed[] {
    return marks.flatMap((mark) => {
      const found = this.#find(mark);
      if (mark.gone || found?.hidden) return [];
      const entry: Listed = found ? { name: found.channel.name, channel: found.channel } : { name: mark.name };
      this.#marks.set(entry, mark);
      return [entry];
    });
  }

  #is(mark: Mark, { id }: Channel): boolean {
    return this.#find(mark)?.channel.id === id;
  }

  #without(marks: Mark[], channel: Channel): Mark[] {
    return marks.filter((mark) => !this.#is(mark, channel));
  }

  #mark({ id, name }: Channel): Mark {
    return { account: this.#account, id, name, category: this.#index.numbered(id)?.category ?? "", at: this.#deps.now() };
  }

  /** Önce numara ve ad birlikte, sonra aynı kategorideki tek adaş, sonra yalnızca numara (ad değişmiştir). */
  #find(mark: Mark): Found | undefined {
    if (this.#found.has(mark)) return this.#found.get(mark);
    const numbered = mark.account === this.#account ? this.#index.numbered(mark.id) : undefined;
    const same = numbered && fold(numbered.channel.name) === fold(mark.name);
    const found = same ? numbered : (this.#index.named(mark.category, mark.name) ?? numbered);
    this.#found.set(mark, found);
    return found;
  }

  #change(data: ViewerData): void {
    const now = this.#deps.now();
    this.#data = {
      favorites: trim(data.favorites.filter(({ gone, at }) => !gone || now - at <= GONE_MS), MAX_FAVORITES),
      recent: trim(data.recent, MAX_RECENT),
    };
    this.#settle();
    this.#deps.save(this.#data);
    this.#deps.onChange();
  }

  #settle(): void {
    this.#favorites = new Set(this.#data.favorites.flatMap((mark) => (mark.gone ? [] : this.#find(mark)?.channel.id ?? [])));
  }
}

/** En eskiler düşer; silindi izleri ayrı sayılır, favorilerin yerini almaz. */
function trim(marks: Mark[], max: number): Mark[] {
  // Aynı anda değişenlerden sonra eklenen yenidir.
  const newest = [...marks].reverse().sort((a, b) => b.at - a.at);
  const kept = (gone: boolean) => new Set(newest.filter((mark) => Boolean(mark.gone) === gone).slice(0, max));
  const [live, traces] = [kept(false), kept(true)];
  return marks.filter((mark) => live.has(mark) || traces.has(mark));
}
