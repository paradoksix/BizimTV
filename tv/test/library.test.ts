import { expect, test, vi } from "vitest";
import { parseSource } from "../../src/core/source.ts";
import type { Account, Fetch, M3uSource, XtreamSource } from "../../src/core/types.ts";
import { viaPanel, xtream } from "../../test/core/helpers.ts";
import type { Layout } from "../src/layout.ts";
import { connect, Library, streams, tvFetch } from "../src/library.ts";
import type { Archive, LiveList } from "../src/types.ts";

const DAY = 86_400_000;
const link = (username: string) => parseSource({ kind: "m3u", url: `http://panel.example:8080/get.php?username=${username}&password=parola&type=m3u_plus` });
/** İstekleri sayar; `broken` açıkken sağlayıcı 500 verir. */
function panel() {
  const state = { broken: false, urls: [] as string[] };
  const f: Fetch = async (url, init) => {
    state.urls.push(url);
    return state.broken ? new Response("", { status: 500 }) : viaPanel(url, init);
  };
  return Object.assign(f, { state });
}
function library(source = xtream() as XtreamSource | M3uSource, f: Fetch = viaPanel, saved?: LiveList, savedArchive?: Archive) {
  const kept: LiveList[] = [];
  const archives: Archive[] = [];
  let changes = 0;
  const one = new Library({
    source, fetch: f, now: () => Date.now(), save: async (list) => void kept.push(list), saveArchive: async (archive) => void archives.push(archive), onChange: () => changes++,
    ...(saved ? { saved } : {}), ...(savedArchive ? { savedArchive } : {}),
  });
  return { one, kept, archives, changes: () => changes };
}

test("liste gelir; yetişkin kategorisi yok, numara sağlayıcının sırası", async () => {
  const { one, kept, changes } = library();
  expect([one.categories, one.at]).toEqual([[], undefined]);
  await one.refresh();
  expect(one.categories.map(({ name }) => name)).toEqual(["Ulusal Kanallar", "Spor", "Haber", "Çocuk & Aile"]);
  expect([one.hidden, one.adult.map(({ name }) => name)]).toEqual([[], ["Yetişkin"]]);
  expect(one.categories[1]!.channels.map(({ name, no }) => [name, no])).toEqual([["ŞİMŞEK SPOR HD", 4], ["Spor Yedek", 8]]);
  expect([kept.length, changes(), one.problem]).toEqual([1, 1, undefined]);
  expect(one.at).toBeGreaterThan(Date.now() - 5_000);
  expect(one.account).toMatchObject({ maxConnections: 1, formats: ["m3u8", "ts"] });
});

test("yenileme başarısızsa eski liste kalır, nedeni görünür, düzelince silinir", async () => {
  const f = panel();
  const first = library(xtream(), f);
  await first.one.refresh();
  const { one, kept, changes } = library(xtream(), f, first.kept[0]!);
  expect(one.categories).toHaveLength(4);
  f.state.broken = true;
  await one.refresh();
  expect([one.problem, one.categories.length, one.at, kept.length, changes()]).toEqual(["unreachable", 4, first.kept[0]!.at, 0, 1]);
  f.state.broken = false;
  await one.refresh();
  expect([one.problem, kept.length]).toEqual([undefined, 1]);
});

test("süresi dolan hesap ayrı söylenir", async () => {
  const { one } = library(xtream("suresi-dolmus"));
  await one.refresh();
  expect(one.problem).toBe("expired");
});

test("aynı anda iki yenileme tek iştir", async () => {
  const f = panel();
  const { one } = library(xtream(), f);
  await Promise.all([one.refresh(), one.refresh()]);
  expect(f.state.urls.filter((url) => url.includes("get_live_streams"))).toHaveLength(1);
});

test("liste kaydedilemese de görünür", async () => {
  const one = new Library({ source: xtream(), fetch: viaPanel, now: Date.now, save: async () => { throw new Error("depo"); }, saveArchive: async () => { throw new Error("depo"); }, onChange: () => {} });
  await one.refresh();
  await one.refreshArchive();
  expect([one.categories.length, one.problem, one.shelves("movie").length]).toEqual([4, undefined, 2]);
});

