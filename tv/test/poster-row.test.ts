import { beforeEach, expect, test, vi } from "vitest";
import { PosterRow } from "../src/poster-row.ts";
import type { ListedTitle } from "../src/viewer.ts";
import { FakeElement, fakeDocument } from "./fake-dom.ts";

const items = (count: number): ListedTitle[] => Array.from({ length: count }, (_, i) => ({ name: `Film ${i}`, kind: "movie", title: { id: `f${i}`, name: `Film ${i}`, added: i } }));
let host: FakeElement;
let drawn: string[];
let row: PosterRow<ListedTitle>;
beforeEach(() => {
  vi.stubGlobal("document", fakeDocument);
  host = new FakeElement();
  drawn = [];
  row = new PosterRow(host as never, {
    draw: ({ name }) => {
      const el = new FakeElement();
      el.className = "afis";
      el.textContent = name;
      drawn.push(name);
      return el as never;
    },
  });
  row.activate(true);
});
const strip = () => host.children[0]!;

test("yalnızca görünen afişler çizilir, en çok 12", () => {
  row.set(items(4_000), 0);
  expect(strip().children.length).toBeLessThanOrEqual(12);
  for (let i = 0; i < 60; i++) {
    expect(row.move(1)).toBe(true);
    expect(strip().children.length).toBeLessThanOrEqual(12);
    expect(host.focused()).toEqual([`Film ${i + 1}`]);
  }
  expect([row.index, row.item?.name, new Set(drawn).size === drawn.length]).toEqual([60, "Film 60", true]);
});

test("uçlarda durur; odak verilmemiş rafta görünmez ama yeri korunur", () => {
  row.set(items(3), 9);
  expect([row.index, row.move(1), row.move(-1), row.index]).toEqual([2, false, true, 1]);
  row.activate(false);
  expect([host.focused(), row.index]).toEqual([[], 1]);
  row.set([], 0);
  expect([row.item, row.move(1), strip().children.length]).toEqual([undefined, false, 0]);
});

test("seçili afiş görünene kadar kayar, görünüyorsa şerit yerinde durur", () => {
  row.set(items(20), 0);
  const at = () => strip().style.transform;
  const first = at();
  for (let i = 0; i < 6; i++) row.move(1);
  expect(at()).toBe(first);
  row.move(1);
  expect(at()).toBe("translateX(-244px)");
  row.move(-1);
  expect(at()).toBe("translateX(-244px)");
});
