import { beforeEach, expect, test } from "vitest";
import type { Episode } from "../../src/core/library.ts";
import type { Category, Channel, Shelf, Source, Title, XtreamSource } from "../../src/core/types.ts";
import { emptyProfile, mergeProfile, readProfile } from "../src/merge.ts";
import type { Mark, ProfilePart, ViewerData } from "../src/types.ts";
import { accountTag, nextEpisode, resumePoint, Viewer } from "../src/viewer.ts";

const DAY = 86_400_000;
const source: XtreamSource = { kind: "xtream", base: "http://panel.example:8080", username: "kullanici", password: "parola" };
const other: XtreamSource = { ...source, base: "http://baska.example" };
const ch = (no: number, name: string): Channel => ({ id: `x${no}`, name, no });
const cat = (id: string, ...channels: Channel[]): Category => ({ id, name: id, adult: false, channels });

let now: number;
let saved: ViewerData | undefined;
let changes: number;
/** Yetişkin kategorileri açık. */
let adult: boolean;
let viewer: Viewer;
function start(data?: ViewerData): Viewer {
  return (viewer = new Viewer(data, { now: () => now, adult: () => adult, save: (next) => (saved = structuredClone(next)), onChange: () => changes++ }));
}
beforeEach(() => {
  now = 1_000 * DAY;
  [saved, changes, adult] = [undefined, 0, false];
  start();
});

const HABER = [ch(1, "Haber A"), ch(2, "Haber B")];
const SPOR = [ch(3, "Spor A"), ch(4, "Spor B")];
const bind = (shown: Category[], adult: Category[] = [], from: Source = source, hidden: Category[] = []) => viewer.bind(from, shown, hidden, adult);
/** Haber B favoriyken listenin yeni hâli. */
function after(shown: Category[], adult: Category[] = [], from: Source = source) {
  bind([cat("haber", ...HABER), cat("spor", ...SPOR)]);
  viewer.toggle(HABER[1]!);
  const before = structuredClone(saved);
  bind(shown, adult, from);
  return { list: viewer.favorites, kept: JSON.stringify(saved) === JSON.stringify(before) };
}

test("favori eklenir, çıkarılır; eklenme sırasıyla durur", () => {
  bind([cat("haber", ...HABER), cat("spor", ...SPOR)]);
  expect(viewer.toggle(SPOR[0]!)).toBe(true);
  now += 1;
  viewer.toggle(HABER[0]!);
  expect(viewer.favorites).toEqual([{ name: "Spor A", channel: SPOR[0] }, { name: "Haber A", channel: HABER[0] }]);
  expect([viewer.isFavorite(SPOR[0]!), viewer.isFavorite(SPOR[1]!), changes]).toEqual([true, false, 2]);
  expect(viewer.toggle(SPOR[0]!)).toBe(false);
  expect([viewer.favorites.map(({ name }) => name), viewer.isFavorite(SPOR[0]!)]).toEqual([["Haber A"], false]);
});

test("kimlik: numara ve ad tutuyorsa odur, kategori değişmiş olsa da", () => {
  const moved = ch(2, "HABER B");
  expect(after([cat("yeni", moved)])).toEqual({ list: [{ name: "HABER B", channel: moved }], kept: true });
});

test("kimlik: numara başka kanala verilmişse aynı ad ve kategorideki tek kanaldır", () => {
  const same = ch(9, "Haber B");
  expect(after([cat("haber", ch(2, "Belgesel"), same), cat("spor", ch(7, "Haber B"))])).toEqual({ list: [{ name: "Haber B", channel: same }], kept: true });
});

test("kimlik: aynı adda iki kanal varsa numara geçerlidir", () => {
  const numbered = ch(2, "Belgesel");
  expect(after([cat("haber", numbered, ch(8, "Haber B"), ch(9, "Haber B"))]).list).toEqual([{ name: "Belgesel", channel: numbered }]);
});

test("kimlik: ad değişmiş, numara aynı", () => {
  const renamed = ch(2, "Haber B HD");
  expect(after([cat("haber", HABER[0]!, renamed)]).list).toEqual([{ name: "Haber B HD", channel: renamed }]);
});

