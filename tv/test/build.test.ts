import { mkdtempSync, readdirSync, readFileSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test } from "vitest";
import { build } from "../derle.mjs";
import { FONTS } from "../src/screens/subtitle-look.ts";
import { fontLicenses } from "../yazi-tipleri.mjs";

const fresh = () => mkdtempSync(join(tmpdir(), "vitv-"));
const config = readFileSync(new URL("../uygulama/config.xml", import.meta.url), "utf8");

test("uygulama tek dosyaya derlenir, sunucunun adresi içindedir", () => {
  const out = fresh();
  build({ server: "https://sunucu.example/", out });
  const code = readFileSync(join(out, "app.js"), "utf8");
  expect(code).toContain("https://sunucu.example");
  expect(code).not.toContain("sunucu.example/\"");
  expect(code).not.toMatch(/^\s*(import|export)\b/m);
  const size = readdirSync(out, { recursive: true }).reduce((sum, name) => sum + statSync(join(out, String(name))).size, 0);
  expect(size).toBeLessThan(5 * 1024 * 1024);
});

test("altyazının yazı tipleri Türkçe harfleriyle ve lisanslarıyla pakete girer", () => {
  const out = fresh();
  build({ server: "https://sunucu.example", out });
  const css = readFileSync(join(out, "app.css"), "utf8");
  const faces = [...css.matchAll(/@font-face \{[^}]*\}/g)].map(([face]) => ({
    family: /font-family: ["']([^"']+)/.exec(face)![1]!,
    file: /url\(yazi\/([\w-]+\.woff2)\)/.exec(face)?.[1],
    ranges: /unicode-range: ([^;]+)/.exec(face)![1]!.split(", ").map((range) => range.replace("U+", "").split("-").map((at) => parseInt(at, 16))),
  }));
  const files = readdirSync(join(out, "yazi")).filter((name) => name !== "LISANS.txt");
  expect(faces.map(({ file }) => file).sort()).toEqual(files.sort());
  const license = readFileSync(join(out, "yazi/LISANS.txt"), "utf8");
  for (const [key, { family, name }] of Object.entries(FONTS)) {
    const wanted = /"([^"]+)"/.exec(family)?.[1];
    if (!wanted) continue; // TV'nin kendi yazısı
    const mine = faces.filter((face) => face.family === wanted);
    for (const letter of "ğĞşŞıİöÖüÜçÇa1’") expect(mine.some(({ ranges }) => ranges.some(([from, to = from]) => letter.codePointAt(0)! >= from! && letter.codePointAt(0)! <= to!)), `${key} ${letter}`).toBe(true);
    if (key !== "vitv") expect(license).toContain(`== ${name}`);
  }
  expect(license.match(/SIL OPEN FONT LICENSE/gi)!.length).toBeGreaterThanOrEqual(13);
  expect(license).toMatch(/Bitstream/);
});

test("sürüm config.xml'den, yazı tiplerinin lisansı paketteki metinlerden gelir", () => {
  const out = fresh();
  build({ server: "https://sunucu.example", out });
  const code = readFileSync(join(out, "app.js"), "utf8");
  const version = /<widget [^>]*\sversion="([^"]+)"/.exec(config)![1]!;
  expect(version).toBe("0.5.0");
  expect(code).toContain(`"${version}"`);
  const inPackage = [...readFileSync(join(out, "yazi/LISANS.txt"), "utf8").matchAll(/^== (.+)$/gm)].map(([, name]) => name!);
  const named = fontLicenses();
  expect(named.map(({ license }) => license)).toEqual(["SIL Open Font License 1.1", "Bitstream Vera"]);
  expect(named.flatMap(({ fonts }) => fonts).sort()).toEqual(inPackage.sort());
  expect(named[1]!.fonts).toEqual(["DejaVu Sans"]);
  for (const name of inPackage) expect(code).toContain(`"${name}"`);
});

test("sunucuya yalnızca https ile gidilir; yerel deneme dışında", () => {
  for (const server of ["http://sunucu.example", "sunucu.example", "ftp://sunucu.example", "ftp://localhost", "file://localhost/a", ""]) {
    expect(() => build({ server, out: fresh() })).toThrow("https");
  }
  expect(() => build({ server: "http://localhost:8811", out: fresh() })).not.toThrow();
});

test("adres verilmezse yerel.json gerekir", () => {
  expect(() => build({ out: fresh(), local: join(fresh(), "yok.json") })).toThrow("tv/yerel.json yok");
});

test("ölçüm kodu yalnızca deneme derlemesindedir", () => {
  const code = (trial: boolean) => {
    const out = fresh();
    build({ server: "https://sunucu.example", out, trial });
    return readFileSync(join(out, "app.js"), "utf8");
  };
  expect(code(true)).toContain("olc");
  expect(code(false)).not.toMatch(/\bolc\b|afisSayisi/);
});

const POLICY = "default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; connect-src http: https:; object-src 'self'; base-uri 'none'; form-action 'none'";
const policyOf = (html: string) => /http-equiv="Content-Security-Policy" content="([^"]*)"/.exec(html)?.[1];

test("içerik güvenlik ilkesi; ölçüm derlemesi yalnızca resme izin ekler", () => {
  const page = (folder: string) => readFileSync(join(folder, "index.html"), "utf8");
  expect(policyOf(readFileSync(new URL("../uygulama/index.html", import.meta.url), "utf8"))).toBe(POLICY);
  const out = fresh();
  build({ server: "https://sunucu.example", out, trial: true });
  expect(policyOf(page(out))).toBe(`${POLICY}; img-src http: https:`);
  build({ server: "https://sunucu.example", out });
  expect(policyOf(page(out))).toBe(POLICY);
  // İlke, ilk betikten önce gelmelidir
  expect(page(out).indexOf("Content-Security-Policy")).toBeLessThan(page(out).indexOf("<script"));
});

test("config.xml: en düşük sürüm ve yalnızca gereken izinler", () => {
  expect(config).toContain('required_version="9.0"');
  expect(config).toContain("<name>ViTV</name>");
  expect([...config.matchAll(/privilege name="[^"]*\/([\w.]+)"/g)].map(([, name]) => name)).toEqual(["internet", "tv.inputdevice", "network.public", "productinfo"]);
});

test("pakete giren her dosya proje listesinde yazar", () => {
  const out = fresh();
  build({ server: "https://sunucu.example", out });
  const listed = [...readFileSync(new URL("../uygulama/tizen_web_project.yaml", import.meta.url), "utf8").split("excludes:")[0]!.matchAll(/^ {2}- (.+)$/gm)].map(([, name]) => name);
  const made = readdirSync(out, { recursive: true }).map(String).filter((name) => !statSync(join(out, name)).isDirectory() && !/config\.xml|\.yaml$/.test(name));
  expect(listed.sort()).toEqual(made.sort());
});
