import { expect, test } from "vitest";
import { colorOf, Pictures } from "../src/pictures.ts";

/** İndirmeleri elle bitirilen kaynak. */
function source() {
  const open = new Map<string, { done: (picture: string) => void; fail: () => void }>();
  const asked: string[] = [];
  const dropped: string[] = [];
  const pictures = new Pictures<string>(
    (url) => new Promise((resolve, reject) => {
      asked.push(url);
      open.set(url, { done: resolve, fail: () => reject(new Error("yok")) });
    }),
    (picture) => void dropped.push(picture),
  );
  const finish = async (url: string, ok = true) => {
    const { done, fail } = open.get(url)!;
    open.delete(url);
    if (ok) done(`resim ${url}`);
    else fail();
    for (let i = 0; i < 5; i++) await Promise.resolve();
  };
  return { pictures, asked, dropped, open, finish, want: (url: string, width = 92) => pictures.want(url, width, 62) };
}

test("aynı anda en çok dört indirme, sıra bozulmaz", async () => {
  const { want, open, asked, finish } = source();
  const all = Array.from({ length: 6 }, (_, i) => want(String(i)));
  expect([...open.keys()]).toEqual(["0", "1", "2", "3"]);
  await finish("1");
  expect(asked).toEqual(["0", "1", "2", "3", "4"]);
  for (const url of ["0", "2", "3", "4", "5"]) await finish(url);
  expect(await Promise.all(all)).toEqual(Array.from({ length: 6 }, (_, i) => `resim ${i}`));
});

test("aynı resim bir kez indirilir, başka boyu ayrıdır", async () => {
  const { want, asked, finish } = source();
  const both = [want("a"), want("a")];
  await finish("a");
  expect([await Promise.all(both), await want("a"), asked]).toEqual([["resim a", "resim a"], "resim a", ["a"]]);
  void want("a", 460);
  expect(asked).toEqual(["a", "a"]);
});

test("açılmayan resim yeniden indirilmez", async () => {
  const { want, asked, finish } = source();
  const first = want("a");
  await finish("a", false);
  expect([await first, await want("a"), asked]).toEqual([undefined, undefined, ["a"]]);
});

test("en çok 80 resim tutulur; en uzun süredir kullanılmayan bırakılır", async () => {
  const { want, asked, dropped, finish } = source();
  for (let i = 0; i < 80; i++) {
    void want(String(i));
    await finish(String(i));
  }
  await want("0");
  void want("80");
  await finish("80");
  expect(dropped).toEqual(["resim 1"]);
  void want("1");
  expect(asked.filter((url) => url === "1")).toHaveLength(2);
});

test("bekleyenler bırakılır, sürenler biter; sonra yeniden istenebilir", async () => {
  const { pictures, want, asked, finish } = source();
  const all = Array.from({ length: 6 }, (_, i) => want(String(i)));
  pictures.cancel();
  expect(await all[5]).toBeUndefined();
  for (const url of ["0", "1", "2", "3"]) await finish(url);
  expect(await all[0]).toBe("resim 0");
  expect(asked).toHaveLength(4);
  void want("5");
  expect(asked.at(-1)).toBe("5");
});

test("kanalın rengi adından gelir ve değişmez", () => {
  expect(colorOf("TRT 1")).toMatch(/^hsl\(\d+ 50% 24%\)$/);
  expect(colorOf("TRT 1")).toBe(colorOf("trt 1"));
  expect(new Set(["TRT 1", "Spor", "Haber", "Çocuk", "Müzik"].map(colorOf)).size).toBeGreaterThan(3);
});
