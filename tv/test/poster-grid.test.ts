import { beforeEach, expect, test, vi } from "vitest";
import { PosterGrid } from "../src/poster-grid.ts";
import { FakeElement, fakeDocument } from "./fake-dom.ts";

let host: FakeElement;
let grid: PosterGrid<string>;
beforeEach(() => {
  vi.stubGlobal("document", fakeDocument);
  host = new FakeElement();
  grid = new PosterGrid(host as never, {
    draw: (name) => {
      const el = new FakeElement();
      el.textContent = name;
      return el as never;
    },
  });
  grid.activate(true);
});
const items = (count: number) => Array.from({ length: count }, (_, i) => `Film ${i}`);
const cards = () => host.children[0]!.children;

test("yedi sütunda gezilir; kenarda durur, kısa son satırda en yakın film seçilir", () => {
  grid.set(items(10), 0);
  expect([grid.move(-1, 0), grid.move(0, -1), grid.index]).toEqual([false, false, 0]);
  for (let i = 0; i < 6; i++) grid.move(1, 0);
  expect([grid.index, grid.move(1, 0), grid.move(0, 1), grid.item, grid.move(0, 1)]).toEqual([6, false, true, "Film 9", false]);
  expect([grid.move(1, 0), grid.move(0, -1), grid.index]).toEqual([false, true, 2]);
  expect(host.focused()).toEqual(["Film 2"]);
});

test("binlerce filmde yalnızca görünen satırlar ve bir fazlası çizilir", () => {
  grid.set(items(4_000), 20);
  expect([grid.item, cards().length <= 28]).toEqual(["Film 20", true]);
  for (let i = 0; i < 300; i++) grid.move(0, 1);
  expect([grid.index, cards().length <= 28, host.focused()]).toEqual([20 + 300 * 7, true, ["Film 2120"]]);
  grid.set(items(3), 2_120);
  expect([grid.index, cards().length]).toEqual([2, 3]);
  grid.set([], 0);
  expect([grid.item, grid.move(0, 1), cards().length]).toEqual([undefined, false, 0]);
});