test("kimlik: hiçbiri yoksa kayıt durur, liste düzelince kanal geri gelir", () => {
  expect(after([cat("haber", HABER[0]!)])).toEqual({ list: [{ name: "Haber B" }], kept: true });
  bind([cat("haber", ...HABER)]);
  expect(viewer.favorites).toEqual([{ name: "Haber B", channel: HABER[1] }]);
});

test("listede olmayan kayıt da çıkarılabilir", () => {
  after([cat("haber", HABER[0]!)]);
  viewer.remove(viewer.favorites[0]!);
  expect([viewer.favorites, saved!.favorites]).toMatchObject([[], [{ id: "x2", gone: true }]]);
  bind([cat("haber", ...HABER)]);
  viewer.watched(HABER[0]!);
  viewer.watched(HABER[1]!);
  bind([cat("haber", HABER[0]!)]);
  viewer.remove(viewer.recent[0]!);
  expect(viewer.recent.map(({ name }) => name)).toEqual(["Haber A"]);
});

test("kimlik: hesap değişmişse numaraya bakılmaz, yalnızca ad ve kategori", () => {
  const same = ch(77, "Haber B");
  expect(after([cat("haber", ch(2, "Belgesel"), same)], [], other).list).toEqual([{ name: "Haber B", channel: same }]);
  start();
  expect(after([cat("haber", ch(2, "Belgesel"))], [], other).list).toEqual([{ name: "Haber B" }]);
});

test("kapalı yetişkin kategorisine geçen favori görünmez, kaydı kalır", () => {
  const { list, kept } = after([cat("haber", HABER[0]!)], [cat("gizli", HABER[1]!)]);
  expect([list, kept, viewer.isFavorite(HABER[1]!)]).toEqual([[], true, true]);
  viewer.watched(HABER[1]!);
  expect(viewer.recent).toEqual([]);
});

test("çıkarılan favori silindi izi bırakır, 90 gün sonra düşer; geri eklenince iz kalkar", () => {
  bind([cat("haber", ...HABER)]);
  viewer.toggle(HABER[0]!);
  now += DAY;
  viewer.toggle(HABER[0]!);
  expect(saved!.favorites).toMatchObject([{ id: "x1", gone: true, at: now }]);
  now += DAY;
  viewer.toggle(HABER[0]!);
  expect(saved!.favorites).toHaveLength(1);
  expect(saved!.favorites[0]).toMatchObject({ id: "x1", at: now });
  expect(saved!.favorites[0]).not.toHaveProperty("gone");
  now += 1;
  viewer.toggle(HABER[0]!);
  now += 89 * DAY;
  viewer.toggle(HABER[1]!);
  expect(saved!.favorites.map(({ id }) => id)).toEqual(["x1", "x2"]);
  now += DAY + 1;
  viewer.toggle(HABER[1]!);
  expect(saved!.favorites.map(({ id }) => id)).toEqual(["x2"]);
});

test("son izlenenler: en yenisi başta, yinelenmez, en çok 50", () => {
  const many = Array.from({ length: 60 }, (_, i) => ch(i + 1, `Kanal ${i + 1}`));
  bind([cat("haber", ...many)]);
  for (const channel of many) {
    now += 1;
    viewer.watched(channel);
  }
  now += 1;
  viewer.watched(many[20]!);
  expect(viewer.recent.map(({ channel }) => channel!.no).slice(0, 3)).toEqual([21, 60, 59]);
  expect([viewer.recent.length, saved!.recent.length]).toEqual([50, 50]);
  expect(viewer.recent.some(({ channel }) => channel!.no === 10)).toBe(false);
});

test("en çok 1.000 favori; taşınca en eskisi düşer, silindi izleri sayılmaz", () => {
  const many = Array.from({ length: 1_002 }, (_, i) => ch(i + 1, `Kanal ${i + 1}`));
  bind([cat("haber", ...many)]);
  for (const channel of many.slice(0, 1_000)) {
    now += 1;
    viewer.toggle(channel);
  }
  viewer.toggle(many[0]!); // çıkarıldı
  viewer.toggle(many[1_000]!);
  expect([viewer.favorites.length, viewer.favorites[0]!.name]).toEqual([1_000, "Kanal 2"]);
  now += 1;
  viewer.toggle(many[1_001]!);
  expect([viewer.favorites.length, viewer.favorites[0]!.name, viewer.favorites.at(-1)!.name]).toEqual([1_000, "Kanal 3", "Kanal 1002"]);
});