test("ilk bağlantı: API'si olmayan sağlayıcı kalıcı olarak M3U sayılır", async () => {
  const { source, list } = await connect(link("apisiz"), viaPanel, DAY);
  expect(source).toEqual({ kind: "m3u", url: (link("apisiz") as XtreamSource).m3uUrl });
  expect(list.at).toBe(DAY);
  expect(list.categories.flatMap(({ channels }) => channels.map(({ no }) => no)).sort()).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  await expect(connect(xtream("apisiz"), viaPanel, DAY)).rejects.toMatchObject({ code: "bad_response" });
});

test("ilk bağlantı: API çalışıyorsa Xtream kalır, hesap hatası ve geçici arıza M3U'ya düşürmez", async () => {
  expect((await connect(link("kullanici"), viaPanel, DAY)).source).toMatchObject({ kind: "xtream" });
  await expect(connect(link("suresi-dolmus"), viaPanel, DAY)).rejects.toMatchObject({ code: "expired" });
  const f = panel();
  f.state.broken = true;
  await expect(connect(link("kullanici"), f, DAY)).rejects.toMatchObject({ code: "unreachable" });
  expect(f.state.urls.some((url) => url.includes("get.php"))).toBe(false);
});

test("var olan hesapta yenileme M3U okumaz: kanal kimlikleri değişirdi", async () => {
  const f = panel();
  const { one } = library(link("apisiz"), f);
  await one.refresh();
  expect(one.problem).toBe("bad_response");
  expect(f.state.urls.some((url) => url.includes("get.php"))).toBe(false);
});

test("boş liste hatadır", async () => {
  await expect(connect(xtream("bos"), viaPanel, DAY)).rejects.toMatchObject({ code: "empty" });
});

test("sağlayıcının yanıtı önbelleğe yazılmaz: adresinde ve gövdesinde şifre vardır", async () => {
  const sent: unknown[] = [];
  vi.stubGlobal("fetch", async (_: string, init: unknown) => (sent.push(init), new Response("")));
  const { signal } = new AbortController();
  await tvFetch("http://panel.example", { signal, headers: { a: "b" } });
  await tvFetch("http://panel.example");
  vi.unstubAllGlobals();
  expect(sent).toEqual([{ cache: "no-store", signal }, { cache: "no-store" }]);
});

const account = (...formats: Account["formats"]): Account => ({ status: "active", formats });
const channel = { id: "x7", name: "A" };
const made = (given: Account, remembered?: "ts" | "m3u8") => streams(xtream(), given, channel, remembered);

test("yayın adresleri: önce HLS, yalnızca verilen biçimler, hatırlanan başta", () => {
  expect(made(account("m3u8", "ts"))).toEqual([
    { url: "http://panel.example:8080/live/kullanici/parola/7.m3u8", format: "m3u8" },
    { url: "http://panel.example:8080/live/kullanici/parola/7.ts", format: "ts" },
  ]);
  const order = (...args: Parameters<typeof made>) => made(...args).map(({ format }) => format);
  expect(order(account("ts", "m3u8"))).toEqual(["m3u8", "ts"]);
  expect(order(account("ts"))).toEqual(["ts"]);
  expect(order(account())).toEqual(["m3u8", "ts"]);
  expect(order(account("m3u8", "ts"), "ts")).toEqual(["ts", "m3u8"]);
  // Sağlayıcı artık vermiyorsa hatırlanan denenmez
  expect(order(account("m3u8"), "ts")).toEqual(["m3u8"]);
});

test("M3U kanalının yalnızca kendi adresi denenir", () => {
  const url = "http://liste.example/1.ts";
  expect(streams({ kind: "m3u", url: "http://liste.example" }, account(), { ...channel, url }, "m3u8")).toEqual([{ url }]);
});

test("sağlayıcının çok uzun adları kısaltılır, aşırı büyük liste alınmaz", async () => {
  const long = "A".repeat(2_000_000);
  const serve = (streams: object[]): Fetch => async (url, init) => {
    const action = new URL(url).searchParams.get("action");
    if (action === "get_live_categories") return Response.json([{ category_id: "1", category_name: long }]);
    return action === "get_live_streams" ? Response.json(streams) : viaPanel(url, init);
  };
  const { categories } = (await connect(xtream(), serve([{ stream_id: 1, name: long, category_id: "1", stream_icon: `http://logo.example/${long}` }]), DAY)).list;
  expect([categories[0]!.name.length, categories[0]!.channels[0]!.name.length, categories[0]!.channels[0]!.logo]).toEqual([200, 200, undefined]);
  const many = Array.from({ length: 100_001 }, (_, i) => ({ stream_id: i, name: "A", category_id: "1" }));
  await expect(connect(xtream(), serve(many), DAY)).rejects.toMatchObject({ code: "too_large" });
});

