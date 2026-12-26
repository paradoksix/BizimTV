import linter from "stremio-addon-linter";
import { expect, test } from "vitest";
import {
  buildManifest, catalogBody, checkSelection, defaultSelection, infoCard, infoCodeOf, MANIFEST_BUDGET, manifestBytes,
  metaBody, parseRoute, readRefs, searchChannels, streamBody, streamTarget,
} from "../../src/core/stremio.ts";
import { categoryId, refId } from "../../src/core/text.ts";
import type { Category, Channel, Kind } from "../../src/core/types.ts";
import { xtream } from "./helpers.ts";

const ref = (name: string) => ({ id: categoryId(name), name });
const category = (name: string, channels: Channel[] = [], adult = false): Category => ({ ...ref(name), adult, channels });
const selection = { home: [ref("Spor")], discover: [ref("Spor"), ref("Çocuk & Aile")] };
const shelfRef = (kind: Kind, name: string) => ({ id: refId(name, kind), name, kind });
const shelf = (kind: Kind, name: string, adult = false) => ({ ...shelfRef(kind, name), adult, titles: [] });

test("tanım: ana sayfa satırları, sonra Tüm kanallar ve arama", () => {
  const manifest = buildManifest(selection, 3);
  expect(manifest).toMatchObject({ id: "tv.bizim.iptv", name: "BizimTV", version: "1.0.3", types: ["tv"] });
  expect(manifest.catalogs.map((c) => [c.id, c.name])).toEqual([
    [categoryId("Spor"), "Spor"],
    ["tum", "Tüm kanallar"],
    ["ara", "Kanallar"],
  ]);
  expect(manifest.catalogs[0]!.extra).toEqual([{ name: "skip" }]);
  expect(manifest.catalogs[1]!.extra[0]).toEqual({ name: "genre", isRequired: true, options: ["Spor", "Çocuk & Aile"] });
  expect(manifest.catalogs[2]!.extra).toEqual([{ name: "search", isRequired: true }]);
});

test("tanım Stremio denetleyicisinden geçer", () => {
  expect(linter.lintManifest(buildManifest(selection, 3))).toMatchObject({ valid: true, errors: [], warnings: [] });
});

test("film ve dizi seçilince tanım üç türü de sunar", () => {
  const manifest = buildManifest({
    home: [shelfRef("movie", "Yerli"), ref("Spor"), shelfRef("series", "Yerli")],
    discover: [ref("Spor"), shelfRef("movie", "Yerli"), shelfRef("movie", "Dram"), shelfRef("series", "Yerli")],
  }, 3);
  expect(manifest.types).toEqual(["tv", "movie", "series"]);
  expect(manifest.resources).toEqual([
    "catalog",
    { name: "meta", types: ["tv", "movie", "series"], idPrefixes: ["bizimtv:"] },
    { name: "stream", types: ["tv", "movie", "series"], idPrefixes: ["bizimtv:", "tt"] },
  ]);
  expect(manifest.catalogs.map((c) => [c.type, c.id, c.name])).toEqual([
    ["movie", refId("Yerli", "movie"), "Yerli"],
    ["tv", categoryId("Spor"), "Spor"],
    ["series", refId("Yerli", "series"), "Yerli"],
    ["tv", "tum", "Tüm kanallar"],
    ["tv", "ara", "Kanallar"],
    ["movie", "filmler", "IPTV filmleri"],
    ["movie", "ara", "IPTV filmleri"],
    ["series", "diziler", "IPTV dizileri"],
    ["series", "ara", "IPTV dizileri"],
  ]);
  expect(manifest.catalogs[5]!.extra[0]).toEqual({ name: "genre", isRequired: true, options: ["Yerli", "Dram"] });
  expect(linter.lintManifest(manifest)).toMatchObject({ valid: true, errors: [], warnings: [] });
});

test("yalnızca seçilen türler sunulur, seçilmemişse tanım canlıdaki gibi kalır", () => {
  expect(buildManifest({ home: [ref("Spor")], discover: [shelfRef("movie", "Dram")] }, 1).types).toEqual(["tv", "movie"]);
  const plain = buildManifest(selection, 1);
  expect([plain.resources, plain.types, plain.idPrefixes]).toEqual([["catalog", "meta", "stream"], ["tv"], ["bizimtv:"]]);
});

