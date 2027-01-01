import { afterEach, beforeEach, expect, test, vi } from "vitest";
import type { Channel } from "../../src/core/types.ts";
import { Zap } from "../src/zap.ts";

const all: Channel[] = Array.from({ length: 50 }, (_, i) => ({ id: `x${i + 1}`, name: `Kanal ${i + 1}`, no: i + 1 }));
let list: Channel[];
let current: Channel | undefined;
let views: ({ no: string; name?: string } | undefined)[];
let opened: string[];
let zap: Zap;
beforeEach(() => {
  vi.useFakeTimers();
  list = all.slice(0, 20);
  current = all[0];
  [views, opened] = [[], []];
  zap = new Zap({ list: () => list, all: () => all, current: () => current, onPreview: (view) => views.push(view), onOpen: ({ id }) => opened.push(id) });
});
afterEach(() => void vi.useRealTimers());
const quiet = (ms: number) => vi.advanceTimersByTimeAsync(ms);
const digits = (...values: number[]) => values.forEach((value) => zap.digit(value));

test("art arda basışta ad hemen değişir, yalnızca son kanal bir kez açılır", async () => {
  for (let i = 0; i < 10; i++) {
    zap.step(1);
    await quiet(100);
  }
  expect(views.map((view) => view?.no)).toEqual(["2", "3", "4", "5", "6", "7", "8", "9", "10", "11"]);
  expect(views.at(-1)).toEqual({ no: "11", name: "Kanal 11" });
  await quiet(249);
  expect(opened).toEqual([]);
  await quiet(1);
  expect([opened, views.at(-1)]).toEqual([["x11"], undefined]);
  await quiet(10_000);
  expect(opened).toHaveLength(1);
});

test("uçta başa döner", async () => {
  zap.step(-1);
  expect(views.at(-1)).toMatchObject({ no: "20" });
  zap.step(1);
  expect(views.at(-1)).toMatchObject({ no: "1" });
});

test("oynayan kanal listede yoksa ilk basış ilk kanalı seçer", () => {
  current = all[40];
  zap.step(-1);
  expect(views.at(-1)).toMatchObject({ no: "1" });
  zap.step(1);
  expect(views.at(-1)).toMatchObject({ no: "2" });
});

test("liste boşsa hiçbir şey olmaz", async () => {
  list = [];
  zap.step(1);
  await quiet(5_000);
  expect([views, opened]).toEqual([[], []]);
});

test("açıldıktan sonraki basış oynayan kanaldan sürer", async () => {
  zap.step(1);
  await quiet(350);
  current = all[9];
  zap.step(1);
  expect(views.at(-1)).toMatchObject({ no: "11" });
});

test("sayılar 1,5 saniye sonra açılır; listede olmayan kanal da açılır", async () => {
  digits(4);
  expect(views.at(-1)).toEqual({ no: "4", name: "Kanal 4" });
  await quiet(1_400);
  digits(1);
  expect(views.at(-1)).toEqual({ no: "41", name: "Kanal 41" });
  await quiet(1_499);
  expect(opened).toEqual([]);
  await quiet(1);
  expect([opened, views.at(-1)]).toEqual([["x41"], undefined]);
});

test("olmayan numara söylenir, yayın değişmez", async () => {
  digits(9, 9);
  expect(views.at(-1)).toEqual({ no: "99" });
  await quiet(1_500);
  expect(views.at(-1)).toEqual({ no: "99", name: "Bu numarada kanal yok" });
  await quiet(1_999);
  expect(views.at(-1)).toBeDefined();
  await quiet(1);
  expect([views.at(-1), opened]).toEqual([undefined, []]);
  // İleti dururken yazılan yeni numara baştan başlar
  digits(9, 9);
  await quiet(1_600);
  digits(5);
  expect(views.at(-1)).toMatchObject({ no: "5" });
});

test("en çok beş hane", async () => {
  digits(1, 2, 3, 4, 5, 6);
  expect(views.at(-1)).toMatchObject({ no: "12345" });
});

test("cancel bekleyeni bırakır", async () => {
  expect(zap.cancel()).toBe(false);
  zap.step(1);
  expect([zap.cancel(), views.at(-1)]).toEqual([true, undefined]);
  digits(4);
  zap.cancel();
  await quiet(5_000);
  expect([opened, zap.cancel()]).toEqual([[], false]);
  digits(1);
  expect(views.at(-1)).toMatchObject({ no: "1" });
});

test("CH ve sayı birbirinin bekleyenini siler", async () => {
  digits(4);
  zap.step(1);
  await quiet(5_000);
  expect(opened).toEqual(["x2"]);
  zap.step(1);
  digits(7);
  await quiet(5_000);
  expect(opened).toEqual(["x2", "x7"]);
});