test("kaydın sınırına kategorilerin adı ve kaçışlı harfler de girer", async () => {
  const serve = (count: number, name: string, title: string): Fetch => async (url, init) => {
    const action = new URL(url).searchParams.get("action")!;
    const rows = (row: (i: number) => object) => Response.json(Array.from({ length: count }, (_, i) => row(i)));
    if (action.endsWith("categories")) return rows((i) => ({ category_id: `${i}`, category_name: `${i} ${name}` }));
    if (action.endsWith("streams")) return rows((i) => ({ stream_id: i, name: `${i} ${title}`, category_id: `${i}` }));
    return viaPanel(url, init);
  };
  for (const f of [serve(50_000, "A".repeat(190), "Kanal"), serve(12_000, "A", "\u0001".repeat(190))]) {
    const { one, kept, archives } = library(xtream(), wide(async (url, init) => (url.includes("action=") ? f(url, init) : viaPanel(url, init))));
    await one.refresh();
    await one.refreshArchive();
    for (const saved of [kept[0], archives[0]]) expect(sizeOf(saved)).toBeLessThan(11_000_000);
    expect(all(kept[0]!).length).toBeGreaterThan(5_000);
  }
}, 20_000);

/** Kanalları verilen gibi gönderen sağlayıcı. */
const channels = (count: number, more: (i: number) => object = () => ({})): Fetch => async (url, init) => {
  const action = new URL(url).searchParams.get("action");
  if (action === "get_live_categories") return Response.json(Array.from({ length: 200 }, (_, i) => ({ category_id: `${i}`, category_name: `Kategori ${i}` })));
  return action === "get_live_streams" ? Response.json(Array.from({ length: count }, (_, i) => ({ stream_id: i, name: `Uydurma Kanal ${i}`, category_id: `${i % 200}`, ...more(i) }))) : viaPanel(url, init);
};
const wide = (f: Fetch): Fetch => Object.assign(f, { maxBytes: 512 * 1024 * 1024 });
const sizeOf = (value: unknown) => JSON.stringify(value).length;
const all = (list: LiveList) => list.categories.flatMap((category) => category.channels);

test("olağan büyük listenin kaydı eksiksizdir", async () => {
  const { one, kept } = library(xtream(), wide(channels(20_000, (i) => ({ stream_icon: `http://logo.example/kanal/${i}.png` }))));
  await one.refresh();
  expect([all(kept[0]!).length, all(kept[0]!).filter(({ logo }) => logo).length, one.categories.length]).toEqual([20_000, 20_000, 200]);
});

test("şişirilmiş listenin kaydı sınırlıdır: önce logolar düşer, bu açılışta kanalların hepsi durur", async () => {
  const { one, kept } = library(xtream(), wide(channels(100_000, (i) => ({ stream_icon: `http://logo.example/${"a".repeat(2_000)}${i}` }))));
  await one.refresh();
  expect(sizeOf(kept[0])).toBeLessThan(11_000_000);
  const [saved, shown] = [all(kept[0]!), one.categories.flatMap((category) => category.channels)];
  expect([saved.length, shown.length, shown.filter(({ logo }) => logo).length]).toEqual([100_000, 100_000, 100_000]);
  const left = saved.filter(({ logo }) => logo).length;
  expect(left).toBeGreaterThan(0);
  expect(left).toBeLessThan(5_000);
  expect(kept[0]!.at).toBe(one.at);
});

