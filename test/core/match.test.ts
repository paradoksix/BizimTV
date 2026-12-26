import { expect, test, vi } from "vitest";
import { cinemeta } from "../../mock/cinemeta.ts";
import type { Info } from "../../src/core/library.ts";
import { findImdb, matchKey, queryOf, UNDATED } from "../../src/core/match.ts";
import type { Fetch, Title } from "../../src/core/types.ts";

const NOW = Date.UTC(2026, 11, 26);
const title = (name: string, extra: Partial<Title> = {}): Title => ({ id: "f1", name, added: 0, ...extra });
const viaCinemeta: Fetch = async (url) => cinemeta(new Request(url));

test.each<[string, string, number | undefined]>([
  ["Yıldızlararası (2014)", "Yıldızlararası", 2014],
  ["Yıldızlararası [2014]", "Yıldızlararası", 2014],
  ["Yıldızlararası [TR Dublaj] 1080p", "Yıldızlararası", undefined],
  ["TR | Yıldızlararası (2014) Altyazılı", "Yıldızlararası", 2014],
  ["|TR| Yıldızlararası - 2014", "Yıldızlararası", 2014],
  ["TR: Yıldızlararası 2014 Türkçe Dublaj", "Yıldızlararası", 2014],
  ["NF - Yıldızlararası 4K HDR", "Yıldızlararası", undefined],
  ["[4K] Yıldızlararası (2014) (Dublaj)", "Yıldızlararası", 2014],
  ["Yıldızlararası (2014) TR/EN", "Yıldızlararası", 2014],
  ["1917", "1917", undefined],
  ["1917 (2019)", "1917", 2019],
  ["2012", "2012", undefined],
  ["2012 2009", "2012", 2009],
  ["Blade Runner 2049", "Blade Runner 2049", undefined],
  ["Blade Runner 2049 (2017)", "Blade Runner 2049", 2017],
  ["7. Koğuştaki Mucize", "7. Koğuştaki Mucize", undefined],
  ["Mission: Impossible - Ölümcül Hesaplaşma", "Mission: Impossible - Ölümcül Hesaplaşma", undefined],
  ["G.O.R.A.", "G.O.R.A.", undefined],
  ["Dublaj Ustası", "Dublaj Ustası", undefined],
  ["Borat (Uzun Alt Başlık)", "Borat (Uzun Alt Başlık)", undefined],
  ["[TR Dublaj]", "[TR Dublaj]", undefined],
  ["  Ayla   (2017)  ", "Ayla", 2017],
  ["mavi.kapinin.ardi.1974.1080p.web-dl.x264.ac3", "mavi kapinin ardi", 1974],
  ["Mavi.Kapi.3.2012", "Mavi Kapi 3", 2012],
  ["Mavi.Kapi.2023.anime", "Mavi Kapi", 2023],
  ["Mavi Kapı; Son Perde [TR] [2015]", "Mavi Kapı: Son Perde", 2015],
])("ad ayıklama: %s", (name, text, year) => {
  expect(queryOf(title(name), NOW)).toEqual({ text, ...(year ? { year } : {}) });
});

test("listenin verdiği yıl addakinden önce gelir", () => {
  expect(queryOf(title("Kara Sevda (2016)", { year: 2015 }), NOW)).toEqual({ text: "Kara Sevda", year: 2015 });
});

test("anahtar yazım farkına bakmaz, tür ve yıla bakar", () => {
  const key = matchKey("movie", { text: "ŞİMŞEK", year: 2001 }, "f1");
  expect(matchKey("movie", { text: "simsek", year: 2001 }, "f2")).toBe(key);
  expect(new Set([key, matchKey("series", { text: "simsek", year: 2001 }, "f1"), matchKey("movie", { text: "simsek" }, "f1")]).size).toBe(3);
});

test("yılı bilinmeyen adaşlar aynı kararı paylaşmaz", () => {
  const [a, b] = ["f1", "f2"].map((id) => matchKey("movie", { text: "Aslan Kral" }, id));
  expect(a).not.toBe(b);
  expect([a, b].every((key) => key!.startsWith(UNDATED))).toBe(true);
  expect(matchKey("movie", { text: "Aslan Kral", year: 1994 }, "f1").startsWith(UNDATED)).toBe(false);
});

