import { expect, test } from "vitest";
import { TimeEntry } from "../src/time-entry.ts";

const at = (h: number, m: number, s: number) => ((h * 60 + m) * 60 + s) * 1_000;
const text = (entry: TimeEntry) => entry.groups.map((group) => group.map(({ digit }) => digit).join("")).join(":");
const focus = (entry: TimeEntry) => entry.groups.flat().findIndex(({ focused }) => focused);

test("bulunulan yerle açılır; saat yalnızca uzun filmde vardır", () => {
  expect(text(new TimeEntry(at(1, 5, 9), at(1, 52, 0)))).toBe("1:05:09");
  expect(text(new TimeEntry(at(0, 5, 9), at(0, 45, 0)))).toBe("05:09");
});

test("sayı tuşları sırayla yazar, yön tuşları seçer ve değiştirir", () => {
  const entry = new TimeEntry(0, at(1, 52, 0));
  for (const digit of [1, 1, 2, 3, 0]) entry.type(digit);
  expect([text(entry), entry.ms, focus(entry)]).toEqual(["1:12:30", at(1, 12, 30), 4]);
  entry.move(-3);
  entry.change(1);
  expect([text(entry), focus(entry)]).toEqual(["1:22:30", 1]);
  entry.move(-9);
  entry.change(-1);
  entry.change(-1);
  expect([text(entry), focus(entry)]).toEqual(["1:22:30", 0]); // bir saatlik filmde 1'den geriye 0, sonra yine 1
});

test("altmışı geçen dakika ve saniye yazılamaz; değer başa döner", () => {
  const entry = new TimeEntry(0, at(0, 45, 0));
  entry.type(7);
  expect([text(entry), focus(entry)]).toEqual(["00:00", 0]);
  entry.change(-1);
  expect(text(entry)).toBe("50:00");
  entry.change(1);
  expect(text(entry)).toBe("00:00");
  entry.move(1);
  entry.change(-1);
  expect(text(entry)).toBe("09:00");
});
