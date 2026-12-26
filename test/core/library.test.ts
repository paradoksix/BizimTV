import { expect, test } from "vitest";
import { fetchFilmInfo, fetchSeriesInfo, fetchShelves, fileUrl } from "../../src/core/library.ts";
import { loadSnapshot } from "../../src/core/snapshot.ts";
import { categoryId, refId } from "../../src/core/text.ts";
import type { Fetch, Shelves } from "../../src/core/types.ts";
import { viaPanel, xtream } from "./helpers.ts";

const reply = (body: unknown): Fetch => async () => Response.json(body);
const all = ({ movie = [], series = [] }: Shelves) => [...movie, ...series];
const only = (lists: Record<string, unknown>): Fetch => async (url) =>
  Response.json(lists[new URL(url).searchParams.get("action") ?? ""] ?? []);

test("film ve dizi rafları okunur, boş raf atılır, yeni eklenen başta durur", async () => {
  const shelves = all(await fetchShelves(xtream(), viaPanel));
  expect(shelves.map(({ kind, name, adult, titles }) => [kind, name, adult, titles.map((t) => t.id)])).toEqual([
    ["movie", "Klasikler", false, ["f2", "f1"]],
    ["movie", "Yerli", false, ["f4", "f3"]],
    ["movie", "Yetişkin Filmler", true, ["f5"]],
    ["series", "Yerli", false, ["d2", "d1"]],
  ]);
  const [classics, local, , series] = shelves;
  expect(classics!.titles[0]).toEqual({
    id: "f2", name: "Yaşayan Ölülerin Gecesi (1968) [Altyazılı]", poster: expect.stringContaining("https://"), ext: "mp4", added: 200,
  });
  expect(local!.titles[1]).toEqual({ id: "f3", name: "Köyün Traktörü", ext: "mkv", added: 300 });
  expect(series!.titles[1]).toEqual({ id: "d1", name: "Pioneer One", year: 2010, added: 100 });
  expect(series!.titles[0]).not.toHaveProperty("year");
});

test("aynı adlı canlı, film ve dizi kategorilerinin kimlikleri ayrıdır", () => {
  const ids = [refId("Yerli"), refId("Yerli", "movie"), refId("Yerli", "series")];
  expect(ids[0]).toBe(categoryId("Yerli"));
  expect(ids.map((id) => id[0])).toEqual(["c", "f", "d"]);
  expect(new Set(ids.map((id) => id.slice(1))).size).toBe(1);
});

test("aynı adlı raflar birleşir, dosya uzantısı yoksa mp4 sayılır", async () => {
  const shelves = all(await fetchShelves(xtream(), only({
    get_vod_categories: [{ category_id: 1, category_name: "Dram" }, { category_id: 2, category_name: "DRAM " }],
    get_vod_streams: [
      { stream_id: 7, name: "Bir", category_id: "1" },
      { stream_id: 8, name: "", category_id: 2, container_extension: "a/../b" },
      { name: "Kimliksiz", category_id: 1 },
      { stream_id: 9, name: "Rafsız", category_id: "99" },
    ],
  })));
  expect(shelves.map(({ name, titles }) => [name, titles])).toEqual([
    ["Dram", [{ id: "f7", name: "Bir", ext: "mp4", added: 0 }, { id: "f8", name: "Film 8", ext: "mp4", added: 0 }]],
    ["Diğer", [{ id: "f9", name: "Rafsız", ext: "mp4", added: 0 }]],
  ]);
});

test("film bilgisi", async () => {
  expect(await fetchFilmInfo(xtream(), "f3", viaPanel)).toEqual({
    year: 2016, plot: "Bir köy, bir traktör.", genres: ["Komedi", "Dram"], cast: ["Uydurma Oyuncu", "Öteki Oyuncu"],
    background: expect.stringContaining("https://"),
  });
  expect(await fetchFilmInfo(xtream(), "f4", viaPanel)).toEqual({ year: 1968, tmdb: 10331 });
  expect(await fetchFilmInfo(xtream(), "f1", viaPanel)).toEqual({});
});

test.each([
  [{ tmdb_id: 157336, release_date: "2014-11-07" }, { tmdb: 157336, year: 2014 }],
  [{ tmdb_id: 0, releasedate: "bilinmiyor", backdrop_path: "" }, {}],
  [{ tmdb: "603", releaseDate: "1999", duration: "02:16:00", description: "Özet" }, { tmdb: 603, year: 1999, plot: "Özet", runtime: "02:16:00" }],
])("film bilgisinin biçimleri: %o", async (info, expected) => {
  expect(await fetchFilmInfo(xtream(), "f1", reply({ info }))).toEqual(expected);
});

test("bölümler iki biçimde de okunur", async () => {
  expect((await fetchSeriesInfo(xtream(), "d1", viaPanel)).episodes).toEqual([
    { id: "101", season: 1, episode: 1, title: "Earthfall", ext: "mp4" },
    { id: "102", season: 1, episode: 2, title: "The Man From Mars", ext: "mp4" },
  ]);
  expect(await fetchSeriesInfo(xtream(), "d2", viaPanel)).toEqual({
    plot: "Bir köyün günleri.", episodes: [{ id: "201", season: 1, episode: 1, title: "Sabah", ext: "mp4" }],
  });
  expect(await fetchSeriesInfo(xtream(), "d9", viaPanel)).toEqual({ episodes: [] });
});

test("dosya adresi kodlanır", () => {
  const source = { ...xtream("a/b", "ş?1"), base: "http://p.example" };
  expect(fileUrl(source, "f12", "mkv")).toBe("http://p.example/movie/a%2Fb/%C5%9F%3F1/12.mkv");
  expect(fileUrl(source, "d7-99", "mp4")).toBe("http://p.example/series/a%2Fb/%C5%9F%3F1/99.mp4");
});

test("raflar okunamazsa canlı kanallar etkilenmez", async () => {
  const snapshot = await loadSnapshot(xtream("arsivsiz"), viaPanel, 5);
  expect(snapshot.categories.length).toBeGreaterThan(0);
  expect(snapshot.shelves).toEqual({});
  expect(all((await loadSnapshot(xtream(), viaPanel, 5)).shelves)).toHaveLength(4);
  expect((await loadSnapshot(xtream("html"), viaPanel, 5)).shelves).toEqual({ movie: [], series: [] });
  // Bozuk dizi listesi filmleri gizlemez.
  const half = (await loadSnapshot(xtream("yarim-arsiv"), viaPanel, 5)).shelves;
  expect([half.movie?.length, half.series]).toEqual([3, undefined]);
  const m3u: Fetch = async () => new Response("#EXTM3U\n#EXTINF:-1,A\nhttp://p.example/1");
  expect((await loadSnapshot({ kind: "m3u", url: "http://liste.example/tv.m3u" }, m3u, 5)).shelves).toEqual({ movie: [], series: [] });
  // API kapalıyken M3U yalnızca yedektir; "arşiv yok" demek değildir.
  const spare = { ...xtream("apisiz"), m3uUrl: "http://panel.example:8080/get.php?username=apisiz&password=parola" };
  expect(await loadSnapshot(spare, viaPanel, 5)).toMatchObject({ source: "m3u", shelves: {} });
});
