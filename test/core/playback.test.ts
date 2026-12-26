import { describe, expect, test } from "vitest";
import { clientOf, gateFormat, type Opened, type OpenResult, resumingPlaylist, standing, startingPlaylist } from "../../src/core/playback.ts";

const TV = "Mozilla/5.0 (SMART-TV; Linux; Tizen 9.0)";

test.each([
  // Stremio'nun yerel sunucusunun altyazı için yaptığı istekler (ölçüldü).
  ["GET", null, "bytes=0-0", "probe"],
  ["GET", null, "bytes=0-65535", "probe"],
  ["HEAD", "node-fetch/1.0 (+https://github.com/bitinn/node-fetch)", null, "probe"],
  ["GET", "libmpv", "bytes=0-", "mpv"],
  ["GET", "Lavf/61.7.100", null, "mpv"],
  // Oynatıcı kendi adıyla ne isterse istesin geri çevrilmez.
  ["GET", TV, "bytes=0-1023", "player"],
  ["HEAD", TV, null, "player"],
  ["GET", null, "bytes=0-", "player"],
  ["GET", null, null, "player"],
] as const)("%s %s %s → %s", (method, agent, range, client) => {
  expect(clientOf(method, agent, range)).toBe(client);
});

test.each([
  ["http://p.example/a.ts", "ts"],
  ["http://p.example/A.TS?k=1", "ts"],
  ["http://p.example/a.m3u8?k=1", "m3u8"],
  ["http://p.example/a?x=.ts", "akis"],
  ["http://p.example/kullanici/parola/7", "akis"],
])("%s → %s", (url, format) => {
  expect(gateFormat(url)).toBe(format);
});

test("ilk istek oturum açan bir liste alır", () => {
  expect(startingPlaylist("/k/yayin/x1.ts", "ab12")).toBe("#EXTM3U\n#EXT-X-STREAM-INF:BANDWIDTH=1\n/k/yayin/x1.ts?s=ab12\n");
});

test("kendini yenileyen liste 5 saniyede bir yeni parça gösterir", () => {
  expect(resumingPlaylist("/k/yayin/x1.ts", "ab12", 50_000, false)).toBe(
    "#EXTM3U\n#EXT-X-VERSION:3\n#EXT-X-TARGETDURATION:5\n#EXT-X-MEDIA-SEQUENCE:10\n" +
      "#EXT-X-DISCONTINUITY-SEQUENCE:10\n#EXTINF:5,\n/k/yayin/x1.ts?s=ab12&n=10\n",
  );
  expect(resumingPlaylist("/k/yayin/x1.ts", "ab12", 54_999, false)).toContain("&n=10\n");
});

test("kapanan liste yeni parça göstermez: son bir bağlantı bile öteki cihazı keserdi", () => {
  const closed = resumingPlaylist("/k/yayin/x1.ts", "ab12", 55_000, true);
  expect(closed).not.toContain("yayin");
  expect(closed).toMatch(/#EXT-X-MEDIA-SEQUENCE:11\n[^]*#EXT-X-ENDLIST\n$/);
});

describe("yeniden açmanın sınırı", () => {
  const NOW = 10_000_000;
  /** `ago`: saniye önce. En yenisi başta. */
  const mine = (ago: number, result: OpenResult = "yeniden") => ({ at: NOW - ago * 1000, session: "ben", client: "mpv" as const, result });
  const other = (ago: number, extra: object = {}) => ({ at: NOW - ago * 1000, session: undefined, client: "player" as const, result: "acildi" as const, ...extra });
  test.each<[string, Opened[], number | undefined, "acik" | "durdu" | "devretti"]>([
    ["ilk açılış", [], 1, "acik"],
    ["tek kesinti", [mine(30)], 1, "acik"],
    ["dakikada altıncı", [1, 5, 10, 15, 20, 25].map((ago) => mine(ago)), 1, "durdu"],
    ["başka oturumun açılışları sayılmaz", [1, 5, 10, 15, 20, 25].map((ago) => ({ ...mine(ago), session: "eski" })), 2, "acik"],
    ["yavaş çekişme: 13 saniyede bir", Array.from({ length: 15 }, (_, i) => mine(i * 13)), 1, "durdu"],
    ["uzun izlemede seyrek kesinti", Array.from({ length: 14 }, (_, i) => mine(i * 13)), 1, "acik"],
    ["TV sonradan açtı", [other(2), mine(300)], 1, "devretti"],
    ["başka bir bilgisayar sonradan açtı", [other(2, { session: "o", client: "mpv" }), mine(300)], 1, "devretti"],
    ["TV önceden açıktı, ben sonradan açtım", [mine(5), other(20)], 1, "acik"],
    ["yan istek cihaz sayılmaz", [other(2, { client: "probe", result: "geri" }), mine(300)], 1, "acik"],
    ["TV çoktan kapandı, kesinti başka nedenle", [other(120), mine(300)], 1, "acik"],
    ["iki yayın hakkı", [other(2), mine(300)], 2, "acik"],
    ["yayın hakkı bilinmiyor", [other(2), mine(300)], undefined, "acik"],
    ["bırakılan oturum yeniden başlamaz", [mine(200, "devretti"), mine(300)], 1, "devretti"],
  ])("%s", (_, log, connections, expected) => {
    expect(standing(log, "ben", NOW, connections)).toBe(expected);
  });
});