test("kayıttan açılır", () => {
  bind([cat("haber", ...HABER)]);
  viewer.toggle(HABER[1]!);
  viewer.watched(HABER[0]!);
  start(saved);
  bind([cat("haber", ...HABER)]);
  expect([viewer.favorites, viewer.recent]).toEqual([[{ name: "Haber B", channel: HABER[1] }], [{ name: "Haber A", channel: HABER[0] }]]);
});

test("kayıtta şifre, kullanıcı adı ve sunucu yoktur; özet hesaba göre değişir", () => {
  bind([cat("haber", ...HABER)]);
  viewer.toggle(HABER[0]!);
  viewer.watched(HABER[0]!);
  expect(JSON.stringify(saved)).not.toMatch(/panel|example|kullanici|parola/);
  const mark: Mark = saved!.favorites[0]!;
  expect(mark).toEqual({ account: accountTag(source), id: "x1", name: "Haber A", category: "haber", at: now });
  const tags = [source, other, { ...source, username: "baska" }].map(accountTag);
  expect(new Set(tags).size).toBe(3);
  expect(accountTag({ ...source, password: "yeni" })).toBe(tags[0]);
  const m3u = (url: string) => accountTag({ kind: "m3u", url });
  expect(m3u("http://liste.example/a?token=1")).toBe(m3u("http://liste.example/a?token=2"));
  // M3U adresinin yolunda ve başında da şifre bulunabilir; yalnızca sunucunun adı girer
  expect(m3u("http://kullanici:parola@liste.example/playlist/kullanici/parola/m3u")).toBe(m3u("http://liste.example/a"));
  expect(m3u("http://liste.example/a")).not.toBe(m3u("http://baska.example/a"));
});

// Filmler ve diziler

const MIN = 60_000;
const film = (no: number, name: string): Title => ({ id: `f${no}`, name, ext: "mkv", added: no });
const series = (no: number, name: string): Title => ({ id: `d${no}`, name, added: no });
const shelf = (id: string, ...titles: Title[]): Shelf => ({ id, name: id, adult: false, kind: titles[0]?.id.startsWith("d") ? "series" : "movie", titles });
const FILMS = [film(1, "Film A"), film(2, "Film B")];
const DIZI = series(7, "Dizi A");
const EP = { id: "99", season: 1, episode: 2, ext: "mp4" };
function bindAll(shown: Shelf[] = [shelf("fyerli", ...FILMS), shelf("dyerli", DIZI)], adult: Shelf[] = [], from: Source = source, hidden: Shelf[] = []): void {
  viewer.bind(from, [cat("haber", ...HABER)], [], []);
  viewer.bindTitles(shown, hidden, adult);
}
const continuing = () => viewer.continuing.map(({ name, title, progress }) => [name, title?.id, progress.ms / MIN]);

test("film ve dizi favorileri kanallardan ayrı listelenir", () => {
  bindAll();
  expect([viewer.toggleTitle(FILMS[1]!), viewer.toggleTitle(DIZI), viewer.toggle(HABER[0]!)]).toEqual([true, true, true]);
  expect(viewer.favoriteTitles("movie")).toEqual([{ name: "Film B", title: FILMS[1], kind: "movie" }]);
  expect(viewer.favoriteTitles("series")).toEqual([{ name: "Dizi A", title: DIZI, kind: "series" }]);
  expect(viewer.favorites.map(({ name }) => name)).toEqual(["Haber A"]);
  expect([viewer.isFavoriteTitle(FILMS[1]!), viewer.isFavoriteTitle(FILMS[0]!)]).toEqual([true, false]);
  expect([viewer.toggleTitle(FILMS[1]!), viewer.favoriteTitles("movie"), viewer.isFavoriteTitle(FILMS[1]!)]).toEqual([false, [], false]);
});

test("numarası aynı kanal, film ve dizi birbirine karışmaz", () => {
  const [a, b, c] = [ch(12, "Aynı"), film(12, "Aynı"), series(12, "Aynı")];
  viewer.bind(source, [cat("k", a)], [], []);
  viewer.bindTitles([shelf("k", b), shelf("kd", c)], [], []);
  viewer.toggleTitle(b);
  viewer.saveProgress(c, 5 * MIN, 50 * MIN, EP);
  viewer.markWatched("f12", "Aynı", true);
  expect([viewer.isFavorite(a), viewer.isFavoriteTitle(b), viewer.isFavoriteTitle(c)]).toEqual([false, true, false]);
  expect([viewer.favorites, viewer.progressOf(b), viewer.progressOf(c)?.ms]).toEqual([[], undefined, 5 * MIN]);
  expect([viewer.isWatched("f12"), viewer.isWatched("d12"), viewer.isWatched("x12")]).toEqual([true, false, false]);
});

