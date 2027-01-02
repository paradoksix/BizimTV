import type { Layout } from "./layout.ts";
import { canon, COLORS, emptyProfile, HIDE, isEmpty, MAX_ORDER, mergeProfile, mergeShared, PROFILE_ID, profileName } from "./merge.ts";
import type { LayoutPrefs, Prefs, ProfileColor, ProfileMark, ProfilePart, ProfileSettings, Section, SharedPart, SharedSettings, SortMode, TvSettings, ViewerData } from "./types.ts";

export const MAX_PROFILES = 5;

type Parts = Record<string, ProfilePart>;

interface Saved {
  shared?: SharedPart;
  parts?: Parts;
  /** "": daha seçilmedi. */
  active?: string;
  /** Profillerden önceki kayıtlar. */
  viewer?: ViewerData;
  settings?: TvSettings;
}

interface Deps {
  now(): number;
  newId(): string;
  save(change: Pick<Saved, "shared" | "parts" | "active">): void;
  /** Profiller, açık profil ya da yedekten gelen kayıtlar değişti. */
  onChange(): void;
}

const SHARED: readonly string[] = ["shape", "auto", "lead", "ask", "buffer", "shift"] satisfies (keyof SharedSettings)[];
const OWN: readonly string[] = ["audio", "subtitle", "look", "adult"] satisfies (keyof ProfileSettings)[];

/** Kategori seçimlerini kayıttan çıkarır. `chosen`: profil seçildi; seçilmeden kimsenin yetişkin onayı geçerli olmaz. */
function layoutOf(prefs: ProfilePart["prefs"], chosen: boolean): Layout {
  const each = <T>(read: (section: Section) => T): Record<Section, T> => ({ live: read("live"), movie: read("movie"), series: read("series") });
  return {
    adult: chosen && (prefs.adult?.value ?? false),
    hidden: new Set(Object.entries(prefs).flatMap(([key, timed]) => (key.startsWith(HIDE) && timed?.value ? [key.slice(HIDE.length)] : []))),
    sort: each((section) => prefs[`sort-${section}`]?.value ?? "provider"),
    manual: each((section) => prefs[`manual-${section}`]?.value ?? []),
  };
}

const isLive = ({ gone }: ProfileMark): boolean => !gone;

/** Evdekilerin profilleri, açık olanı ve ayarlar. */
export class Profiles {
  #shared: SharedPart;
  #parts: Parts;
  #active: string;
  /** Son okunan kategori seçimi ve çıktığı kayıt. */
  #layout: { from: ProfilePart["prefs"]; chosen: boolean; key: string; value: Layout } | undefined;
  readonly #deps: Deps;

