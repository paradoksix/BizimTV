import type { Mark, Picked, ProfileColor, ProfileMark, ProfilePart, ProfileSettings, Progress, Section, SharedPart, SharedSettings, Timed } from "./types.ts";

/** Bu uygulamanın bildiği parça biçimi. Yeni alan eklemek onu artırmaz, kaydın biçimi değişirse artar. */
export const VERSION = 1;
/** Silindi izi bu kadar durur; yoksa silinen öteki kopyadan geri gelirdi. */
const GONE_MS = 90 * 86_400_000;
export const LIMITS = { favorites: 1_000, recent: 50, progress: 300, watched: 3_000 } as const;
const MAX_NAME = 200;
export const MAX_PROFILE_NAME = 20;
/** Emoji ortasından kesilmez. */
export const profileName = (name: string): string => [...name.trim()].slice(0, MAX_PROFILE_NAME).join("");
export const COLORS: readonly ProfileColor[] = ["blue", "green", "orange", "red", "purple", "cyan", "pink", "yellow"];

const LISTS = ["favorites", "recent", "progress", "watched"] as const;

type Fields = Record<string, unknown>;

const isFields = (value: unknown): value is Fields => typeof value === "object" && value !== null && !Array.isArray(value);
const fieldsOf = (value: unknown): Fields => (isFields(value) ? value : {});
const short = (value: unknown, max: number): value is string => typeof value === "string" && value.length <= max;
const count = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value) && value >= 0;
const DAY_MS = 86_400_000;
/** Saati çok ileride olan TV'nin kaydı sonsuza dek kazanmasın; küçük fark olağandır. */
const momentOf = (value: unknown, now: number): number | undefined => (count(value) ? (value > now + DAY_MS ? now : value) : undefined);