test.each<[string, Shelf[], string | undefined]>([
  ["numara ve ad tutuyorsa odur", [shelf("yeni", film(2, "FİLM B"))], "f2"],
  ["numara başkasına verilmişse aynı raftaki tek adaş", [shelf("fyerli", film(2, "Başka"), film(9, "Film B"))], "f9"],
  ["iki adaş varsa numara geçerlidir", [shelf("fyerli", film(2, "Başka"), film(8, "Film B"), film(9, "Film B"))], "f2"],
  ["ad değişmiş", [shelf("fyerli", film(2, "Film B 4K"))], "f2"],
  ["hiçbiri yoksa kayıt durur", [shelf("fyerli", FILMS[0]!)], undefined],
])("film kimliği: %s", (_, shelves, id) => {
  bindAll();
  viewer.toggleTitle(FILMS[1]!);
  viewer.saveProgress(FILMS[1]!, 10 * MIN, 100 * MIN);
  const before = JSON.stringify(saved);
  bindAll(shelves);
  expect([viewer.favoriteTitles("movie")[0]!.title?.id, viewer.continuing[0]!.title?.id, JSON.stringify(saved) === before]).toEqual([id, id, true]);
  if (id) expect(viewer.progressOf(shelves[0]!.titles.find((title) => title.id === id)!)?.ms).toBe(10 * MIN);
  else expect(viewer.continuing[0]!.name).toBe("Film B");
});

test("film kimliği: hesap değişmişse numaraya bakılmaz", () => {
  bindAll();
  viewer.saveProgress(FILMS[1]!, 10 * MIN, 100 * MIN);
  bindAll([shelf("fyerli", film(2, "Başka"))], [], other);
  expect(viewer.continuing[0]!.title).toBeUndefined();
  bindAll([shelf("fyerli", film(2, "Başka"), film(5, "Film B"))], [], other);
  expect(viewer.continuing[0]!.title?.id).toBe("f5");
});

test("rafı gizlenen film görünmez, kaydı durur", () => {
  bindAll();
  viewer.toggleTitle(FILMS[1]!);
  viewer.saveProgress(FILMS[1]!, 10 * MIN, 100 * MIN);
  const before = JSON.stringify(saved);
  bindAll([shelf("fyerli", FILMS[0]!)], [shelf("fgizli", FILMS[1]!)]);
  expect([viewer.continuing, viewer.favoriteTitles("movie"), JSON.stringify(saved) === before]).toEqual([[], [], true]);
  bindAll();
  expect(continuing()).toEqual([["Film B", "f2", 10]]);
});

test("kalınan yer: 60 saniyeden önce kayıt açılmaz, en yenisi başta", () => {
  bindAll();
  viewer.saveProgress(FILMS[0]!, MIN - 1, 100 * MIN);
  expect([viewer.continuing, saved]).toEqual([[], undefined]);
  viewer.saveProgress(FILMS[0]!, MIN, 100 * MIN);
  now += 1;
  viewer.saveProgress(DIZI, 5 * MIN, 50 * MIN, EP);
  expect(continuing()).toEqual([["Dizi A", "d7", 5], ["Film A", "f1", 1]]);
  now += 1;
  viewer.saveProgress(FILMS[0]!, 20 * MIN, 100 * MIN);
  expect(continuing()).toEqual([["Film A", "f1", 20], ["Dizi A", "d7", 5]]);
  expect(viewer.progressOf(DIZI)).toMatchObject({ ms: 5 * MIN, total: 50 * MIN, episode: EP });
  expect(saved!.progress).toHaveLength(2);
});

