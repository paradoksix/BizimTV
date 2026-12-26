import { runDurableObjectAlarm, runInDurableObject } from "cloudflare:test";
import { afterEach, expect, test } from "vitest";
import type { Selection } from "../../src/core/types.ts";
import type { Profile } from "../../src/worker/index.ts";
import { Matcher } from "../../src/worker/matcher.ts";
import {
  account, advance, askedNames, breakAccount, catalogFail, HOUR, panelFail, refs, rewrite, saved, selection, shelfRefs, type Stub, usePanel,
} from "./helpers.ts";

usePanel(8082);

const DAY = 24 * HOUR;
const chosen: Selection = {
  home: refs("Spor"),
  discover: [...refs("Spor"), ...shelfRefs("movie", "Klasikler", "Yerli"), ...shelfRefs("series", "Yerli")],
};
const library = async (stub: Stub) => (await stub.status()).library;
const nextAlarm = (stub: Stub) => runInDurableObject(stub, async (_, state) => (await state.storage.getAlarm()) ?? undefined);
/** Eşleştirme bitene kadar alarmı çalıştırır. */
async function match(stub: Stub): Promise<number> {
  for (let rounds = 0; ; rounds++) if (rounds > 20 || !(await runDurableObjectAlarm(stub))) return rounds;
}

afterEach(() => catalogFail(false));

test("kayıttan sonra adlar arka planda eşleşir, iş bitince alarm kalmaz", async () => {
  const { stub } = await saved("kullanici", chosen);
  expect(await library(stub)).toEqual({ titles: 6, matched: 0, waiting: 6 });
  expect(await match(stub)).toBe(1);
  // İki sürümü olan film, yılı bilgisinden öğrenilen film ve dizi.
  expect(await library(stub)).toEqual({ titles: 6, matched: 4, waiting: 0 });
  expect(await nextAlarm(stub)).toBeUndefined();
});

test("film ve dizi seçilmemişse kimseye sorulmaz", async () => {
  const { stub } = await saved();
  expect(await runDurableObjectAlarm(stub)).toBe(true);
  expect(await nextAlarm(stub)).toBeUndefined();
  expect((await stub.status()).library).toBeUndefined();
});

test("yetişkin ve kapalı raftaki adlar kataloğa gitmez", async () => {
  const { stub } = await saved("kullanici", { home: refs("Spor"), discover: shelfRefs("movie", "Klasikler") });
  await catalogFail(false);
  await match(stub);
  expect(await askedNames()).toEqual(["Yaşayan Ölülerin Gecesi"]);
  const adult = await saved("kullanici", { home: refs("Spor"), discover: shelfRefs("movie", "Yetişkin Filmler") });
  await match(adult.stub);
  expect(await askedNames()).not.toContain("Gece Filmi");
});

test("bir turda en çok 45 dış istek yapılır, sonraki tur 20 saniye sonradır", async () => {
  const { stub } = await saved("genis-arsiv", { home: refs("Spor"), discover: shelfRefs("movie", "Klasikler") });
  await catalogFail(false);
  await runDurableObjectAlarm(stub);
  const asked = (await askedNames()).filter((name) => name.startsWith("Uydurma Film"));
  expect(asked.length).toBeGreaterThan(20);
  expect(asked.length).toBeLessThanOrEqual(45);
  expect((await library(stub))!.waiting).toBe(100 - asked.length);
  const wait = (await nextAlarm(stub))! - Date.now();
  expect(wait).toBeGreaterThan(15_000);
  expect(wait).toBeLessThanOrEqual(20_000);
  await match(stub);
  expect(await library(stub)).toEqual({ titles: 100, matched: 0, waiting: 0 });
  expect((await askedNames()).filter((name) => name.startsWith("Uydurma Film"))).toHaveLength(100);
});

