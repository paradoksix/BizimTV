import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { type Happening, Journal, plainCode } from "../src/journal.ts";

const START = 1_800_000_000_000;
const CUT = "PLAYER_ERROR_CONNECTION_FAILED";

let saves: Happening[][];
let journal: Journal;
const made = (saved?: unknown) => new Journal(saved, { now: Date.now, save: (all) => saves.push(structuredClone(all)) });
const pass = (seconds: number) => vi.advanceTimersByTime(seconds * 1_000);
const codes = () => journal.all.map(({ code }) => code);
beforeEach(() => {
  vi.useFakeTimers({ now: START });
  saves = [];
  journal = made();
});
afterEach(() => void vi.useRealTimers());

test("yeniden eskiye durur; en yeni 20'si kalır", () => {
  for (let i = 1; i <= 25; i++) {
    journal.add("canli", `KOD_${i}`);
    pass(1);
  }
  expect(codes()).toEqual(Array.from({ length: 20 }, (_, i) => `KOD_${25 - i}`));
  expect(journal.all[0]).toEqual({ at: START + 24_000, where: "canli", code: "KOD_25" });
});

test("art arda aynı olay tek satırdır; araya başkası girerse yeni satır açılır", () => {
  journal.add("canli", CUT);
  pass(60);
  journal.add("canli", CUT);
  pass(60);
  journal.add("canli", CUT);
  expect(journal.all).toEqual([{ at: START + 120_000, where: "canli", code: CUT, times: 3 }]);
  journal.add("film", CUT);
  journal.add("canli", CUT);
  expect(journal.all.map(({ where, times }) => [where, times])).toEqual([["canli", undefined], ["film", undefined], ["canli", 3]]);
});

test("dönüşümlü yinelenen olaylar eski farklı olayı silmez", () => {
  journal.add("yedek", "cok_buyuk");
  for (let i = 0; i < 500; i++) {
    journal.add("canli", CUT);
    pass(30);
    journal.add("canli", "InvalidAccessError");
    pass(30);
  }
  expect(journal.all.length).toBe(20);
  expect(journal.all.at(-1)).toMatchObject({ where: "yedek", code: "cok_buyuk" });
  // Saat sırası bozulmaz
  expect(journal.all.map(({ at }) => at)).toEqual(journal.all.map(({ at }) => at).toSorted((a, b) => b - a));
});

test("yalnızca kod yazılır; adres, sunucu adı ve ileti alınmaz", () => {
  for (const code of [CUT, "STALLED", "bad_response", "http_500", "TypeError", "A".repeat(40)]) expect(plainCode(code)).toBe(code);
  for (const raw of ["http://panel.example/live/kullanici/parola/1.ts", "panel.example", "192.0.2.7", "", " ", "iki kelime", "A".repeat(41), "KOD\n", {}, [CUT], 5, null, undefined, { name: CUT }]) expect(plainCode(raw)).toBe("BILINMIYOR");
  journal.add("canli", "http://panel.example/live/kullanici/parola/1.ts");
  expect(journal.all).toEqual([{ at: START, where: "canli", code: "BILINMIYOR" }]);
  expect(JSON.stringify(saves)).not.toMatch(/panel|kullanici|parola/);
});

test("bozuk kayıt, sağlam satırlarıyla okunur", () => {
  for (const broken of ["x", 5, null, {}, [{ at: "dün" }], [null, [], "x"]]) expect(made(broken).all).toEqual([]);
  const good: Happening = { at: START, where: "liste", code: "unreachable", times: 4 };
  expect(made([
    { at: "dün", where: "liste", code: "x" }, { at: 1e20, where: "liste", code: "x" }, { at: -1, where: "liste", code: "x" }, { at: NaN, where: "liste", code: "x" },
    { at: START, where: "mutfak", code: "x" }, { at: START, where: "liste", code: "http://panel.example" }, { at: START, where: "liste" },
    { ...good, kanal: "TRT 1" }, { ...good, times: "çok" }, { ...good, times: 1 },
  ]).all).toEqual([good, { at: START, where: "liste", code: "unreachable" }, { at: START, where: "liste", code: "unreachable" }]);
  expect(made(Array.from({ length: 10_000 }, (_, i) => ({ at: START - i, where: "film", code: `KOD_${i}` }))).all.map(({ code }) => code)).toEqual(Array.from({ length: 20 }, (_, i) => `KOD_${i}`));
  expect(saves).toEqual([]);
});

test("kayıttan süren olay aynı satırda sayılır", () => {
  journal = made([{ at: START - 1_000, where: "canli", code: CUT, times: 2 }]);
  journal.add("canli", CUT);
  expect(journal.all).toEqual([{ at: START, where: "canli", code: CUT, times: 3 }]);
});

test("ilk olay hemen, sonrakiler en sık 30 saniyede bir yazılır; son değişiklik kaybolmaz", () => {
  journal.add("canli", "A");
  expect(saves.length).toBe(1);
  pass(1);
  journal.add("canli", "B");
  journal.add("canli", "C");
  pass(28);
  expect(saves.length).toBe(1);
  pass(1);
  expect(saves.map((all) => all.map(({ code }) => code))).toEqual([["A"], ["C", "B", "A"]]);
  // Değişiklik yoksa yazılmaz; uzun aradan sonra gelen yine hemen yazılır
  pass(300);
  expect(saves.length).toBe(2);
  journal.add("canli", "D");
  expect(saves.length).toBe(3);
  // Günlerce dakikada birkaç kez kopan yayın
  for (let i = 0; i < 600; i++) {
    journal.add("canli", CUT);
    pass(5);
  }
  expect(saves.length).toBeLessThanOrEqual(3 + 101);
  pass(30);
  expect(saves.at(-1)![0]).toMatchObject({ code: CUT, times: 600 });
});

test("uygulama gizlenirken bekleyen yazılır; bekleyen yoksa yazılmaz", () => {
  journal.flush();
  expect(saves).toEqual([]);
  journal.add("canli", "A");
  journal.add("canli", "B");
  journal.flush();
  journal.flush();
  expect(saves.map((all) => all.length)).toEqual([1, 2]);
});