/** Alan sırasından bağımsız metin; iki kopyanın eş olup olmadığı buradan anlaşılır. */
export function canon(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canon).join(",")}]`;
  if (!isFields(value)) return JSON.stringify(value) ?? "null";
  return `{${Object.keys(value).filter((key) => value[key] !== undefined).sort().map((key) => `${JSON.stringify(key)}:${canon(value[key])}`).join(",")}}`;
}

/** İki kopyanın içeriği eş mi diye bakmak için; aynı anda eklenenlerin sırası TV'den TV'ye değişebilir. */
export function digest(value: unknown): string {
  if (!isFields(value)) return canon(value);
  return canon(Object.fromEntries(Object.entries(value).map(([key, inner]) => [key, Array.isArray(inner) ? inner.map(canon).sort() : inner])));
}

/** Son değişen; aynı andaysa iki TV'de de aynı sonuç çıksın diye metni büyük olan. */
function newer<T extends { at: number }>(a: T | undefined, b: T | undefined): T {
  if (!a || !b) return (a ?? b)!;
  return a.at !== b.at ? (a.at > b.at ? a : b) : canon(a) >= canon(b) ? a : b;
}

// Okuma: yedek bozulmuş, elle değiştirilmiş ya da başka sürümden olabilir. Tanınmayan alan korunur, bozuk kayıt atılır.

function readMark(raw: unknown, now: number): Mark | undefined {
  const mark = fieldsOf(raw);
  const at = momentOf(mark.at, now);
  if (at === undefined || !short(mark.account, 64) || !short(mark.id, 64) || mark.id === "" || typeof mark.name !== "string" || !short(mark.category, 64)) return undefined;
  const { gone, ...rest } = mark;
  return { ...rest, name: mark.name.slice(0, MAX_NAME), at, ...(gone === true ? { gone } : {}) } as Mark;
}

function readChoice(raw: unknown): Picked["audio"] {
  const { order, language } = fieldsOf(raw);
  if (!count(order) || !Number.isInteger(order) || (language !== undefined && !isLanguage(language))) return undefined;
  return { order, ...(language === undefined ? {} : { language: language as string }) };
}

const isLanguage = (value: unknown): boolean => typeof value === "string" && /^[a-z]{2,3}$/.test(value);

function readProgress(raw: unknown, now: number): Progress | undefined {
  const mark = readMark(raw, now);
  const { ms, total, episode, audio, subtitle, ...rest } = fieldsOf(mark);
  if (!mark || !count(ms) || !count(total)) return undefined;
  if (episode !== undefined) {
    // Numara ve uzantı yayın adresine girer.
    const { id, season, episode: no, ext } = fieldsOf(episode);
    if (!short(id, 32) || !/^[a-z0-9]*$/.test(id) || !count(season) || !count(no) || typeof ext !== "string" || !/^[a-z0-9]{2,5}$/.test(ext)) return undefined;
  }
  const [voice, text] = [readChoice(audio), subtitle === null ? null : readChoice(subtitle)];
  return { ...rest, ms, total, ...(episode ? { episode } : {}), ...(voice ? { audio: voice } : {}), ...(text !== undefined ? { subtitle: text } : {}) } as Progress;
}

type Check = (value: unknown) => boolean;

/** Kategorinin kimliği anahtarın parçası da olur. */
const MAX_GROUP_ID = 32;
/** Elle dizilen sırada en çok bu kadar kategori bulunur. */
export const MAX_ORDER = 5_000;
/** Gizlenen kategorilerin anahtarının başı. */
export const HIDE = "hide-";

/** Tanınan ayarın değeri denetlenir; tanınmayan ayar olduğu gibi kalır. */
function readPrefs(raw: unknown, checks: Record<string, Check>, now: number): Record<string, Timed<unknown>> {
  const passes = (key: string, value: unknown): boolean => {
    if (key.startsWith(HIDE)) return key.length > HIDE.length && key.length <= HIDE.length + MAX_GROUP_ID && (value === null || value === true);
    return value === null || !Object.hasOwn(checks, key) || checks[key]!(value);
  };
  return Object.fromEntries(Object.entries(fieldsOf(raw)).flatMap(([key, timed]) => {
    const { value } = fieldsOf(timed);
    const at = momentOf(fieldsOf(timed).at, now);
    return at !== undefined && value !== undefined && passes(key, value) ? [[key, { value, at }]] : [];
  }));
}

const isBoolean: Check = (value) => typeof value === "boolean";
const isSort: Check = (value) => value === "provider" || value === "name" || value === "manual";
const isOrder: Check = (value) => Array.isArray(value) && value.length <= MAX_ORDER && value.every((id) => short(id, MAX_GROUP_ID));
/** Program saati en çok yarım gün kayar. */
const MAX_SHIFT = 720;

const SHARED_CHECKS: Record<keyof SharedSettings, Check> = {
  shape: (value) => value === "auto" || value === "fit" || value === "fill",
  auto: isBoolean,
  lead: count,
  ask: isBoolean,
  buffer: (value) => count(value) && value <= 60,
  shift: (value) => Number.isInteger(value) && Math.abs(value as number) <= MAX_SHIFT,
};
const PROFILE_CHECKS: Record<keyof ProfileSettings | `sort-${Section}` | `manual-${Section}`, Check> = {
  audio: isLanguage,
  subtitle: isLanguage,
  // İçindeki değerleri çizen kod denetler.
  look: (value) => isFields(value) && canon(value).length < 2_000,
  adult: isBoolean,
  "sort-live": isSort,
  "sort-movie": isSort,
  "sort-series": isSort,
  "manual-live": isOrder,
  "manual-movie": isOrder,
  "manual-series": isOrder,
};

const versionOf = ({ v }: Fields): number => (count(v) && v >= 1 ? v : 1);
const all = <T>(raw: unknown, read: (one: unknown) => T | undefined): T[] => (Array.isArray(raw) ? raw.flatMap((one) => read(one) ?? []) : []);

export function readProfile(raw: unknown, now: number): ProfilePart {
  const part = fieldsOf(raw);
  const marks = (value: unknown) => all(value, (one) => readMark(one, now));
  return {
    ...part,
    v: versionOf(part),
    favorites: marks(part.favorites),
    recent: marks(part.recent),
    progress: all(part.progress, (one) => readProgress(one, now)),
    watched: marks(part.watched),
    prefs: readPrefs(part.prefs, PROFILE_CHECKS, now) as ProfilePart["prefs"],
  };
}

/** Yedekteki profil kaydı, silinmişlerle birlikte en çok bu kadar okunur. Her biri ayrı istek demektir. */
const MAX_MARKS = 30;
export const PROFILE_ID = /^[a-z0-9]{1,16}$/;

export function readShared(raw: unknown, now: number): SharedPart {
  const part = fieldsOf(raw);
  const profiles = all(part.profiles, (one): ProfileMark | undefined => {
    const mark = fieldsOf(one);
    const at = momentOf(mark.at, now);
    if (at === undefined || typeof mark.id !== "string" || !PROFILE_ID.test(mark.id) || typeof mark.name !== "string") return undefined;
    const { gone, auto, ...rest } = mark;
    return {
      ...rest,
      id: mark.id,
      name: profileName(mark.name),
      color: COLORS.includes(mark.color as ProfileColor) ? (mark.color as ProfileColor) : COLORS[0]!,
      made: momentOf(mark.made, at) ?? at,
      at,
      ...(gone === true ? { gone } : {}),
      ...(auto === true ? { auto } : {}),
    };
  });
  const newest = new Set(profiles.toSorted((a, b) => b.at - a.at).slice(0, MAX_MARKS));
  return { ...part, v: versionOf(part), profiles: profiles.filter((mark) => newest.has(mark)), settings: readPrefs(part.settings, SHARED_CHECKS, now) as SharedPart["settings"] };
}

// Birleştirme: öğe öğedir, son değişen kazanır. Sıra önemli değildir ve yinelenince sonuç değişmez.

const keyOf = ({ account, id }: Mark): string => `${account}\n${id}`;

function mergeMarks<M extends Mark>(a: M[], b: M[], max: number, now: number): M[] {
  const found = new Map<string, M>();
  for (const mark of [...a, ...b]) found.set(keyOf(mark), newer(found.get(keyOf(mark)), mark));
  const ordered = [...found.values()].sort((one, other) => one.at - other.at || (keyOf(one) < keyOf(other) ? -1 : 1));
  return fresh(ordered, max, now);
}

/** Süresi dolan izler ve sınırı aşan en eskiler düşer; izler ayrı sayılır, kayıtların yerini almaz. */
export function fresh<M extends Mark>(marks: M[], max: number, now: number): M[] {
  const recent = marks.filter(({ gone, at }) => !gone || now - at <= GONE_MS);
  // Aynı anda değişenlerden sonra eklenen yenidir.
  const newest = [...recent].reverse().sort((a, b) => b.at - a.at);
  const kept = (gone: boolean) => new Set(newest.filter((mark) => Boolean(mark.gone) === gone).slice(0, max));
  const [live, traces] = [kept(false), kept(true)];
  return recent.filter((mark) => live.has(mark) || traces.has(mark));
}

/** Yeniden gösterilen kategorinin izi de süresi dolunca düşer; yoksa her gizleyip gösterme süresiz bir kayıt bırakırdı. */
function mergePrefs<P extends object>(a: P, b: P, now: number): P {
  const [left, right] = [a, b] as [Record<string, Timed<unknown>>, Record<string, Timed<unknown>>];
  const merged = [...new Set([...Object.keys(left), ...Object.keys(right)])].sort().map((key) => [key, newer(left[key], right[key])] as const);
  return Object.fromEntries(merged.filter(([key, { value, at }]) => !key.startsWith(HIDE) || value !== null || now - at <= GONE_MS)) as P;
}

/** Bu sürümün tanımadığı alanlar; ikisinde de varsa iki TV'de aynı olan seçilir. */
function strangers(a: object, b: object): Fields {
  const [left, right] = [a as Fields, b as Fields];
  return Object.fromEntries(Object.keys({ ...left, ...right }).sort().map((key) => [key, canon(left[key]) >= canon(right[key]) && left[key] !== undefined ? left[key] : (right[key] ?? left[key])]));
}

export function mergeProfile(a: ProfilePart, b: ProfilePart, now: number): ProfilePart {
  const lists = Object.fromEntries(LISTS.map((list) => [list, mergeMarks<Mark>(a[list], b[list], LIMITS[list], now)])) as unknown as Pick<ProfilePart, (typeof LISTS)[number]>;
  return { ...strangers(a, b), ...lists, v: Math.max(a.v, b.v), prefs: mergePrefs(a.prefs, b.prefs, now) };
}

export function mergeShared(a: SharedPart, b: SharedPart, now: number): SharedPart {
  const found = new Map<string, ProfileMark>();
  for (const mark of [...a.profiles, ...b.profiles]) {
    const known = found.get(mark.id);
    found.set(mark.id, { ...newer(known, mark), made: Math.min(known?.made ?? mark.made, mark.made) });
  }
  const profiles = [...found.values()]
    .filter(({ gone, at }) => !gone || now - at <= GONE_MS)
    .sort((one, other) => one.made - other.made || (one.id < other.id ? -1 : 1));
  return { ...strangers(a, b), v: Math.max(a.v, b.v), profiles, settings: mergePrefs(a.settings, b.settings, now) };
}

export const emptyProfile = (): ProfilePart => ({ v: 1, favorites: [], recent: [], progress: [], watched: [], prefs: {} });

export const isEmpty = (part: ProfilePart): boolean => LISTS.every((list) => part[list].every(({ gone }) => gone)) && Object.keys(part.prefs).length === 0;

const encoder = new TextEncoder();
const bytes = (value: unknown): number => encoder.encode(JSON.stringify(value)).byteLength;

/** Sunucunun parça sınırına sığdırır: önce en eski silindi izleri, sonra en eski izlendi işaretleri, en son son izlenenler düşer. */
export function fit(part: ProfilePart, maxBytes: number): ProfilePart {
  let over = bytes(part) - maxBytes;
  if (over <= 0) return part;
  const oldest = (marks: readonly Mark[]) => [...marks].sort((a, b) => a.at - b.at);
  const order = [
    ...oldest(LISTS.flatMap((list) => part[list].filter(({ gone }) => gone))),
    ...oldest(part.watched.filter(({ gone }) => !gone)),
    ...oldest(part.recent.filter(({ gone }) => !gone)),
  ];
  const dropped = new Set<Mark>();
  for (const mark of order) {
    if (over <= 0) break;
    dropped.add(mark);
    over -= bytes(mark);
  }
  const lists = Object.fromEntries(LISTS.map((list) => [list, part[list].filter((mark) => !dropped.has(mark))]));
  return { ...part, ...lists };
}