test("ana sayfa sınırı üç türün toplamıdır", () => {
  const home = [...Array.from({ length: 10 }, (_, i) => ref(`K${i}`)), shelfRef("movie", "Dram")];
  expect(checkSelection({ home, discover: [] })).toBe("home_many");
});

test("raflar Keşfet'te açık gelir, yetişkin raf kapalı; yer yetmezse canlı önce sığar", () => {
  const lists = [category("Spor"), shelf("movie", "Dram"), shelf("movie", "Gece", true), shelf("series", "Dram")];
  expect(defaultSelection(lists)).toEqual({ home: [], discover: [ref("Spor"), shelfRef("movie", "Dram"), shelfRef("series", "Dram")] });
  const previous = { known: new Set([categoryId("Spor"), refId("Dram", "movie")]), selection: { home: [], discover: [ref("Spor")] } };
  expect(defaultSelection(lists, previous).discover).toEqual([ref("Spor"), shelfRef("series", "Dram")]);
  const many = Array.from({ length: 900 }, (_, i) => category(`Uzun Kategori Adı ${i}`));
  expect(defaultSelection([...many, shelf("movie", "Dram")]).discover.some((c) => "kind" in c)).toBe(false);
});

test("sayfadan gelen seçimin kimliği addan ve türden yeniden türetilir", () => {
  expect(readRefs([{ id: "uydurma", name: "Dram", kind: "movie" }, { name: "Dram" }, { name: "Dram", kind: "baska" }, null, 5])).toEqual([
    shelfRef("movie", "Dram"), ref("Dram"), ref("Dram"), ref(""), ref(""),
  ]);
  expect(readRefs("x")).toEqual([]);
});

test("Keşfet'te kategori yoksa seçeneksiz katalog sunulmaz", () => {
  expect(buildManifest({ home: [ref("Spor")], discover: [] }, 1).catalogs.map((c) => c.id)).toEqual([categoryId("Spor"), "ara"]);
});

test.each(["Çocuk & Aile", "TR/Spor", "%50 = HD", "A+B?#"])("özel karakterli kategori: %s", (name) => {
  expect(parseRoute(`/catalog/tv/tum/genre=${encodeURIComponent(name)}&skip=100.json`)).toEqual({
    kind: "catalog",
    type: "tv",
    id: "tum",
    extra: { genre: name, skip: "100" },
  });
});

test("diğer yollar", () => {
  expect(parseRoute("/manifest.json")).toEqual({ kind: "manifest" });
  expect(parseRoute("/catalog/tv/c1.json")).toEqual({ kind: "catalog", type: "tv", id: "c1", extra: {} });
  expect(parseRoute("/meta/tv/bizimtv%3Ax1.json")).toEqual({ kind: "meta", type: "tv", id: "bizimtv:x1" });
  expect(parseRoute("/stream/tv/bizimtv:x1.json")).toEqual({ kind: "stream", type: "tv", id: "bizimtv:x1" });
  expect(parseRoute("/catalog/movie/filmler/genre=Aksiyon.json")).toEqual({ kind: "catalog", type: "movie", id: "filmler", extra: { genre: "Aksiyon" } });
  expect(parseRoute("/stream/series/tt0903747%3A1%3A2.json")).toEqual({ kind: "stream", type: "series", id: "tt0903747:1:2" });
});

test.each(["/", "/catalog/music/x.json", "/catalog/tv/%E0%A4%A.json", "/stream/tv/a/b.json", "/catalog/tv/a", "/x/tv/a.json"])(
  "geçersiz yol %s",
  (path) => expect(parseRoute(path)).toBeNull(),
);

test("varsayılan seçim: ana sayfa boş, yetişkin kapalı, bütçeye sığar", () => {
  const many = Array.from({ length: 900 }, (_, i) => category(`Uzun Kategori Adı ${i}`, [], i === 0));
  const defaults = defaultSelection(many);
  expect(defaults.home).toEqual([]);
  expect(defaults.discover[0]!.name).toBe("Uzun Kategori Adı 1");
  expect(defaults.discover.length).toBeGreaterThan(100);
  expect(manifestBytes(defaults)).toBeLessThanOrEqual(MANIFEST_BUDGET);
});