test("logosuz da sığmayan listenin kaydından sondaki kanallar düşer; boşalan kategori kalmaz", async () => {
  const lines = Array.from({ length: 30_000 }, (_, i) => `#EXTINF:-1 group-title="Kategori ${Math.floor(i / 100)}",Kanal ${i}\nhttp://yayin.example/${"b".repeat(1_500)}/${i}.ts`);
  const { one, kept } = library({ kind: "m3u", url: "http://liste.example/a.m3u" }, wide(async () => new Response(`#EXTM3U\n${lines.join("\n")}`)));
  await one.refresh();
  expect(sizeOf(kept[0])).toBeLessThan(11_000_000);
  const saved = all(kept[0]!);
  expect(saved.length).toBeGreaterThan(5_000);
  expect(saved.at(-1)!.name).toBe(`Kanal ${saved.length - 1}`);
  expect([one.categories.length, kept[0]!.categories.every((category) => category.channels.length > 0)]).toEqual([300, true]);
  expect(one.categories.flatMap((category) => category.channels).length).toBe(30_000);
});

const names = (one: Library, kind: "movie" | "series") => one.shelves(kind).map(({ name }) => name);

test("film ve diziler kanallardan sonra gelir; yetişkin rafı ayrı durur", async () => {
  const { one, archives, changes } = library();
  await one.refresh();
  expect([changes(), one.shelves("movie"), one.archiveProblem("movie")]).toEqual([1, [], false]);
  await one.refreshArchive();
  expect([changes(), archives.length]).toEqual([2, 1]);
  expect([names(one, "movie"), names(one, "series")]).toEqual([["Klasikler", "Yerli"], ["Yerli"]]);
  expect(one.adultShelves("movie").map(({ name }) => name)).toEqual(["Yetişkin Filmler"]);
  expect([one.hiddenShelves("movie"), one.adultShelves("series")]).toEqual([[], []]);
  expect(archives[0]!.at).toBeGreaterThan(Date.now() - 5_000);
  // Kayıttan açılınca istek beklenmez
  const again = library(xtream(), viaPanel, undefined, archives[0]);
  expect([names(again.one, "movie"), again.one.adultShelves("movie").length]).toEqual([["Klasikler", "Yerli"], 1]);
});

test("kanallar okunamasa da film ve diziler denenir", async () => {
  const f: Fetch = async (url, init) => (url.includes("get_live") ? new Response("", { status: 500 }) : viaPanel(url, init));
  const { one } = library(xtream(), f);
  await one.refresh();
  await one.refreshArchive();
  expect([one.problem, names(one, "movie").length]).toEqual(["unreachable", 2]);
});

test("okunamayan tür eskisi kalır, öteki yenilenir", async () => {
  const first = library();
  await first.one.refreshArchive();
  const old = structuredClone(first.archives[0]!);
  old.shelves.movie![0]!.name = old.shelves.series![0]!.name = "Eski";
  const half: Fetch = async (url, init) => (url.includes("series") ? new Response("", { status: 500 }) : viaPanel(url, init));
  const { one, archives, changes } = library(xtream(), half, undefined, old);
  await one.refreshArchive();
  expect([names(one, "movie"), names(one, "series")]).toEqual([["Klasikler", "Yerli"], ["Eski"]]);
  expect([one.archiveProblem("movie"), one.archiveProblem("series"), changes()]).toEqual([false, true, 1]);
  expect([archives[0]!.shelves.movie![0]!.name, archives[0]!.shelves.series![0]!.name]).toEqual(["Klasikler", "Eski"]);
  // İkisi de okunamazsa kayıt değişmez
  const broken = panel();
  broken.state.broken = true;
  const none = library(xtream(), broken, undefined, old);
  await none.one.refreshArchive();
  expect([none.archives, names(none.one, "movie")[0], none.one.archiveProblem("movie")]).toEqual([[], "Eski", true]);
});

test("M3U hesabında film ve dizi istenmez", async () => {
  const f = panel();
  const { one, archives, changes } = library({ kind: "m3u", url: "http://panel.example:8080/get.php" }, f);
  await one.refreshArchive();
  expect([f.state.urls, one.shelves("movie"), one.shelves("series"), one.archiveProblem("movie"), archives, changes()]).toEqual([[], [], [], false, [], 0]);
});

test("aynı anda iki film listesi istenmez", async () => {
  const f = panel();
  const { one } = library(xtream(), f);
  await Promise.all([one.refreshArchive(), one.refreshArchive()]);
  expect(f.state.urls.filter((url) => url.includes("get_vod_streams"))).toHaveLength(1);
});

