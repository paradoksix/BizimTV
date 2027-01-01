import { mkdtempSync, readdirSync, readFileSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test } from "vitest";
import { build } from "../derle.mjs";

const fresh = () => mkdtempSync(join(tmpdir(), "vitv-"));
const config = readFileSync(new URL("../uygulama/config.xml", import.meta.url), "utf8");

test("uygulama tek dosyaya derlenir, sunucunun adresi içindedir", () => {
  const out = fresh();
  build({ server: "https://sunucu.example/", out });
  const code = readFileSync(join(out, "app.js"), "utf8");
  expect(code).toContain("https://sunucu.example");
  expect(code).not.toContain("sunucu.example/\"");
  expect(code).not.toMatch(/^\s*(import|export)\b/m);
  expect(readdirSync(join(out, "yazi")).sort()).toEqual(["LISANS.txt", "latin-ext.woff2", "latin.woff2"]);
  const size = readdirSync(out, { recursive: true }).reduce((sum, name) => sum + statSync(join(out, String(name))).size, 0);
  expect(size).toBeLessThan(5 * 1024 * 1024);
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
