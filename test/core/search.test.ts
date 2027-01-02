import { expect, test } from "vitest";
import { keyed, ranked, search } from "../../src/core/search.ts";

const name = (item: string) => item;
const find = (items: string[], query: string, limit = 200) => ranked(keyed(items, name), query, limit);
const LIST = ["Yeni ŞİMŞEK SPOR", "ŞİMŞEK SPOR HD", "Spor Yedek", "Işık TV"];

test("bütün sözcükleri içeren ilk 100 öğe, listedeki sırayla", () => {
  expect(search(LIST, name, "spor şimşek")).toEqual(["Yeni ŞİMŞEK SPOR", "ŞİMŞEK SPOR HD"]);
  expect(search(Array.from({ length: 150 }, (_, i) => `Kanal ${i}`), name, "kanal")).toHaveLength(100);
  expect(search(LIST, name, "  ")).toEqual([]);
});

test("büyük harf ve aksan fark etmez; adı sorguyla başlayan önce gelir", () => {
  for (const query of ["simsek", "ŞİMŞEK", "şimşek spor", " Simsek  SPOR "]) expect(find(LIST, query)).toEqual(["ŞİMŞEK SPOR HD", "Yeni ŞİMŞEK SPOR"]);
  expect(find(LIST, "isik")).toEqual(["Işık TV"]);
  expect([find(LIST, ""), find(LIST, "yok")]).toEqual([[], []]);
});

test("sınır, öne geçenlerden sonra uygulanır", () => {
  const many = [...Array.from({ length: 300 }, (_, i) => `Yeni Kanal ${i}`), "Kanal A", "Kanal B"];
  expect(find(many, "kanal", 3)).toEqual(["Kanal A", "Kanal B", "Yeni Kanal 0"]);
  expect(find(many, "kanal")).toHaveLength(200);
});