test("film adları kısaltılır, tür başına en çok 100.000 öğe alınır", async () => {
  const long = "A".repeat(5_000);
  const f: Fetch = async (url, init) => {
    const action = new URL(url).searchParams.get("action");
    if (action === "get_vod_categories") return Response.json([{ category_id: "1", category_name: long }, { category_id: "2", category_name: "İkinci" }]);
    if (action === "get_vod_streams") return Response.json(Array.from({ length: 100_010 }, (_, i) => ({ stream_id: i, name: i === 5 ? long : "A", category_id: i < 99_995 ? "1" : "2", added: String(i), stream_icon: `http://afis.example/${i === 5 ? long : i}` })));
    return viaPanel(url, init);
  };
  const { one } = library(xtream(), f);
  await one.refreshArchive();
  const [first, second] = one.shelves("movie");
  expect([first!.name.length, first!.titles.length, second!.titles.length]).toEqual([200, 99_995, 5]);
  const cut = first!.titles.find(({ id }) => id === "f5")!;
  expect([cut.name.length, cut.poster]).toEqual([200, undefined]);
});

// Ayrıntı

const film3 = { id: "f3", name: "Köyün Traktörü", added: 0, ext: "mkv" };
const dizi1 = { id: "d1", name: "Pioneer One", added: 0 };

test("film ve dizi ayrıntısı gelir; 20 dakika yeniden istenmez", async () => {
  vi.useFakeTimers({ toFake: ["Date"] });
  const f = panel();
  const { one } = library(xtream(), f);
  expect(await one.info(film3)).toMatchObject({ plot: "Bir köy, bir traktör.", year: 2016, genres: ["Komedi", "Dram"], cast: ["Uydurma Oyuncu", "Öteki Oyuncu"] });
  expect((await one.info(dizi1)).episodes?.map(({ id, season, episode }) => [id, season, episode])).toEqual([["101", 1, 1], ["102", 1, 2]]);
  await Promise.all([one.info(film3), one.info(film3)]);
  expect(f.state.urls).toHaveLength(2);
  vi.setSystemTime(Date.now() + 20 * 60_000);
  await Promise.all([one.info(film3), one.info(film3)]);
  expect(f.state.urls).toHaveLength(3);
  vi.useRealTimers();
});

test("okunamayan ayrıntı hata verir ve saklanmaz; boş ayrıntı hata değildir", async () => {
  const f = panel();
  const { one } = library(xtream(), f);
  f.state.broken = true;
  await expect(one.info(dizi1)).rejects.toMatchObject({ code: "unreachable" });
  f.state.broken = false;
  expect((await one.info(dizi1)).episodes).toHaveLength(2);
  expect((await one.info({ ...dizi1, id: "d999" })).episodes).toEqual([]);
  expect(await one.info({ ...film3, id: "f999" })).toEqual({});
});

test("bölümleri boş gelen dizi saklanmaz, yeniden açınca yeniden sorulur", async () => {
  let episodes = {};
  let asked = 0;
  const f: Fetch = async (url, init) => (url.includes("get_series_info") ? (asked++, Response.json({ info: {}, episodes })) : viaPanel(url, init));
  const { one } = library(xtream(), f);
  expect((await one.info(dizi1)).episodes).toEqual([]);
  episodes = { 1: [{ id: "7", episode_num: 1 }] };
  expect((await one.info(dizi1)).episodes).toHaveLength(1);
  expect((await one.info(dizi1)).episodes).toHaveLength(1);
  expect(asked).toBe(2);
});

test("sağlayıcı diziyi yenileyince ayrıntısı yeniden sorulur; değişmeyenin bellekteki kalır", async () => {
  const f = panel();
  const { one } = library(xtream(), f);
  const asked = () => f.state.urls.filter((url) => url.includes("info")).length;
  await one.info(dizi1);
  await one.refreshArchive();
  await one.info(dizi1);
  expect(asked()).toBe(1);
  await one.info({ ...dizi1, added: 5 });
  await one.info({ ...dizi1, added: 5 });
  expect(asked()).toBe(2);
});

test("bellekte en çok 50 ayrıntı durur", async () => {
  const f = panel();
  const { one } = library(xtream(), f);
  for (let i = 1; i <= 51; i++) await one.info({ ...film3, id: `f${i}` });
  await one.info({ ...film3, id: "f51" });
  expect(f.state.urls).toHaveLength(51);
  await one.info({ ...film3, id: "f1" });
  expect(f.state.urls).toHaveLength(52);
});