test("katalog yanıt vermezse hiçbir ad eşleşmedi sayılmaz, 10 dakika sonra sürer", async () => {
  const { stub } = await saved("kullanici", chosen);
  await catalogFail(true);
  await runDurableObjectAlarm(stub);
  expect((await library(stub))!.waiting).toBe(6);
  const wait = (await nextAlarm(stub))! - Date.now();
  expect(wait).toBeGreaterThan(9 * 60_000);
  await catalogFail(false);
  await match(stub);
  expect((await library(stub))!.waiting).toBe(0);
});

test("yenilemeden sonra yalnızca yeni adlar, eşleşmeyenler 30 günde bir sorulur", async () => {
  const { stub } = await saved("kullanici", chosen);
  await match(stub);
  await catalogFail(false);
  expect(await stub.refreshNow()).toEqual({ ok: true });
  await match(stub);
  expect(await askedNames()).toEqual([]);
  expect((await library(stub))!.matched).toBe(4);
  await runInDurableObject(stub, (_, state) => void state.storage.sql.exec("UPDATE match SET at = at - ?", 31 * DAY));
  await stub.refreshNow();
  await match(stub);
  expect((await askedNames()).sort()).toEqual(["Köy Günlükleri", "Köyün Traktörü"]);
});

test("arşiv okunamazsa eski raflar kalır, kanallar yenilenir", async () => {
  const { stub, metas } = await saved("kullanici", chosen);
  await breakAccount(stub, "arsivsiz");
  await advance(stub, HOUR);
  expect(await stub.refreshNow()).toEqual({ ok: true });
  expect((await library(stub))!.titles).toBe(6);
  expect(await metas("/catalog/tv/ara/search=simsek.json")).toHaveLength(1);
});

test("başka sağlayıcıya geçince eskisinin rafları kalmaz", async () => {
  const { stub } = await saved("kullanici", chosen);
  await stub.save({ source: account("arsivsiz"), selection: chosen });
  const status = await stub.status();
  expect(status.categories.filter((c) => c.kind)).toEqual([]);
  expect(status.library).toBeUndefined();
});

test("güncellemeden gelen profile raflar bir kez kendiliğinden eklenir", async () => {
  const { stub, get } = await saved();
  await rewrite<{ account: object; categories: { kind?: string }[] }>(stub, "index", ({ account, categories }) => ({
    account, categories: categories.filter((c) => !c.kind),
  }));
  expect(await stub.refreshNow()).toEqual({ ok: true });
  const status = await stub.status();
  expect(status.revision).toBe(2);
  expect(status.selection).toEqual({
    home: selection.home,
    discover: [...selection.discover, ...shelfRefs("movie", "Klasikler", "Yerli"), ...shelfRefs("series", "Yerli")],
  });
  expect(JSON.parse((await get("/manifest.json")).body).types).toEqual(["tv", "movie", "series"]);

  await stub.save({ selection });
  await stub.refreshNow();
  expect(await stub.status()).toMatchObject({ revision: 3, selection });
});

test("her şeyi silmek eşleşmeleri ve alarmı siler, süren tur geri yazmaz", async () => {
  const { stub } = await saved("kullanici", chosen);
  await runInDurableObject<Profile, void>(stub, async (instance, state) => {
    const round = instance.alarm();
    await instance.wipe();
    await round;
    expect(state.storage.sql.exec("SELECT key FROM match").toArray()).toEqual([]);
    expect(await state.storage.getAlarm()).toBeNull();
  });
});

test("saklanan veride film adı düz metin olarak bulunmaz", async () => {
  const { stub } = await saved("kullanici", chosen);
  await match(stub);
  await runInDurableObject(stub, (_, state) => {
    const rows = ["chunk", "kv", "state", "match"].flatMap((table) => state.storage.sql.exec(`SELECT * FROM ${table}`).toArray());
    const plain = rows.flatMap((row) => Object.values(row)).map((v) => (v instanceof ArrayBuffer ? new TextDecoder().decode(v) : String(v))).join("\n");
    expect(plain).toContain("tt0063350");
    expect(plain).not.toMatch(/Gecesi|Pioneer|Traktör/i);
  });
});

