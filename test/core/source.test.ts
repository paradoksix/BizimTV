import { expect, test } from "vitest";
import { SourceError } from "../../src/core/errors.ts";
import { hasNumericHost, parseSource } from "../../src/core/source.ts";

const x = { kind: "xtream", server: "panel.example:8080/", username: " kullanici ", password: "parola" };

test("eksik http ve sondaki bölü düzeltilir", () => {
  expect(parseSource(x)).toEqual({
    kind: "xtream",
    base: "http://panel.example:8080",
    username: "kullanici",
    password: "parola",
  });
});

test("player_api.php yapıştırılırsa temizlenir", () => {
  const server = "https://panel.example/player_api.php?username=a";
  expect(parseSource({ ...x, server })).toMatchObject({ base: "https://panel.example" });
});

test("alt klasördeki panel korunur", () => {
  expect(parseSource({ ...x, server: "http://panel.example/tv/" })).toMatchObject({ base: "http://panel.example/tv" });
});

test("get.php bağlantısı Xtream sayılır, M3U yedek kalır", () => {
  const url = "http://panel.example:8080/get.php?username=kullanici&password=p%26a&type=m3u_plus&output=ts";
  expect(parseSource({ kind: "m3u", url })).toEqual({
    kind: "xtream",
    base: "http://panel.example:8080",
    username: "kullanici",
    password: "p&a",
    m3uUrl: url,
  });
});

test("düz M3U olduğu gibi kalır", () => {
  const url = "https://liste.example/tv.m3u8";
  expect(parseSource({ kind: "m3u", url })).toEqual({ kind: "m3u", url });
});

test.each([
  null,
  {},
  { ...x, server: "ftp://a" },
  { ...x, server: "" },
  { ...x, password: "" },
  { ...x, username: 5 },
  { kind: "m3u", url: "merhaba dünya" },
])("geçersiz girdi %#", (input) => {
  expect(() => parseSource(input)).toThrow(new SourceError("invalid_input"));
});

test.each([
  ["http://1.2.3.4:80", true],
  ["http://16909060", true],
  ["http://[2001:db8::1]", true],
  ["http://1.2.3.4.example", false],
  ["http://panel.example", false],
])("%s sayısal mı", (server, expected) => {
  expect(hasNumericHost(parseSource({ ...x, server }))).toBe(expected);
});