  constructor({ shared, parts, active, viewer, settings }: Saved, deps: Deps) {
    this.#deps = deps;
    this.#shared = shared ?? { v: 1, profiles: [], settings: {} };
    this.#parts = parts ?? {};
    this.#active = active ?? "";
    if (this.list.length > 0) return;
    // Liste bozulmuş ama kayıtlar duruyor: profiller yeniden adlandırılır.
    const left = Object.keys(this.#parts).filter((id) => PROFILE_ID.test(id));
    left.forEach((id, i) => {
      const now = deps.now();
      this.#shared = { ...this.#shared, profiles: [...this.#shared.profiles, { id, name: this.#numbered(), color: COLORS[i % COLORS.length]!, made: now + i, at: now }] };
    });
    if (left.length === 0) this.#begin();
    if (viewer) this.#parts[this.#active] = { ...this.part, ...viewer };
    if (settings) this.setting(settings);
    this.#save();
  }

  /** Eklenme sırasıyla. */
  get list(): ProfileMark[] {
    return this.#shared.profiles.filter(isLive);
  }

  get full(): boolean {
    return this.list.length >= MAX_PROFILES;
  }

  /** Daha seçilmediyse ilki. */
  get active(): ProfileMark {
    return this.#find(this.#active) ?? this.list[0]!;
  }

  /** Yedekten birden çok profil geldi, hangisinin açılacağı belli değil. */
  get needsChoice(): boolean {
    return !this.#find(this.#active) && this.list.length > 1;
  }

  get part(): ProfilePart {
    return this.#partOf(this.active.id);
  }

  get parts(): { shared: SharedPart; profiles: Parts } {
    return { shared: this.#shared, profiles: Object.fromEntries(this.list.map(({ id }) => [id, this.#partOf(id)])) };
  }

  get settings(): TvSettings {
    const own = <T extends object>(prefs: T, keys: readonly string[]) => Object.entries(prefs).filter(([key]) => keys.includes(key));
    const all = [...own(this.#shared.settings, SHARED), ...own(this.part.prefs, OWN)];
    return Object.fromEntries(all.flatMap(([key, { value }]) => (value === null ? [] : [[key, value]]))) as TvSettings;
  }

  /** Açık profilin kategori seçimi; değişmedikçe aynı nesnedir. */
  get layout(): Layout {
    const { prefs } = this.part;
    const chosen = !this.needsChoice;
    if (this.#layout?.from !== prefs || this.#layout.chosen !== chosen) {
      const value = layoutOf(prefs, chosen);
      const key = canon({ ...value, hidden: [...value.hidden].sort() });
      this.#layout = { from: prefs, chosen, key, value: this.#layout?.key === key ? this.#layout.value : value };
    }
    return this.#layout!.value;
  }

  /** Kategorileri gizler ya da (`on: false`) yeniden gösterir; hepsi tek kayıtta yazılır. */
  hide(ids: readonly string[], on: boolean): void {
    this.#write(Object.fromEntries(ids.map((id) => [`${HIDE}${id}`, on || undefined])));
  }

  /** `manual` verilmezse elle dizilen sıra olduğu gibi kalır. */
  arrange(section: Section, sort: SortMode, manual?: readonly string[]): void {
    this.#write({ [`sort-${section}`]: sort, ...(manual ? { [`manual-${section}`]: manual.slice(0, MAX_ORDER) } : {}) } satisfies { [K in keyof LayoutPrefs]: unknown });
  }

  /** Her ayar kendi yerine yazılır: ortak ya da açık profile. `undefined` ayarı kaldırır. */
  setting(change: { [K in keyof TvSettings]?: TvSettings[K] | undefined }): void {
    this.#write(change);
  }

  #write(change: Record<string, unknown>): void {
    const { part } = this;
    const [shared, prefs]: [Prefs<Record<string, unknown>>, Prefs<Record<string, unknown>>] = [{ ...this.#shared.settings }, { ...part.prefs }];
    for (const [key, value] of Object.entries(change)) {
      const common = SHARED.includes(key);
      if (!common && this.needsChoice) continue;
      const place = common ? shared : prefs;
      place[key] = { value: value ?? null, at: this.#after(place[key]) };
    }
    this.#shared = { ...this.#shared, settings: shared as SharedPart["settings"] };
    this.#parts = { ...this.#parts, [this.active.id]: { ...part, prefs: prefs as ProfilePart["prefs"] } };
    this.#save();
  }

  /** Açık profilin kayıtları değişti. */
  keep(data: ViewerData): void {
    // Kimin izlediği belli değilken başkasının profiline yazılmaz.
    if (this.needsChoice) return;
    this.#parts = { ...this.#parts, [this.active.id]: { ...this.part, ...data } };
    this.#deps.save({ parts: this.#parts });
  }

  add(name: string, color: ProfileColor): ProfileMark | undefined {
    if (this.full) return undefined;
    const now = this.#deps.now();
    const mark: ProfileMark = { id: this.#deps.newId(), name: profileName(name) || this.#numbered(), color, made: now, at: now };
    this.#shared = { ...this.#shared, profiles: [...this.#shared.profiles, mark] };
    this.#changed();
    return mark;
  }

  edit(id: string, name: string, color: ProfileColor): void {
    this.#mark(id, ({ auto: _, ...mark }) => ({ ...mark, name: profileName(name) || mark.name, color }));
    this.#changed();
  }

  /** Son profil silinemez. Silinenin kayıtları kalkar, izi kalır: yedekten geri gelmesin. */
  remove(id: string): boolean {
    if (this.list.length < 2 || !this.#find(id)) return false;
    this.#mark(id, (mark) => ({ ...mark, name: "", gone: true }));
    if (this.#active === id) this.#active = this.list[0]!.id;
    this.#changed();
    return true;
  }

  open(id: string): void {
    if (!this.#find(id)) return;
    this.#active = id;
    this.#changed();
  }

  /** Yedekten okunanlar yereldekilerle birleşir. */
  absorb(shared: SharedPart | undefined, parts: Parts): void {
    const now = this.#deps.now();
    const before = canon([this.parts, this.#active]);
    const merge = (id: string, part: ProfilePart) => (this.#parts = { ...this.#parts, [id]: mergeProfile(this.#partOf(id), part, now) });
    if (shared) {
      const theirs = shared.profiles.filter(isLive);
      const known = new Set(shared.profiles.map(({ id }) => id));
      // Yeni kurulan TV'nin kendiliğinden açtığı profil, yedekteki profilin yerini tutuyordu.
      const strays = theirs.length === 0 ? [] : this.list.filter(({ id, auto }) => auto && !known.has(id));
      const [only, another] = theirs;
      const left = strays.filter(({ id }) => {
        const part = this.#partOf(id);
        if (!another) {
          merge(only!.id, part);
          if (this.#active === id) this.#active = only!.id;
        }
        return another && !isEmpty(part);
      });
      const dropped = new Set(strays.filter((mark) => !left.includes(mark)).map(({ id }) => id));
      const mine = { ...this.#shared, profiles: this.#shared.profiles.filter(({ id }) => !dropped.has(id)) };
      this.#shared = mergeShared(mine, shared, now);
    }
    for (const [id, part] of Object.entries(parts)) if (this.#find(id)) merge(id, part);
    if (this.list.length === 0) this.#begin();
    if (!this.#find(this.#active)) this.#active = this.list.length === 1 ? this.list[0]!.id : "";
    if (canon([this.parts, this.#active]) !== before) this.#changed();
  }

  /** Kendiliğinden oluşan ilk profil. */
  #begin(): void {
    const now = this.#deps.now();
    const id = this.#deps.newId();
    this.#shared = { ...this.#shared, profiles: [...this.#shared.profiles, { id, name: this.#numbered(), color: COLORS[0]!, made: now, at: now, auto: true }] };
    this.#parts = { ...this.#parts, [id]: emptyProfile() };
    this.#active = id;
  }

  /** Yedekten gelen kimlik `constructor` gibi bir ad da olabilir. */
  #partOf(id: string): ProfilePart {
    return Object.hasOwn(this.#parts, id) ? this.#parts[id]! : emptyProfile();
  }

  #find(id: string): ProfileMark | undefined {
    return this.list.find((mark) => mark.id === id);
  }

  #mark(id: string, change: (mark: ProfileMark) => ProfileMark): void {
    this.#shared = { ...this.#shared, profiles: this.#shared.profiles.map((mark) => (mark.id === id ? { ...change(mark), at: this.#after(mark) } : mark)) };
  }

  /** Değişiklik, TV'nin saati geri kalsa da bildiği kaydın sonrasıdır. */
  #after(known: { at: number } | undefined): number {
    return Math.max(this.#deps.now(), (known?.at ?? -1) + 1);
  }

  #numbered(): string {
    const taken = new Set(this.list.map(({ name }) => name));
    let number = 1;
    while (taken.has(`Profil ${number}`)) number++;
    return `Profil ${number}`;
  }

  #changed(): void {
    this.#save();
    this.#deps.onChange();
  }

  #save(): void {
    this.#parts = this.parts.profiles;
    this.#deps.save({ shared: this.#shared, parts: this.#parts, active: this.#active });
  }
}