test("film %95'te izlenmiş sayılır ve devam edilenlerden düşer; baştan açılınca geri girer", () => {
  bindAll();
  viewer.saveProgress(FILMS[0]!, 94 * MIN, 100 * MIN);
  expect([continuing().length, viewer.isWatched("f1")]).toEqual([1, false]);
  viewer.saveProgress(FILMS[0]!, 95 * MIN, 100 * MIN);
  expect([viewer.continuing, viewer.isWatched("f1"), viewer.progressOf(FILMS[0]!)]).toEqual([[], true, undefined]);
  // Öteki TV'nin yedeğinden geri gelmesin diye silindi izi kalır
  expect(saved!.progress).toMatchObject([{ id: "f1", gone: true }]);
  viewer.saveProgress(FILMS[0]!, 2 * MIN, 100 * MIN);
  expect([continuing(), viewer.isWatched("f1")]).toEqual([[["Film A", "f1", 2]], true]);
  // Süresi bilinmeyen film izlenmiş sayılmaz
  viewer.saveProgress(FILMS[1]!, 500 * MIN, 0);
  expect([viewer.isWatched("f2"), viewer.progressOf(FILMS[1]!)?.ms]).toEqual([false, 500 * MIN]);
});

test("biten bölüm izlendi olur, dizinin kaydı sıradaki bölüm için durur; son bölümde listeden çıkar", () => {
  bindAll();
  viewer.saveProgress(DIZI, 48 * MIN, 50 * MIN, EP);
  expect([viewer.isWatched("d7-99"), viewer.isWatched("d7"), viewer.progressOf(DIZI)?.episode]).toEqual([true, false, EP]);
  expect(viewer.continuing).toHaveLength(1);
  viewer.finish(DIZI);
  expect([viewer.continuing, viewer.progressOf(DIZI)?.episode]).toEqual([[], EP]);
  // Kaldığı yerden başka bölüm izlenince yine girer
  viewer.saveProgress(DIZI, 2 * MIN, 50 * MIN, { ...EP, id: "100", episode: 3 });
  expect([continuing(), viewer.progressOf(DIZI)?.episode?.id]).toEqual([[["Dizi A", "d7", 2]], "100"]);
});

test("son bölümü biten dizi, sağlayıcı yeni bölüm ekleyince devam edilenlere döner", () => {
  bindAll();
  viewer.saveProgress(DIZI, 48 * MIN, 50 * MIN, EP);
  viewer.finish(DIZI);
  const finished = now;
  now += DAY;
  // Sağlayıcının saati saniyedir
  const listed = (added: number) => bindAll([shelf("fyerli", ...FILMS), shelf("dyerli", { ...DIZI, added })]);
  for (const added of [0, 7, finished / 1_000 - 60, finished / 1_000]) {
    listed(added);
    expect(viewer.continuing).toEqual([]);
  }
  // Saniye yerine milisaniye ya da uzak bir tarih gönderen sağlayıcıda dizi listede takılı kalmaz
  for (const added of [finished, now / 1_000 + 60]) {
    listed(added);
    expect(viewer.continuing).toEqual([]);
  }
  listed(finished / 1_000 + 60);
  expect([continuing(), viewer.continuing[0]!.progress.over]).toEqual([[["Dizi A", "d7", 48]], true]);
  // Yeni bölümü yokmuş: bir sonraki değişikliğe kadar yine çıkar
  viewer.finish(DIZI);
  expect(viewer.continuing).toEqual([]);
  // Listeden kalkan dizinin yeni bölümü de bilinmez
  bindAll([shelf("fyerli", ...FILMS)]);
  expect(viewer.continuing).toEqual([]);
});

test("izlendi elle değişir; filmi devam edilenlerden çıkarır", () => {
  bindAll();
  viewer.saveProgress(FILMS[0]!, 20 * MIN, 100 * MIN);
  viewer.markWatched("f1", "Film A", true);
  viewer.markWatched("d7-5", "Dizi A", true);
  expect([viewer.isWatched("f1"), viewer.isWatched("d7-5"), viewer.continuing]).toEqual([true, true, []]);
  viewer.markWatched("f1", "Film A", false);
  expect([viewer.isWatched("f1"), viewer.isWatched("d7-5")]).toEqual([false, true]);
  // Numarası değişen film izlendi kalır
  viewer.markWatched("f2", "Film B", true);
  bindAll([shelf("fyerli", film(2, "Başka"), film(9, "Film B"))]);
  expect([viewer.isWatched("f9"), viewer.isWatched("f2")]).toEqual([true, false]);
  bindAll([], [], other);
  expect(viewer.isWatched("d7-5")).toBe(false);
});