test("varsayılan seçime 10 ana sayfa satırı eklenince de bütçe aşılmaz", () => {
  const many = Array.from({ length: 900 }, (_, i) => category(`TR | Uzun Kategori Adı ${i}`));
  const { discover } = defaultSelection(many);
  expect(checkSelection({ home: discover.slice(0, 10), discover })).toBeNull();
});

test("sağlayıcı değişince bilinen kategoriler seçimini korur, yeniler açık gelir", () => {
  const previous = {
    known: new Set(["Spor", "Haber", "Belgesel", "Gitti"].map(categoryId)),
    selection: { home: [ref("Spor"), ref("Gitti")], discover: [ref("Spor"), ref("Belgesel"), ref("Gitti")] },
  };
  const categories = [category("Haber"), category("Yeni"), category("Spor"), category("Belgesel"), category("Gece", [], true)];
  expect(defaultSelection(categories, previous)).toEqual({ home: [ref("Spor")], discover: [ref("Yeni"), ref("Spor"), ref("Belgesel")] });
});

test("sağlayıcı değişince yer dolarsa eski seçim yenilerden önce gelir", () => {
  const many = Array.from({ length: 900 }, (_, i) => category(`TR | Uzun Kategori Adı ${i}`));
  const last = { id: many[899]!.id, name: many[899]!.name };
  const proposal = defaultSelection(many, { known: new Set([last.id]), selection: { home: [last], discover: [last] } });
  expect(proposal.discover.at(-1)).toEqual(last);
  expect(checkSelection(proposal)).toBeNull();
});

test("az kategoride hepsi açık gelir", () => {
  expect(defaultSelection([category("A"), category("B")]).discover.map((c) => c.name)).toEqual(["A", "B"]);
});

test("seçim denetimi", () => {
  const long = Array.from({ length: 900 }, (_, i) => ref(`Uzun Kategori Adı ${i}`));
  expect(checkSelection({ home: [], discover: [] })).toBe("home_empty");
  expect(checkSelection({ home: long.slice(0, 11), discover: [] })).toBe("home_many");
  expect(checkSelection({ home: long.slice(0, 1), discover: long })).toBe("too_big");
  expect(checkSelection(selection)).toBeNull();
});

test("arama Türkçe harf, büyük-küçük harf ve sözcük sırası aramaz", () => {
  const categories = [category("Spor", [{ id: "x1", name: "TR: ŞİMŞEK SPOR HD" }, { id: "x2", name: "Haber" }])];
  expect(searchChannels(categories, "spor simsek").map((c) => c.id)).toEqual(["x1"]);
  expect(searchChannels(categories, "ŞİMŞEK")).toHaveLength(1);
  expect(searchChannels(categories, "  ")).toEqual([]);
});

test("arama en çok 100 sonuç verir", () => {
  const channels = Array.from({ length: 150 }, (_, i) => ({ id: `x${i}`, name: `Kanal ${i}` }));
  expect(searchChannels([category("A", channels)], "kanal")).toHaveLength(100);
});

test("sayfalama", () => {
  const channels = Array.from({ length: 150 }, (_, i) => ({
    id: `x${i}`,
    name: `K${i}`,
    ...(i ? { logo: "http://logo.example/a.png" } : {}),
  }));
  expect([0, 100, 200].map((skip) => catalogBody(channels, skip).metas.length)).toEqual([100, 50, 0]);
  expect(catalogBody(channels, 0).metas[0]).toEqual({ id: "bizimtv:x0", type: "tv", name: "K0", posterShape: "square" });
  expect(catalogBody(channels, 0, "Spor").metas[1]).toEqual({
    id: "bizimtv:x1", type: "tv", name: "K1", posterShape: "square", poster: "http://logo.example/a.png", genres: ["Spor"],
  });
});

const hour = 3_600_000;
const evening = Date.parse("2026-12-26T17:00:00Z");
const news = { title: "Ana Haber", start: evening, end: evening + hour };
const series = { title: "Dizi", start: evening + hour, end: evening + 2 * hour };

