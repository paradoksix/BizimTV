import { expect, test } from "vitest";
import { parseM3u } from "../../src/core/m3u.ts";
import { categoryId, fold, isAdultName } from "../../src/core/text.ts";

const list = (...lines: string[]) => "\uFEFF#EXTM3U\r\n" + lines.join("\r\n");
const info = (name: string, group = "Ulusal") =>
  `#EXTINF:-1 tvg-logo="http://logo.example/1.png" group-title="${group}",${name}`;
const names = (text: string) => parseM3u(text).flatMap((c) => c.channels.map((ch) => ch.name));

test("ad, logo, kategori ve adres okunur", () => {
  const [category] = parseM3u(list(info("TRT 1, HD"), "http://panel.example/1.ts"));
  expect(category).toMatchObject({ id: categoryId("Ulusal"), name: "Ulusal", adult: false });
  expect(category!.channels[0]).toMatchObject({
    name: "TRT 1, HD",
    logo: "http://logo.example/1.png",
    url: "http://panel.example/1.ts",
  });
});

test("film ve diziler alınmaz", () => {
  const text = list(
    info("A"), "http://p.example/movie/k/p/1.mkv",
    info("B"), "http://p.example/series/k/p/2.mp4",
    info("C"), "http://p.example/dosya.avi?x=1",
    info("D"), "http://p.example/k/p/3",
  );
  expect(names(text)).toEqual(["D"]);
});

test("kategorisiz kanal Diğer'e, EXTGRP kendi kategorisine gider", () => {
  const text = list("#EXTINF:-1,A", "http://p.example/1", "#EXTINF:-1,B", "#EXTGRP:Spor", "http://p.example/2");
  expect(parseM3u(text).map((c) => c.name)).toEqual(["Diğer", "Spor"]);
});

test("aynı adlı kategoriler birleşir", () => {
  const text = list(info("A", "Spor"), "http://p.example/1", info("B", "SPOR "), "http://p.example/2");
  expect(parseM3u(text)).toHaveLength(1);
});

test("adsız kanal tvg-name'den ad alır, adressiz satır atlanır", () => {
  const text = list('#EXTINF:-1 tvg-name="Kanal X",', "http://p.example/1", info("Boş"), info("B"), "http://p.example/2");
  expect(names(text)).toEqual(["Kanal X", "B"]);
});

test("Stremio'nun okuyamayacağı logo ve adres alınmaz", () => {
  const logo = (value: string) => parseM3u(list(`#EXTINF:-1 tvg-logo="${value}",A`, "http://p.example/1"))[0]!.channels[0]!.logo;
  for (const bad of ["http://", "http://iki kelime/a.png", "http://a.example:99999/a.png", "data:image/png;base64,AAAA", "logo.png"]) {
    expect(logo(bad)).toBeUndefined();
  }
  expect(logo("http://logo.example/a b.png")).toBe("http://logo.example/a b.png");
  expect(names(list(info("A"), "http://p.example:99999/1", info("B"), "http://p.example/2"))).toEqual(["B"]);
});

test("adında tırnak olan kanal da okunur", () => {
  expect(names(list(info('Kanal "A", HD'), "http://p.example/1"))).toEqual(['Kanal "A", HD']);
});

test("TV'nin açamayacağı adresler atlanır", () => {
  expect(names(list(info("A"), "udp://@239.0.0.1:1234", info("B"), "http://p.example/2"))).toEqual(["B"]);
});

test("aynı adlı kanallar ayrı ve kalıcı kimlik alır, adres kimliğe girmez", () => {
  const ids = (host: string) =>
    parseM3u(list(info("A"), `http://${host}/1`, info("A"), `http://${host}/2`))[0]!.channels.map((c) => c.id);
  expect(new Set(ids("a.example")).size).toBe(2);
  expect(ids("a.example")).toEqual(ids("b.example"));
});

test("M3U olmayan metinden kanal çıkmaz", () => {
  expect(parseM3u("<html>giriş yapın</html>")).toEqual([]);
});

test("fold büyük-küçük harfi, Türkçe harfleri ve boşlukları eşitler", () => {
  expect([fold("ŞİMŞEK  TV "), fold("MINI"), fold("Çığ")]).toEqual(["simsek tv", "mini", "cig"]);
});

test.each([
  ["XXX", true],
  ["Adult 18+", true],
  ["+18 Filmler", true],
  ["Yetişkin", true],
  ["YETİŞKİN", true],
  ["EROTİK", true],
  ["Erotic Movies", true],
  ["SEX TV", true],
  ["XXX4K", true],
  ["ADULT18", true],
  ["Sussex", false],
  ["Essex TV", false],
  ["Kanal 180", false],
])("%s yetişkin mi", (name, expected) => {
  expect(isAdultName(name)).toBe(expected);
});

test("numaralı istenince kanal listedeki sırasını taşır", () => {
  const text = list(info("A"), "http://panel.example/1.ts", info("B", "Spor"), "http://panel.example/2.ts", info("C"), "http://panel.example/3.ts");
  expect(parseM3u(text, true).flatMap((c) => c.channels.map(({ name, no }) => [name, no]))).toEqual([["A", 1], ["C", 3], ["B", 2]]);
  expect(parseM3u(text).flatMap((c) => c.channels).some((channel) => "no" in channel)).toBe(false);
});

/** Her biri eskiden satırın boyunun karesi kadar sürüyordu ya da sürebilirdi. */
test.each([
  ["eşittirsiz tek satır", `#EXTINF:-1 group-title="Spor" ${"a".repeat(1_000_000)}`],
  ["virgülsüz öznitelikler", `#EXTINF:-1${" a=b".repeat(250_000)}`],
  ["kapanmayan tırnaklar", `#EXTINF:-1${' a="'.repeat(250_000)}`],
  ["boşluklar", `#EXTINF:-1${" ".repeat(1_000_000)}x`],
  ["çok sayıda uzun satır", Array.from({ length: 300 }, () => `#EXTINF:-1 ${"a".repeat(8_000)}\nhttp://p.example/1`).join("\n")],
])("uzun satır listeyi kilitlemez: %s", (_, text) => {
  const started = performance.now();
  parseM3u(list(text, "http://p.example/1"));
  expect(performance.now() - started).toBeLessThan(1_000);
});

test("çok uzun satırda da ad sondan, kategori logodan sonra okunur", () => {
  const logo = `data:image/png;base64,${"iVBO".repeat(5_000)}`;
  const text = list(`#EXTINF:-1 tvg-logo="${logo}" group-title="Spor",Kanal Bir`, "http://p.example/1");
  expect(parseM3u(text)).toMatchObject([{ name: "Spor", channels: [{ name: "Kanal Bir" }] }]);
});

test("öznitelikler bozuk satırda da eskisi gibi okunur", () => {
  const names = (line: string) => parseM3u(list(line, "http://p.example/1")).map(({ name, channels }) => [name, channels[0]!.name]);
  expect(names('#EXTINF:-1 x="a"group-title="Spor",A')).toEqual([["Spor", "A"]]);
  expect(names('#EXTINF:-1 tvg-name=Kanal,group-title=Spor,')).toEqual([["Diğer", "group-title=Spor,"]]);
  expect(names('#EXTINF:-1 "x" group-title="Haber" bozuk" ,B')).toEqual([["Haber", "B"]]);
});