test("en çok 300 kalınan yer ve 3.000 izlendi; taşınca en eskisi düşer", () => {
  const many = Array.from({ length: 302 }, (_, i) => film(i + 1, `Film ${i + 1}`));
  bindAll([shelf("fyerli", ...many)]);
  for (const title of many) {
    now += 1;
    viewer.saveProgress(title, 5 * MIN, 100 * MIN);
  }
  expect([viewer.continuing.length, viewer.continuing.at(-1)!.name]).toEqual([300, "Film 3"]);
  const old = { account: accountTag(source), name: "Dizi A", category: "" };
  start({ favorites: [], recent: [], watched: Array.from({ length: 3_000 }, (_, i) => ({ ...old, id: `d7-${i}`, at: now + i })) });
  bindAll();
  now += 5_000;
  viewer.markWatched("d7-9000", "Dizi A", true);
  expect([saved!.watched!.length, viewer.isWatched("d7-0"), viewer.isWatched("d7-1"), viewer.isWatched("d7-9000")]).toEqual([3_000, false, true, true]);
});

test("film alanları olmayan eski kayıt açılır, kanalları durur", () => {
  bindAll();
  viewer.toggle(HABER[0]!);
  const { favorites, recent } = saved!;
  start({ favorites, recent });
  bindAll();
  expect([viewer.continuing, viewer.isWatched("f1"), viewer.favorites.length]).toEqual([[], false, 1]);
  viewer.saveProgress(FILMS[0]!, 5 * MIN, 100 * MIN);
  start(saved);
  bindAll();
  expect([continuing(), viewer.favorites.length]).toEqual([[["Film A", "f1", 5]], 1]);
});

test("listede olmayan film favorilerden ve devam edilenlerden çıkarılabilir", () => {
  bindAll();
  viewer.toggleTitle(FILMS[1]!);
  viewer.saveProgress(FILMS[1]!, 5 * MIN, 100 * MIN);
  bindAll([shelf("fyerli", FILMS[0]!)]);
  viewer.remove(viewer.favoriteTitles("movie")[0]!);
  viewer.remove(viewer.continuing[0]!);
  bindAll();
  expect([viewer.favoriteTitles("movie"), viewer.continuing]).toEqual([[], []]);
});

const ep = (id: string, season: number, episode: number): Episode => ({ id, season, episode, title: "", ext: "mp4" });

test("sıradaki bölüm: sıra numarayladır, sezon sonundan sonrakine geçer, sonda yoktur", () => {
  const all = [ep("21", 2, 1), ep("12", 1, 2), ep("22", 2, 2), ep("11", 1, 1)];
  const after = (id: string) => nextEpisode(all, { ...all.find((one) => one.id === id)! })?.id;
  expect(["11", "12", "21", "22"].map(after)).toEqual(["12", "21", "22", undefined]);
  // Aynı bölümün ikinci dosyası sıradaki sayılmaz
  expect(nextEpisode([...all, ep("11b", 1, 1)], all[3]!)?.id).toBe("12");
});

test("sıradaki bölüm: dosya numarası değişmişse sezon ve bölümle bulunur, o da yoksa yoktur", () => {
  const renumbered = [ep("901", 1, 1), ep("902", 1, 2), ep("903", 1, 3)];
  expect(nextEpisode(renumbered, EP)?.id).toBe("903");
  expect(nextEpisode([ep("801", 3, 1), ep("802", 3, 2)], EP)).toBeUndefined();
  expect(nextEpisode([], EP)).toBeUndefined();
});

test("devam: kalınan bölüm kaldığı yerden, bitmişse sıradaki baştan", () => {
  const all = [ep("11", 1, 1), ep("99", 1, 2), ep("13", 1, 3)];
  const at = (ms: number, episode = EP) => {
    const point = resumePoint(all, { ms: ms * MIN, total: 50 * MIN, episode });
    return point && [point.episode.id, point.from / MIN];
  };
  expect([at(20), at(48), at(48, { ...EP, id: "13", episode: 3 })]).toEqual([["99", 20], ["13", 0], undefined]);
  // Bölüm artık yoksa yanlışı açılmaz
  expect(at(20, { ...EP, id: "500", season: 4 })).toBeUndefined();
  expect(resumePoint(all, { ms: 1, total: 2 })).toBeUndefined();
});