test("denetleme listesi sağlayıcının adıyla bulunan filmi yan yana verir", async () => {
  const { stub } = await saved("kullanici", chosen);
  await match(stub);
  const { matched, unmatched } = await stub.samples();
  expect(matched).toContainEqual({ name: "Yaşayan Ölülerin Gecesi (1968) [TR Dublaj]", imdb: "tt0063350", title: "Night of the Living Dead (1968)" });
  expect(matched).toHaveLength(4);
  expect(unmatched.sort()).toEqual(["Köy Günlükleri", "Köyün Traktörü"]);
});

test("tek filmin bilgisi bozuksa iş sürer, sağlayıcı hiç yanıt vermiyorsa ara verilir", async () => {
  const { stub } = await saved("kullanici", chosen);
  await runInDurableObject(stub, async (_, state) => {
    const matcher = new Matcher(state.storage.sql);
    const pending = ["1", "2"].map((id) => ({ ...Matcher.of("movie", { id: `f${id}`, name: "Yılsız Film", added: 0 }, Date.now()), key: id }));
    const f = (url: string) => fetch(url);
    const broken = await matcher.round(pending, f, async (_kind, id) => {
      if (id === "f1") throw new Error("bozuk");
      return { year: 1968 };
    });
    expect(broken).toEqual({ done: new Map([["2", "tt0063350"], ["1", null]]), failed: false });
    expect(await matcher.round(pending, f, () => Promise.reject(new Error("kapalı")))).toEqual({ done: new Map(), failed: true });
  });
});

test("satırlar istenirken kayıt da yapılırsa raf ekleme yeni seçimi ezmez", async () => {
  const { stub } = await saved();
  await rewrite<{ account: object; categories: { kind?: string }[] }>(stub, "index", ({ account, categories }) => ({
    account, categories: categories.filter((c) => !c.kind),
  }));
  const only = { home: refs("Haber"), discover: refs("Haber") };
  await Promise.all([stub.refreshNow(), stub.save({ selection: only })]);
  expect((await stub.status()).selection!.home).toEqual(only.home);
});

const streams = async (get: (path: string) => Promise<{ body: string }>, path: string) =>
  JSON.parse((await get(path)).body).streams as { description: string; url: string; behaviorHints: { bingeGroup?: string } }[];
const EPISODE = "/stream/series/tt1748166%3A1%3A2.json";

test("satırda eşleşen film bir kez, IMDb numarasıyla çıkar", async () => {
  const { stub, metas } = await saved("kullanici", chosen);
  await match(stub);
  const [classics, local] = shelfRefs("movie", "Klasikler", "Yerli");
  expect((await metas(`/catalog/movie/${classics!.id}.json`)).map((m) => [m.id, m.name])).toEqual([["tt0063350", "Yaşayan Ölülerin Gecesi"]]);
  expect((await metas("/catalog/movie/filmler/genre=Yerli.json")).map((m) => m.id)).toEqual(["tt0063350", "bizimtv:f3"]);
  expect(await metas(`/catalog/movie/${local!.id}/skip=100.json`)).toEqual([]);
  expect((await metas("/catalog/series/diziler/genre=Yerli.json")).map((m) => m.id)).toEqual(["bizimtv:d2", "tt1748166"]);
  expect((await metas("/catalog/movie/filmler/genre=Gitti.json")).map((m) => m.name)).toEqual(["Bu kategori listede artık yok"]);
});

test("film ve dizi araması açık raflara bakar", async () => {
  const { metas } = await saved("kullanici", chosen);
  expect((await metas("/catalog/movie/ara/search=yasayan.json")).map((m) => m.id)).toEqual(["bizimtv:f2", "bizimtv:f1"]);
  expect((await metas("/catalog/series/ara/search=koy.json")).map((m) => m.name)).toEqual(["Köy Günlükleri"]);
  expect(await metas("/catalog/movie/ara/search=gece%20filmi.json")).toEqual([]);
  expect(await metas("/catalog/tv/ara/search=yasayan.json")).toEqual([]);
});

