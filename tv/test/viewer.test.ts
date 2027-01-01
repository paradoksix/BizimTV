import { beforeEach, expect, test } from "vitest";
import type { Category, Channel, Source, XtreamSource } from "../../src/core/types.ts";
import type { Mark, ViewerData } from "../src/types.ts";
import { accountTag, Viewer } from "../src/viewer.ts";

const DAY = 86_400_000;
const source: XtreamSource = { kind: "xtream", base: "http://panel.example:8080", username: "kullanici", password: "parola" };
const other: XtreamSource = { ...source, base: "http://baska.example" };
const ch = (no: number, name: string): Channel => ({ id: `x${no}`, name, no });
const cat = (id: string, ...channels: Channel[]): Category => ({ id, name: id, adult: false, channels });

let now: number;
let saved: ViewerData | undefined;
let changes: number;
let viewer: Viewer;
function start(data?: ViewerData): Viewer {
  return (viewer = new Viewer(data, { now: () => now, save: (next) => (saved = structuredClone(next)), onChange: () => changes++ }));
}
beforeEach(() => {
  now = 1_000 * DAY;
  [saved, changes] = [undefined, 0];
  start();
});

const HABER = [ch(1, "Haber A"), ch(2, "Haber B")];
const SPOR = [ch(3, "Spor A"), ch(4, "Spor B")];
const bind = (shown: Category[], hidden: Category[] = [], from: Source = source) => viewer.bind(from, shown, hidden);
/** Haber B favoriyken listenin yeni hâli. */
function after(shown: Category[], hidden: Category[] = [], from: Source = source) {
  bind([cat("haber", ...HABER), cat("spor", ...SPOR)]);
  viewer.toggle(HABER[1]!);
  const before = structuredClone(saved);
  bind(shown, hidden, from);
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

test("gizli kategoriye geçen favori görünmez, kaydı kalır", () => {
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