test("başka hesapta kalınan bölümün dosya numarası geçmez; sezon ve bölümle bulunur", () => {
  bindAll();
  viewer.saveProgress(DIZI, 20 * MIN, 50 * MIN, EP);
  expect(viewer.progressOf(DIZI)!.episode!.id).toBe("99");
  const theirs = series(70, "Dizi A");
  bindAll([shelf("dyerli", theirs)], [], other);
  for (const progress of [viewer.progressOf(theirs)!, viewer.continuing[0]!.progress]) {
    expect(progress.episode).toEqual({ ...EP, id: "" });
    // 99 numarası orada başka bölümdür
    expect(resumePoint([ep("99", 4, 9), ep("5", 1, 2)], progress)?.episode.id).toBe("5");
  }
  bindAll();
  expect(viewer.progressOf(DIZI)!.episode!.id).toBe("99");
});

test("seçilen ses ve altyazı filmle birlikte saklanır; kapatılan altyazı da", () => {
  bindAll();
  viewer.saveProgress(FILMS[0]!, 5 * MIN, 100 * MIN, undefined, { audio: { order: 1, language: "tr" }, subtitle: null });
  viewer.saveProgress(DIZI, 5 * MIN, 50 * MIN, EP, { subtitle: { order: 2 } });
  start(saved);
  bindAll();
  expect(viewer.progressOf(FILMS[0]!)).toMatchObject({ audio: { order: 1, language: "tr" }, subtitle: null });
  expect(viewer.progressOf(DIZI)).toMatchObject({ episode: EP, subtitle: { order: 2 } });
  expect(viewer.progressOf(DIZI)).not.toHaveProperty("audio");
});

test("son izlenenlerden çıkarılan iz bırakır; yedekten geri gelmez", () => {
  bindAll();
  viewer.watched(HABER[0]!);
  viewer.remove(viewer.recent[0]!);
  expect([viewer.recent, saved!.recent]).toMatchObject([[], [{ id: "x1", gone: true }]]);
  viewer.watched(HABER[0]!);
  expect([viewer.recent.length, saved!.recent.length]).toEqual([1, 1]);
});

test("saat geri gitse de silme izi kayıttan yenidir", () => {
  bindAll();
  viewer.toggle(HABER[0]!);
  const { at } = saved!.favorites[0]!;
  now = 5;
  viewer.toggle(HABER[0]!);
  expect(saved!.favorites[0]).toMatchObject({ gone: true, at: at + 1 });
});

test("başka profilin kayıtları yüklenince liste ona göre kurulur", () => {
  bindAll();
  viewer.toggle(HABER[0]!);
  const first = saved!;
  viewer.load({ favorites: [], recent: [] });
  expect([viewer.favorites, viewer.isFavorite(HABER[0]!)]).toEqual([[], false]);
  viewer.load(first);
  expect([viewer.favorites.length, viewer.isFavorite(HABER[0]!)]).toEqual([1, true]);
});

test("numarası değişen kaydın eskisi iz bırakır; öteki kopyadan ikinci kez gelmez", () => {
  const FILM: Title = { id: "f1", name: "Film Bir", added: 1 };
  const shelf = (...titles: Title[]): Shelf[] => [{ id: "k1", name: "k1", titles } as Shelf];
  viewer.bindTitles(shelf(FILM), [], []);
  viewer.saveProgress(FILM, 600_000, 6_000_000);
  const old = { ...emptyProfile(), ...structuredClone(saved!) } as ProfilePart;
  now += DAY;
  viewer.bindTitles(shelf({ ...FILM, id: "f7" }), [], []);
  viewer.saveProgress({ ...FILM, id: "f7" }, 1_200_000, 6_000_000);
  expect(viewer.continuing.map(({ progress }) => progress.ms)).toEqual([1_200_000]);
  const back = mergeProfile({ ...emptyProfile(), ...structuredClone(saved!) } as ProfilePart, old, now);
  viewer.load(back);
  expect(viewer.continuing.map(({ progress }) => progress.ms)).toEqual([1_200_000]);
});

test("saati geri TV'de yeniden eklenen favori eski silme izinden yenidir", () => {
  bindAll();
  viewer.toggle(HABER[0]!);
  viewer.toggle(HABER[0]!);
  const trace = saved!.favorites[0]!.at;
  now -= 3_600_000;
  viewer.toggle(HABER[0]!);
  expect(saved!.favorites).toMatchObject([{ id: "x1", at: trace + 1 }]);
  expect(saved!.favorites[0]).not.toHaveProperty("gone");
});

