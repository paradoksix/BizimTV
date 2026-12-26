import { expect, test } from "vitest";
import { clientOf, gateFormat, resumingPlaylist } from "../../src/core/playback.ts";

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

test("kendini yenileyen liste 5 saniyede bir yeni parça gösterir, kapanınca biter", () => {
  expect(resumingPlaylist("/k/yayin/x1.ts", 50_000, false)).toBe(
    "#EXTM3U\n#EXT-X-VERSION:3\n#EXT-X-TARGETDURATION:5\n#EXT-X-MEDIA-SEQUENCE:10\n" +
      "#EXT-X-DISCONTINUITY-SEQUENCE:10\n#EXTINF:5,\n/k/yayin/x1.ts?n=10\n",
  );
  expect(resumingPlaylist("/k/yayin/x1.ts", 54_999, false)).toContain("?n=10\n");
  expect(resumingPlaylist("/k/yayin/x1.ts", 55_000, true)).toMatch(/\?n=11\n#EXT-X-ENDLIST\n$/);
});