test("şimdiki ve sonraki program Türkiye saatiyle yazar", () => {
  const { meta } = metaBody({ id: "x1", name: "TRT 1" }, "Ulusal", [news, series], evening + 1);
  expect(meta.description).toBe("Ulusal\n\nŞimdi  20:00–21:00  Ana Haber\nSonra  21:00–22:00  Dizi");
  expect(meta.id).toBe("bizimtv:x1");
});

test("arada program yoksa yalnızca sonraki yazar, hiç yoksa kategori kalır", () => {
  const channel = { id: "x1", name: "TRT 1" };
  expect(metaBody(channel, "Ulusal", [series], evening).meta.description).toBe("Ulusal\n\nSonra  21:00–22:00  Dizi");
  expect(metaBody(channel, "Ulusal", [news], evening + 5 * hour).meta.description).toBe("Ulusal");
});

const GATE = "https://b.example/k";

test("Xtream yayınları kapıyı gösterir, HLS önce, adreste hesap bilgisi yok", () => {
  const { streams } = streamBody({ id: "x1", name: "A" }, xtream(), ["ts", "m3u8"], GATE);
  expect(streams.map((s) => [s.description, s.url])).toEqual([
    ["HLS", `${GATE}/yayin/x1.m3u8`],
    ["TS (HLS açılmazsa)", `${GATE}/yayin/x1.ts`],
  ]);
});

test("sağlayıcı tek biçim veriyorsa o, hiç bildirmiyorsa ikisi sunulur", () => {
  const count = (formats: ("m3u8" | "ts")[]) => streamBody({ id: "x1", name: "A" }, xtream(), formats, GATE).streams.map((s) => s.description);
  expect(count(["ts"])).toEqual(["TS"]);
  expect(count([])).toEqual(["HLS", "TS (HLS açılmazsa)"]);
});

test("TS istenirse önce o durur", () => {
  const { streams } = streamBody({ id: "x1", name: "A" }, xtream(), ["m3u8", "ts"], GATE, "ts");
  expect(streams.map((s) => [s.description, s.url])).toEqual([
    ["TS", `${GATE}/yayin/x1.ts`],
    ["HLS (TS açılmazsa)", `${GATE}/yayin/x1.m3u8`],
  ]);
  expect(streamBody({ id: "x1", name: "A" }, xtream(), ["m3u8"], GATE, "ts").streams.map((s) => s.description)).toEqual(["HLS"]);
});

test("M3U yayını da kapıyı gösterir, biçim adresten anlaşılır", () => {
  const m3u = { kind: "m3u", url: "http://p.example/" } as const;
  const streams = (url: string) => streamBody({ id: "m1", name: "A", url }, m3u, [], GATE).streams;
  expect(streams("http://p.example/k?a=1")).toEqual([
    { name: "BizimTV", description: "Yayın", url: `${GATE}/yayin/m1.akis`, behaviorHints: { notWebReady: true } },
  ]);
  expect(streams("http://p.example/k.ts")[0]!.url).toBe(`${GATE}/yayin/m1.ts`);
});

test("kapının hedefi sağlayıcının adresidir", () => {
  const m3u = { kind: "m3u", url: "http://p.example/" } as const;
  const url = "http://p.example/k?a=1";
  expect(streamTarget({ id: "x1", name: "A" }, xtream(), "ts")).toBe("http://panel.example:8080/live/kullanici/parola/1.ts");
  expect(streamTarget({ id: "x1", name: "A" }, xtream(), "akis")).toBeUndefined();
  expect(streamTarget({ id: "m1", name: "A", url }, m3u, "akis")).toBe(url);
  expect(streamTarget({ id: "m1", name: "A" }, m3u, "ts")).toBeUndefined();
});

test("bilgi kartı", () => {
  expect(infoCard("expired")).toMatchObject({ id: "bizimtv:bilgi-expired", type: "tv", name: "Hesabın süresi dolmuş" });
  expect(infoCard("category_gone").name).toBe("Bu kategori listede artık yok");
  expect([infoCodeOf("bizimtv:bilgi-expired"), infoCodeOf("bizimtv:bilgi-yok"), infoCodeOf("bizimtv:x1")]).toEqual(["expired", null, null]);
});