test("kullanıcının gizlediği kategoride favori ve yarım kalan görünür, son izlenen görünmez", () => {
  bindAll();
  viewer.toggle(HABER[0]!);
  viewer.watched(HABER[0]!);
  viewer.watched(HABER[1]!);
  viewer.toggleTitle(FILMS[0]!);
  viewer.saveProgress(FILMS[1]!, 5 * MIN, 50 * MIN);
  const all = () => [viewer.favorites, viewer.favoriteTitles("movie"), viewer.continuing, viewer.recent].map((list) => list.map(({ name }) => name).join(" "));
  expect(all()).toEqual(["Haber A", "Film A", "Film B", "Haber B Haber A"]);
  const [kategori, raf] = [cat("haber", ...HABER), shelf("fyerli", ...FILMS)];
  bind([], [], source, [kategori]);
  viewer.bindTitles([shelf("dyerli", DIZI)], [raf], []);
  expect(all()).toEqual(["Haber A", "Film A", "Film B", ""]);
  // Yarım kalan yine "devam et"tedir, favori yine işaretlidir
  expect([viewer.latest?.entry?.name, viewer.isFavorite(HABER[0]!), viewer.progressOf(FILMS[1]!)?.ms]).toEqual(["Film B", true, 5 * MIN]);
  // Yetişkin kategorisi kapalıyken hiçbiri görünmez, kaydı durur
  bind([], [kategori]);
  viewer.bindTitles([shelf("dyerli", DIZI)], [], [raf]);
  expect([all(), viewer.latest]).toEqual([["", "", "", ""], undefined]);
  bind([kategori]);
  viewer.bindTitles([raf], [], []);
  expect(all()).toEqual(["Haber A", "Film A", "Film B", "Haber B Haber A"]);
});

/** Yetişkinler açıkken favori yapılan, izlenen ve yarım bırakılan. */
function grown(): void {
  adult = true;
  bind([cat("haber", ...HABER), { ...cat("gece", SPOR[0]!), adult: true }]);
  viewer.bindTitles([shelf("fyerli", FILMS[0]!), { ...shelf("fgece", FILMS[1]!), adult: true }], [], []);
  viewer.toggle(SPOR[0]!);
  viewer.toggle(HABER[0]!);
  viewer.watched(SPOR[0]!);
  viewer.toggleTitle(FILMS[1]!);
  viewer.saveProgress(FILMS[1]!, 5 * MIN, 50 * MIN);
}
const everything = () => [viewer.favorites, viewer.recent, viewer.favoriteTitles("movie"), viewer.continuing].map((list) => list.map(({ name }) => name).join(" "));

test("yetişkinler kapanınca kayıtları, listede bulunmasalar da görünmez", () => {
  grown();
  expect(everything()).toEqual(["Spor A Haber A", "Spor A", "Film B", "Film B"]);
  adult = false;
  // Liste daha okunmadı ya da okunamıyor
  bind([cat("haber", ...HABER)]);
  viewer.bindTitles([], [], []);
  expect(everything()).toEqual(["Haber A", "", "", ""]);
  // Sağlayıcı değişti
  bind([cat("haber", ...HABER)], [], other);
  expect(everything()).toEqual(["Haber A", "", "", ""]);
  // Yedekten gelen kayıtta da
  const back = readProfile(JSON.parse(JSON.stringify(saved)), now);
  start(back);
  bind([cat("haber", ...HABER)]);
  expect(everything()).toEqual(["Haber A", "", "", ""]);
  // Yeniden açılınca hepsi yerindedir
  adult = true;
  expect(everything()).toEqual(["Spor A Haber A", "Spor A", "Film B", "Film B"]);
});

test("kategorisi sonradan yetişkin sayılan kayıt, kanalı listeden kalksa da görünmez", () => {
  bind([cat("haber", ...HABER), cat("gece", ...SPOR)]);
  viewer.toggle(SPOR[0]!);
  bind([cat("haber", ...HABER)], [{ ...cat("gece", SPOR[1]!), adult: true }]);
  expect(viewer.favorites).toEqual([]);
});