test("ayrıntının metinleri sınırlıdır", async () => {
  const long = "A".repeat(50_000);
  const f: Fetch = async () => Response.json({
    info: { plot: long, cast: Array(500).fill("Oyuncu").join(","), genre: Array(20).fill(long).join(","), duration: long, backdrop_path: `http://a.example/${long}` },
    episodes: { 1: Array.from({ length: 6_000 }, (_, i) => ({ id: i, episode_num: i + 1, title: long.slice(0, 300) })) },
  });
  const { one } = library(xtream(), f);
  const info = await one.info(dizi1);
  expect([info.plot!.length, info.cast!.length, info.genres!.length, info.genres![0]!.length, info.runtime, info.background]).toEqual([2_000, 20, 10, 200, undefined, undefined]);
  expect([info.episodes!.length, info.episodes![0]!.title.length]).toEqual([5_000, 200]);
});

test("saklanan arşivin bütünü sınırlıdır: önce afişler, sonra filmler düşer", async () => {
  const serve = (count: number, name: string, poster: string): Fetch => async (url, init) => {
    const action = new URL(url).searchParams.get("action");
    if (action === "get_vod_categories") return Response.json([{ category_id: "1", category_name: "A" }]);
    if (action === "get_vod_streams") return Response.json(Array.from({ length: count }, (_, i) => ({ stream_id: i, name, category_id: "1", stream_icon: poster })));
    return viaPanel(url, init);
  };
  const read = async (f: Fetch) => {
    const { one, archives } = library(xtream(), Object.assign(f, { maxBytes: 64 * 1024 * 1024 }));
    await one.refreshArchive();
    const titles = one.shelves("movie").flatMap((shelf) => shelf.titles);
    return { size: JSON.stringify(archives[0]).length, titles: titles.length, posters: titles.filter(({ poster }) => poster).length };
  };
  const wide = await read(serve(20_000, "Film", `http://afis.example/${"a".repeat(2_000)}`));
  expect(wide.titles).toBe(20_000);
  expect(wide.posters).toBeGreaterThan(1_000);
  expect(wide.size).toBeLessThan(11_000_000);
  const long = await read(serve(90_000, "A".repeat(200), ""));
  expect(long.size).toBeLessThan(11_000_000);
  expect(long.titles).toBeGreaterThan(30_000);
  // Olağan büyük arşiv olduğu gibi kalır
  expect(await read(serve(40_000, "Uydurma Film (2001)", "http://afis.example/w500/abcdefghijklmnopqrstuvwxyz.jpg"))).toMatchObject({ titles: 40_000, posters: 40_000 });
});

test("aşırı uzun kimlik alınmaz, çok büyük ayrıntı okunmaz", async () => {
  const id = "9".repeat(1_000);
  let pad = "";
  const f: Fetch = async (url, init) => {
    const action = new URL(url).searchParams.get("action");
    if (action === "get_vod_categories") return Response.json([{ category_id: "1", category_name: "A" }]);
    if (action === "get_vod_streams") return Response.json([{ stream_id: id, name: "Uzun", category_id: "1" }, { stream_id: 5, name: "Kısa", category_id: "1" }]);
    if (action === "get_series_info") return Response.json({ pad, episodes: { 1: [{ id, episode_num: 1 }, { id: 7, episode_num: 2 }] } });
    return viaPanel(url, init);
  };
  const { one } = library(xtream(), Object.assign(f, { maxBytes: 64 * 1024 * 1024 }));
  await one.refreshArchive();
  expect(one.shelves("movie").flatMap(({ titles }) => titles.map(({ name }) => name))).toEqual(["Kısa"]);
  expect((await one.info(dizi1)).episodes!.map((episode) => episode.id)).toEqual(["7"]);
  pad = "A".repeat(5 * 1024 * 1024);
  await expect(one.info({ ...dizi1, id: "d2" })).rejects.toMatchObject({ code: "too_large" });
});

// Kategori seçimi

const plain = (change: Partial<Layout> = {}): Layout => ({
  adult: false, hidden: new Set(), sort: { live: "provider", movie: "provider", series: "provider" }, manual: { live: [], movie: [], series: [] }, ...change,
});
async function full() {
  const { one } = library();
  await Promise.all([one.refresh(), one.refreshArchive()]);
  const idOf = (name: string) => [...one.categories, ...one.adult, ...one.shelves("movie"), ...one.shelves("series"), ...one.adultShelves("movie")].find((group) => group.name === name)!.id;
  return { one, idOf };
}
const live = (one: Library) => one.categories.map(({ name }) => name);

