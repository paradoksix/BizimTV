import { expect, test } from "vitest";
import { Hold } from "../src/hold.ts";

const MIN = 60_000;
/** Tuş bu kadar saniye basılı tutulur; yinelenme aralığı TV'den TV'ye değişebilir. */
function held(seconds: number, every: number, total: number): number {
  const hold = new Hold();
  let sum = hold.step(0, false, total);
  for (let at = every; at <= seconds * 1_000; at += every) sum += hold.step(at, true, total);
  return sum;
}

test("tek basış 10 saniyedir", () => {
  const hold = new Hold();
  expect([hold.step(0, false, 100 * MIN), hold.step(150, false, 100 * MIN), hold.step(90_000, false, 0)]).toEqual([10_000, 10_000, 10_000]);
});

test("basılı tutunca giderek hızlanır", () => {
  const parts = [1, 2, 3, 4, 5, 6].map((seconds) => held(seconds, 100, 120 * MIN));
  const speeds = parts.slice(1).map((sum, i) => sum - parts[i]!);
  expect(speeds.every((speed, i) => i === 0 || speed > speeds[i - 1]!)).toBe(true);
  expect(parts[0]).toBeLessThan(90_000);
});

test("iki saatlik filmin sonuna 20 saniyeden kısa sürede varılır; kısa bölüm bir anda bitmez", () => {
  expect(held(20, 100, 120 * MIN)).toBeGreaterThan(120 * MIN);
  expect(held(5, 100, 25 * MIN)).toBeLessThan(12 * MIN);
});

test("hız tuşun yinelenme aralığına bağlı değildir; takılan TV'de sıçramaz", () => {
  const [fast, slow] = [held(4, 50, 120 * MIN), held(4, 200, 120 * MIN)];
  expect(Math.abs(fast - slow) / fast).toBeLessThan(0.1);
  const hold = new Hold();
  hold.step(0, false, 120 * MIN);
  hold.step(5_000, true, 120 * MIN);
  expect(hold.step(65_000, true, 120 * MIN)).toBeLessThanOrEqual(8 * MIN);
});