const film = (text: string, year?: number) => ({ text, ...(year ? { year } : {}) });

test.each<[string, ReturnType<typeof film>, Info, string | null, number]>([
  ["aynı yıl", film("Yaşayan Ölülerin Gecesi", 1968), {}, "tt0063350", 1],
  ["sonuç yok", film("Köyün Traktörü", 2016), {}, null, 1],
  ["iki yıl fark", film("Bir Yıl Fark", 2009), { tmdb: 42 }, null, 1],
  ["bir yıl fark, numara aynı", film("Bir Yıl Fark", 2010), { tmdb: 42 }, "tt0000002", 3],
  ["bir yıl fark, numara başka", film("Bir Yıl Fark", 2010), { tmdb: 41 }, null, 3],
  ["bir yıl fark, numara yok", film("Yayla Yolu", 2017), { year: 2017 }, null, 2],
  ["yıl yok, bilgideki yıl aynı", film("Yılsız Film"), { year: 1968 }, "tt0063350", 2],
  ["yıl yok, bilgideki yıl başka", film("Yılsız Film"), { year: 1969 }, null, 2],
  ["yıl yok, numara aynı", film("Yılsız Film"), { year: 1969, tmdb: 10331 }, "tt0063350", 3],
  ["yıl yok, bilgi yok", film("Yılsız Film"), {}, null, 2],
  ["ikinci sırada yalnız yıl tutuyor, numara yok", film("İkinci Sırada", 2005), {}, null, 2],
  ["adı ve yılı tutan, yalnız yılı tutan ilk sonuçtan öncedir", film("Mavi Kapı", 2024), {}, "tt0000011", 2],
  ["ilk sonucu numara doğrularsa o kalır", film("Mavi Kapı", 2024), { tmdb: 50 }, "tt0000010", 4],
  ["adı ve yılı tutan tek sonuç alt sıradadır", film("Mavi Kapı", 1999), {}, "tt0000012", 1],
  ["yalnız yılı tutan alt sıradaki, numara aynı", film("Yeşil Kapı", 2021), { tmdb: 53 }, "tt0000013", 3],
  ["yalnız yılı tutan alt sıradaki, numara başka", film("Yeşil Kapı", 2021), { tmdb: 54 }, null, 3],
  ["yıl yok, adı ve bilgideki yılı tutan önce gelir", film("Mavi Kapı"), { year: 2024 }, "tt0000011", 2],
  ["yıl yok, numara alt sıradakini gösterir", film("Mavi Kapı"), { tmdb: 52 }, "tt0000012", 4],
  ["sonucun tarihi yok", film("Tarihsiz", 2005), {}, null, 1],
])("eşleştirme: %s", async (_, query, info, imdb, requests) => {
  let count = 0;
  const f: Fetch = (url, init) => (count++, viaCinemeta(url, init));
  expect([await findImdb("movie", query, f, async () => (count++, info)), count]).toEqual([imdb, requests]);
});

test("dizide yıl aralığının başı sayılır", async () => {
  expect(await findImdb("series", film("Pioneer One", 2010), viaCinemeta, async () => ({}))).toBe("tt1748166");
});

test("adı içinde geçen başka dizi, adı birebir tutanın yerini almaz", async () => {
  expect(await findImdb("series", film("Kum"), viaCinemeta, async () => ({ year: 2021 }))).toBe("tt0000015");
});

test("gereksizse sağlayıcıya sorulmaz", async () => {
  const info = vi.fn(async () => ({}));
  await findImdb("movie", film("Yaşayan Ölülerin Gecesi", 1968), viaCinemeta, info);
  await findImdb("movie", film("Köyün Traktörü"), viaCinemeta, info);
  expect(info).not.toHaveBeenCalled();
});

test("katalog yanıt vermezse karar verilmez", async () => {
  const f: Fetch = async () => new Response("", { status: 500 });
  await expect(findImdb("movie", film("Ayla", 2017), f, async () => ({}))).rejects.toThrow();
  const bad: Fetch = async () => new Response("<html>");
  await expect(findImdb("movie", film("Ayla", 2017), bad, async () => ({}))).rejects.toThrow();
  await expect(findImdb("movie", film("Yılsız Film"), viaCinemeta, () => Promise.reject(new Error("x")))).rejects.toThrow();
});
