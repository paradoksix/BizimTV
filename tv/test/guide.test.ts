import { beforeEach, expect, test } from "vitest";
import type { Channel, Fetch, Source } from "../../src/core/types.ts";
import { Guide, nowAndNext, remaining } from "../src/guide.ts";

const MINUTE = 60_000;
const source: Source = { kind: "xtream", base: "http://panel.example:8080", username: "kullanici", password: "parola" };
const ch = (no: number): Channel => ({ id: `x${no}`, name: `Kanal ${no}` });
const START = 1_800_000_000_000;

let now: number;
/** Sağlayıcının vereceği programlar: [ad, başlangıç, bitiş], dakika olarak. */
let listing: [string, number, number][];
let asked: number[];
let pending: (() => void)[] | undefined;
let broken: boolean;
/** Tam rehber okunamıyor; kısa olan okunuyor. */
let brokenFull: boolean;
let actions: string[];
let shift: number;
let troubles: string[];
let guide: Guide;
beforeEach(() => {
  now = START;
  listing = [["Ana Haber", -14, 46], ["Dizi", 46, 100]];
  [asked, pending, broken, brokenFull, actions, shift, troubles] = [[], undefined, false, false, [], 0, []];
  const fetch: Fetch = async (url) => {
    const query = new URL(url).searchParams;
    asked.push(Number(query.get("stream_id")));
    actions.push(query.get("action")!);
    if (pending) await new Promise<void>((resolve) => pending!.push(resolve));
    if (broken || (brokenFull && actions.at(-1) === "get_simple_data_table")) return new Response("", { status: 500 });
    return Response.json({ epg_listings: listing.map(([title, start, end]) => ({
      title: Buffer.from(title).toString("base64"), start_timestamp: String(START / 1000 + start * 60), stop_timestamp: String(START / 1000 + end * 60),
    })) });
  };
  guide = new Guide({ fetch, now: () => now, shiftMin: () => shift, onTrouble: (code) => troubles.push(code) });
});
const titles = async (channel: Channel) => (await guide.of(source, channel)).map(({ title }) => title);

test("süren ve sonraki program gelir; süren bitene kadar yeniden istenmez", async () => {
  expect(await titles(ch(1))).toEqual(["Ana Haber", "Dizi"]);
  now += 45 * MINUTE;
  expect([await titles(ch(1)), asked]).toEqual([["Ana Haber", "Dizi"], [1]]);
  now += MINUTE;
  listing = [["Dizi", 46, 100]];
  expect([await titles(ch(1)), asked]).toEqual([["Dizi"], [1, 1]]);
});

test("bitmiş programlar atılır", async () => {
  listing = [["Eski", -60, -14], ["Ana Haber", -14, 46]];
  expect(await titles(ch(1))).toEqual(["Ana Haber"]);
});

test("boş yanıt 10 dakika hatırlanır", async () => {
  listing = [];
  expect(await titles(ch(1))).toEqual([]);
  now += 10 * MINUTE - 1;
  await titles(ch(1));
  expect(asked).toEqual([1]);
  now += 1;
  await titles(ch(1));
  expect(asked).toEqual([1, 1]);
});

test("hata boş liste verir, 1 dakika sonra yeniden denenir", async () => {
  broken = true;
  expect(await titles(ch(1))).toEqual([]);
  expect(troubles).toEqual(["unreachable"]);
  broken = false;
  now += MINUTE - 1;
  expect([await titles(ch(1)), asked.length]).toEqual([[], 1]);
  now += 1;
  expect([await titles(ch(1)), asked.length]).toEqual([["Ana Haber", "Dizi"], 2]);
});

test("aynı anda en çok 2 istek; aynı kanal iki kez istenmez, sırada son istenen önce gelir", async () => {
  pending = [];
  const waiting = [1, 2, 3, 4, 2].map((no) => titles(ch(no)));
  await Promise.resolve();
  expect(asked).toEqual([1, 2]);
  const release = pending;
  pending = undefined;
  release.forEach((done) => done());
  expect((await Promise.all(waiting)).every((list) => list.length === 2)).toBe(true);
  expect(asked).toEqual([1, 2, 4, 3]);
});

test("en çok 200 kanal tutulur; en uzun süredir sorulmayan düşer", async () => {
  for (let no = 1; no <= 200; no++) await titles(ch(no));
  await titles(ch(1));
  await titles(ch(201));
  asked = [];
  await titles(ch(1));
  expect(asked).toEqual([]);
  await titles(ch(2));
  expect(asked).toEqual([2]);
});

test("M3U'da istek gitmez", async () => {
  expect(await guide.of({ kind: "m3u", url: "http://liste.example" }, ch(1))).toEqual([]);
  expect(asked).toEqual([]);
});