test("Stremio'nun film sayfasında sağlayıcının bütün sürümleri çıkar", async () => {
  const { stub, token, get } = await saved("kullanici", chosen);
  await match(stub);
  const reply = await get("/stream/movie/tt0063350.json");
  expect(JSON.parse(reply.body).streams.map((s: { description: string; url: string }) => [s.description, s.url])).toEqual([
    ["IPTV · Yaşayan Ölülerin Gecesi (1968) [Altyazılı]", `https://bizimtv.example/${token}/yayin/f2.mp4`],
    ["IPTV · Yaşayan Ölülerin Gecesi (1968) [TR Dublaj]", `https://bizimtv.example/${token}/yayin/f1.mp4`],
    ["IPTV · Yılsız Film", `https://bizimtv.example/${token}/yayin/f4.mp4`],
  ]);
  expect(reply.body).not.toMatch(/kullanici|parola|panel/);
  expect(await streams(get, "/stream/movie/tt9999999.json")).toEqual([]);
  // Aynı numara dizi olarak sorulursa film çıkmaz.
  expect(await streams(get, "/stream/series/tt0063350%3A1%3A1.json")).toEqual([]);
});

test("raf kapatılınca film sayfasındaki seçenek de kalkar", async () => {
  const { stub, get } = await saved("kullanici", chosen);
  await match(stub);
  await stub.save({ selection: { home: refs("Spor"), discover: shelfRefs("movie", "Yerli") } });
  expect((await streams(get, "/stream/movie/tt0063350.json")).map((s) => s.description)).toEqual(["IPTV · Yılsız Film"]);
  await stub.save({ selection });
  expect(await streams(get, "/stream/movie/tt0063350.json")).toEqual([]);
});

test("dizi bölümü bulunur, bölüm listesi saklanır", async () => {
  const { stub, token, get } = await saved("kullanici", chosen);
  await match(stub);
  await panelFail(true);
  try {
    expect(await streams(get, EPISODE)).toEqual([]);
    await panelFail(false);
    const [stream, ...rest] = await streams(get, EPISODE);
    expect(rest).toEqual([]);
    expect(stream).toMatchObject({
      description: "IPTV · Pioneer One", url: `https://bizimtv.example/${token}/yayin/d1-102.mp4`, behaviorHints: { bingeGroup: "bizimtv-d1" },
    });
    await panelFail(true);
    expect(await streams(get, "/stream/series/tt1748166%3A1%3A1.json")).toHaveLength(1);
    expect(await streams(get, "/stream/series/tt1748166%3A9%3A9.json")).toEqual([]);
    await advance(stub, 7 * HOUR);
    expect(await streams(get, EPISODE)).toEqual([]);
  } finally {
    await panelFail(false);
  }
});

test("eşleşmeyen film ve dizi eklentinin kendi sayfasında açılır", async () => {
  const { token, get } = await saved("kullanici", chosen);
  const meta = async (path: string) => JSON.parse((await get(path)).body).meta;
  expect(await meta("/meta/movie/bizimtv%3Af3.json")).toMatchObject({ id: "bizimtv:f3", type: "movie", description: "Bir köy, bir traktör.", releaseInfo: "2016" });
  expect((await meta("/meta/series/bizimtv%3Ad2.json")).videos).toEqual([{ id: "bizimtv:d2:1:1", title: "Sabah", season: 1, episode: 1 }]);
  expect((await streams(get, "/stream/movie/bizimtv%3Af3.json")).map((s) => s.url)).toEqual([`https://bizimtv.example/${token}/yayin/f3.mkv`]);
  expect((await streams(get, "/stream/series/bizimtv%3Ad2%3A1%3A1.json")).map((s) => s.url)).toEqual([`https://bizimtv.example/${token}/yayin/d2-201.mp4`]);
  expect((await get("/meta/movie/bizimtv%3Af5.json")).status).toBe(404); // kapalı raf
  await panelFail(true);
  expect(await meta("/meta/movie/bizimtv%3Af4.json")).toMatchObject({ name: "Yılsız Film", posterShape: "poster" });
  await panelFail(false);
});