test("yalnızca değişen bölüm yeniden kurulur", async () => {
  const { one, idOf } = await full();
  expect(one.arrange(plain())).toEqual([]);
  const { categories } = one;
  const dizi = one.shelves("series");
  const hidden = new Set([idOf("Klasikler")]);
  expect(one.arrange(plain({ hidden }))).toEqual(["movie"]);
  expect([names(one, "movie"), one.hiddenShelves("movie").map(({ name }) => name)]).toEqual([["Yerli"], ["Klasikler"]]);
  expect([one.categories === categories, one.shelves("series") === dizi]).toEqual([true, true]);
  expect(one.arrange(plain({ hidden: new Set(hidden) }))).toEqual([]);
  expect(one.arrange(plain({ sort: { live: "name", movie: "provider", series: "provider" } }))).toEqual(["live", "movie"]);
  expect(live(one)).toEqual(["Çocuk & Aile", "Haber", "Spor", "Ulusal Kanallar"]);
});

test("gizlenen kategorinin kanalı listede yoktur, ötekilerin numarası değişmez", async () => {
  const { one, idOf } = await full();
  one.arrange(plain({ hidden: new Set([idOf("Ulusal Kanallar")]) }));
  expect([live(one), one.hidden.map(({ name }) => name)]).toEqual([["Spor", "Haber", "Çocuk & Aile"], ["Ulusal Kanallar"]]);
  expect(one.categories[0]!.channels.map(({ no }) => no)).toEqual([4, 8]);
});

test("seçim, yenilenen listede de geçerlidir", async () => {
  const { one, idOf } = await full();
  one.arrange(plain({ adult: true, hidden: new Set([idOf("Spor"), idOf("Klasikler")]) }));
  await Promise.all([one.refresh(), one.refreshArchive()]);
  expect([live(one), names(one, "movie"), one.adult]).toEqual([["Ulusal Kanallar", "Haber", "Çocuk & Aile", "Yetişkin"], ["Yerli", "Yetişkin Filmler"], []]);
});

test("yeni filmlere gizli raftan ve kapalı yetişkin rafından film girmez", async () => {
  const { one, idOf } = await full();
  const fresh = () => one.fresh(20).map(({ name }) => name);
  expect(fresh()).not.toContain("Gece Filmi (2001)");
  expect(fresh()).toContain("Yaşayan Ölülerin Gecesi (1968) [Altyazılı]");
  one.arrange(plain({ adult: true, hidden: new Set([idOf("Klasikler")]) }));
  expect(fresh()).toContain("Gece Filmi (2001)");
  expect(fresh()).not.toContain("Yaşayan Ölülerin Gecesi (1968) [Altyazılı]");
});

test("kategorilerin bütünü: geçerli sırayla, gizliler içinde, kapalı yetişkinler dışında", async () => {
  const { one, idOf } = await full();
  const spor = idOf("Spor");
  one.arrange(plain({ hidden: new Set([spor]), sort: { live: "manual", movie: "provider", series: "provider" }, manual: { live: [spor, idOf("Haber")], movie: [], series: [] } }));
  expect(one.groups("live").map(({ name, count, hidden }) => [name, count, hidden])).toEqual([["Ulusal Kanallar", 3, false], ["Spor", 2, true], ["Haber", 1, false], ["Çocuk & Aile", 1, false]]);
  expect(one.groups("movie").map(({ name, count, adult }) => [name, count, adult])).toEqual([["Klasikler", 2, false], ["Yerli", 2, false]]);
  // Taşırken yazılan sırada kapalı yetişkinlerin yeri de durur
  expect(one.order("live")).toEqual([idOf("Ulusal Kanallar"), spor, idOf("Haber"), idOf("Çocuk & Aile"), idOf("Yetişkin")]);
  one.arrange(plain({ adult: true }));
  expect(one.groups("movie").map(({ name, adult }) => [name, adult])).toEqual([["Klasikler", false], ["Yerli", false], ["Yetişkin Filmler", true]]);
  expect(one.groups("series").map(({ id }) => id)).toEqual(one.order("series"));
});
