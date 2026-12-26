import { expect, test } from "vitest";
import { SourceError } from "../../src/core/errors.ts";
import { loadSnapshot } from "../../src/core/snapshot.ts";
import { parseSource } from "../../src/core/source.ts";
import type { Fetch } from "../../src/core/types.ts";
import { viaPanel, xtream } from "./helpers.ts";

const playlistLink = "http://panel.example:8080/get.php?username=kullanici&password=parola&type=m3u_plus";
const withoutApi: Fetch = (url, init) =>
  url.includes("player_api") ? Promise.resolve(new Response("", { status: 404 })) : viaPanel(url, init);

test("Xtream kaynağı", async () => {
  const snapshot = await loadSnapshot(xtream(), viaPanel, Date.now());
  expect(snapshot).toMatchObject({ version: 1, source: "xtream", account: { status: "active" } });
  expect(snapshot.fetchedAt).toBeGreaterThan(0);
});

test("düz M3U kaynağı", async () => {
  const f: Fetch = async () => new Response("#EXTM3U\n#EXTINF:-1,A\nhttp://p.example/1");
  expect(await loadSnapshot({ kind: "m3u", url: "http://liste.example/tv.m3u" }, f, 5)).toMatchObject({
    source: "m3u",
    fetchedAt: 5,
    account: { status: "unknown", formats: [] },
    categories: [{ name: "Diğer" }],
  });
});

test("get.php bağlantısında API kapalıysa liste M3U olarak okunur", async () => {
  const snapshot = await loadSnapshot(parseSource({ kind: "m3u", url: playlistLink }), withoutApi, 5);
  expect(snapshot.source).toBe("m3u");
  expect(snapshot.categories[0]!.channels[0]!.url).toContain("/live/");
});

test("iki yol da kapalıysa ilk hata bildirilir", async () => {
  const f: Fetch = async (url) => new Response("", { status: url.includes("get.php") ? 500 : 403 });
  await expect(loadSnapshot(parseSource({ kind: "m3u", url: playlistLink }), f, 5)).rejects.toEqual(new SourceError("refused"));
});

test("süresi dolmuş hesapta M3U denenmez", async () => {
  const seen: string[] = [];
  const f: Fetch = (url, init) => (seen.push(url), viaPanel(url, init));
  const source = { ...xtream("suresi-dolmus"), m3uUrl: "http://panel.example:8080/get.php" };
  await expect(loadSnapshot(source, f, Date.now())).rejects.toEqual(new SourceError("expired"));
  expect(seen.some((url) => url.includes("get.php"))).toBe(false);
});

test("boş liste", async () => {
  await expect(loadSnapshot(xtream("bos"), viaPanel, Date.now())).rejects.toEqual(new SourceError("empty"));
});

test("M3U yerine web sayfası gelirse", async () => {
  const f: Fetch = async () => new Response("<html></html>");
  await expect(loadSnapshot({ kind: "m3u", url: "http://liste.example/" }, f, 5)).rejects.toEqual(new SourceError("bad_response"));
});

test("20.000 kanal", async () => {
  const { categories } = await loadSnapshot(xtream("buyuk"), viaPanel, Date.now());
  expect(categories.reduce((sum, c) => sum + c.channels.length, 0)).toBe(20_000);
});