test("hesap değişince unutulur; eski hesabın geç yanıtı yenisine karışmaz", async () => {
  await titles(ch(1));
  pending = [];
  const late = titles(ch(2));
  await Promise.resolve();
  guide.clear();
  const release = pending;
  pending = undefined;
  release.forEach((done) => done());
  expect(await late).toEqual([]);
  // Eski hesabın hatası da yenisinin sorunu sayılmaz
  pending = [];
  const failing = titles(ch(3));
  await Promise.resolve();
  guide.clear();
  broken = true;
  const [refuse] = pending;
  pending = undefined;
  refuse!();
  expect([await failing, troubles]).toEqual([[], []]);
  broken = false;
  asked = [];
  await titles(ch(1));
  await titles(ch(2));
  expect(asked).toEqual([1, 2]);
});

test("süren ve sonraki; kalan süre", () => {
  const list = [{ title: "A", start: START - 14 * MINUTE, end: START + 46 * MINUTE }, { title: "B", start: START + 46 * MINUTE, end: START + 100 * MINUTE }];
  expect(nowAndNext(list, START)).toEqual({ current: list[0], next: list[1] });
  expect(nowAndNext(list, START + 50 * MINUTE)).toEqual({ current: list[1] });
  expect(nowAndNext(list.slice(1), START)).toEqual({ next: list[1] });
  expect(nowAndNext([], START)).toEqual({});
  expect(remaining(list, START)).toBe("46 dk kaldı, sonra B");
  expect(remaining(list, START + 45.5 * MINUTE)).toBe("1 dk kaldı, sonra B");
  expect(remaining(list.slice(0, 1), START)).toBe("46 dk kaldı");
  expect(remaining([{ title: "A", start: START, end: START + 125 * MINUTE }], START)).toBe("2 sa 5 dk kaldı");
});

test("bozuk saatli ve çok uzun programlar atılır, ad kısaltılır, yalnızca ilkler tutulur", async () => {
  listing = [["Sonsuz", -5, 1e300], ["Uzak", 60 * 24 * 400, 60 * 24 * 400 + 30], ["U".repeat(5_000), -14, 46], ...Array.from({ length: 50 }, (_, i): [string, number, number] => [`P${i}`, 46 + i, 47 + i])];
  const list = await guide.of(source, ch(1));
  expect([list.length, list[0]!.title.length, list[1]!.title]).toEqual([4, 300, "P0"]);
});

test("aşırı büyük yanıt okunmaz", async () => {
  listing = Array.from({ length: 20_000 }, (_, i) => [`Program ${i}`, i, i + 1]);
  expect(await guide.of(source, ch(1))).toEqual([]);
});

const placed = async () => (await guide.of(source, ch(1))).map(({ title, start, end }) => [title, (start - START) / MINUTE, (end - START) / MINUTE]);

test("kaydırma yokken yalnızca kısa rehber istenir", async () => {
  await titles(ch(1));
  expect(actions).toEqual(["get_short_epg"]);
});

test("kaydırma saatleri taşır; süren program tam rehberden bulunur", async () => {
  listing = [["Önceki", -74, -14], ["Ana Haber", -14, 46], ["Dizi", 46, 100]];
  shift = 60;
  expect(await placed()).toEqual([["Önceki", -14, 46], ["Ana Haber", 46, 106], ["Dizi", 106, 160]]);
  expect(nowAndNext(await guide.of(source, ch(1)), now).current!.title).toBe("Önceki");
  expect(actions).toEqual(["get_simple_data_table"]);
  // Değer değişince bellektekiler silinir ve yeniden sorulur
  shift = -60;
  guide.clear();
  expect(await placed()).toEqual([["Dizi", -14, 40]]);
});

test("tam rehber okunamazsa kısa olan kaydırılır", async () => {
  brokenFull = true;
  shift = -30;
  expect(await placed()).toEqual([["Ana Haber", -44, 16], ["Dizi", 16, 70]]);
  expect(actions).toEqual(["get_simple_data_table", "get_short_epg"]);
  brokenFull = false;
  broken = true;
  guide.clear();
  expect(await placed()).toEqual([]);
});

test("tam rehber uzundur, 2 MB'a kadar okunur", async () => {
  const days = (count: number) => Array.from({ length: count }, (_, i): [string, number, number] => [`Program ${i}`, (i - 2) * 60, (i - 1) * 60]);
  listing = days(6_000);
  shift = 60;
  expect((await placed()).map(([title]) => title)).toEqual(["Program 1", "Program 2", "Program 3", "Program 4"]);
  listing = days(40_000);
  guide.clear();
  expect(await placed()).toEqual([]);
});
