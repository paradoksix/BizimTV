import { expect, test } from "vitest";
import { titleMeta, titleRow, titleStreams } from "../../src/core/titles.ts";
import type { Title } from "../../src/core/types.ts";

const film = (id: string, name: string, extra: Partial<Title> = {}): Title => ({ id, name, added: 0, ...extra });
const GATE = "https://b.example/k";

test("satır: eşleşen film IMDb numarasıyla, eşleşmeyen kendi kimliğiyle; aynı film bir kez", () => {
  const { metas } = titleRow("movie", [
    { title: film("f2", "Gece (1968) [Altyazılı]"), name: "Gece", imdb: "tt0063350" },
    { title: film("f3", "Köyün Traktörü", { poster: "https://a.example/3.png" }), name: "Köyün Traktörü" },
    { title: film("f1", "Gece (1968) [TR Dublaj]"), name: "Gece", imdb: "tt0063350" },
    { title: film("f4", "Afişsiz [HD]"), name: "Afişsiz" },
  ], 0);
  expect(metas).toEqual([
    { id: "tt0063350", type: "movie", name: "Gece", posterShape: "poster", poster: "https://images.metahub.space/poster/small/tt0063350/img" },
    { id: "bizimtv:f3", type: "movie", name: "Köyün Traktörü", posterShape: "poster", poster: "https://a.example/3.png" },
    { id: "bizimtv:f4", type: "movie", name: "Afişsiz [HD]", posterShape: "poster" },
  ]);
});

test("satır 100'er sayfalanır, tekrarlar sayfaları kaydırmaz", () => {
  const items = Array.from({ length: 151 }, (_, i) => ({
    title: film(`f${i}`, `Film ${i}`), name: `Film ${i}`, ...(i < 2 ? { imdb: "tt1" } : {}),
  }));
  expect([0, 100, 200].map((skip) => titleRow("movie", items, skip).metas.length)).toEqual([100, 50, 0]);
  expect(titleRow("movie", items, 100).metas[0]!.id).toBe("bizimtv:f101");
});

test("film sayfası: özetle, bilgi yoksa yalnız adla", () => {
  const title = film("f3", "Köyün Traktörü", { poster: "https://a.example/3.png" });
  const plain = { id: "bizimtv:f3", type: "movie", name: "Köyün Traktörü", posterShape: "poster", poster: "https://a.example/3.png" };
  expect(titleMeta("movie", title).meta).toEqual(plain);
  expect(titleMeta("movie", title, { year: 2016, tmdb: 5, plot: "Özet", genres: ["Dram"], cast: ["A"], background: "https://a.example/b.png", runtime: "90" }).meta)
    .toEqual({ ...plain, releaseInfo: "2016", description: "Özet", genres: ["Dram"], cast: ["A"], background: "https://a.example/b.png", runtime: "90" });
});

test("dizi sayfası bölümleri sırayla verir", () => {
  const { meta } = titleMeta("series", film("d2", "Köy Günlükleri"), {
    episodes: [
      { id: "202", season: 2, episode: 1, title: "", ext: "mp4" },
      { id: "201", season: 1, episode: 1, title: "Sabah", ext: "mp4" },
    ],
  });
  expect(meta.videos).toEqual([
    { id: "bizimtv:d2:1:1", title: "Sabah", season: 1, episode: 1 },
    { id: "bizimtv:d2:2:1", title: "1. bölüm", season: 2, episode: 1 },
  ]);
});

test("seçenekler sağlayıcının adıyla, kapının adresiyle", () => {
  expect(titleStreams([
    { name: "Gece [TR Dublaj]", file: "f1", ext: "mp4" },
    { name: "Dizi", file: "d1-102", ext: "mkv", group: "bizimtv-d1" },
  ], GATE).streams).toEqual([
    { name: "BizimTV", description: "IPTV · Gece [TR Dublaj]", url: `${GATE}/yayin/f1.mp4`, behaviorHints: { notWebReady: true } },
    { name: "BizimTV", description: "IPTV · Dizi", url: `${GATE}/yayin/d1-102.mkv`, behaviorHints: { notWebReady: true, bingeGroup: "bizimtv-d1" } },
  ]);
});
