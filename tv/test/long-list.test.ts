import { expect, test } from "vitest";
import { windowOf } from "../src/long-list.ts";

const ROWS = 8;
const at = (focus: number, top: number, count = 20_000) => windowOf(focus, top, ROWS, count, 2);

test("20.000 satırda yalnızca görünenler ve iki yanı çizilir", () => {
  for (const focus of [0, 9_999, 19_999]) {
    const { top, from, to } = at(focus, 0);
    expect(to - from).toBeLessThanOrEqual(ROWS + 4);
    expect(focus >= top && focus < top + ROWS).toBe(true);
    expect(from <= top && to >= Math.min(20_000, top + ROWS)).toBe(true);
  }
});

test("odak görünürken liste kaymaz, son satırdan sonra birer birer kayar", () => {
  expect([0, 7, 8, 9].map((focus) => at(focus, 0).top)).toEqual([0, 0, 1, 2]);
  expect([12, 10, 9].map((focus) => at(focus, 10).top)).toEqual([10, 10, 9]);
});

test("liste kısalınca boşluk kalmaz", () => {
  expect(windowOf(4, 100, ROWS, 5, 2)).toEqual({ top: 0, from: 0, to: 5 });
  expect(windowOf(19, 100, ROWS, 20, 2)).toEqual({ top: 12, from: 10, to: 20 });
  expect(windowOf(0, 3, ROWS, 0, 2)).toEqual({ top: 0, from: 0, to: 0 });
});
