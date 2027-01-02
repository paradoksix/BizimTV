import { setFlagsFromString } from "node:v8";
import { runInNewContext } from "node:vm";
import { expect, test } from "vitest";
import { Awaiting } from "../src/awaiting.ts";

setFlagsFromString("--expose_gc");
const gc = runInNewContext("gc") as () => void;

const row = (isConnected = true) => ({ isConnected }) as HTMLElement;

test("ekranda duran, resmi gelmemiş kutular verilir; kalkan ve biten unutulur", () => {
  const all = new Awaiting<string>();
  const [a, b, c] = [row(), row(false), row()];
  all.add(a, "a");
  all.add(b, "b");
  all.add(c, "c");
  expect(all.shown()).toEqual([[a, "a"], [c, "c"]]);
  all.delete(c);
  expect([all.has(a), all.has(b), all.has(c), all.shown()]).toEqual([true, false, false, [[a, "a"]]]);
  // Kutu başka kanala verildi
  all.add(a, "a2");
  expect(all.shown()).toEqual([[a, "a2"]]);
});

test("gizli ekranda yeniden çizilen satırlar bellekte tutulmaz", async () => {
  const all = new Awaiting<{ box: HTMLElement }>();
  const made: WeakRef<HTMLElement>[] = [];
  const draw = () => {
    for (let i = 0; i < 1_000; i++) {
      const el = row(false);
      made.push(new WeakRef(el));
      all.add(el, { box: el });
    }
  };
  draw();
  await new Promise((resolve) => setTimeout(resolve, 0));
  gc();
  expect(made.filter((ref) => ref.deref() !== undefined).length).toBeLessThan(10);
  // Boşalan yerler de birikmez
  for (let i = 0; i < 20; i++) {
    draw();
    await new Promise((resolve) => setTimeout(resolve, 0));
    gc();
  }
  expect(all.size).toBeLessThan(3_000);
});
