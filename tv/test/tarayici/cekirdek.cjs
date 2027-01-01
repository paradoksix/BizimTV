// src/core'un Chromium 120'de (Tizen 9.0) çalıştığını sınar. Kullanıcının TV'si daha yeni olduğu için bu hatalar TV'de görünmez.
const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const { join } = require("node:path");
const { buildSync } = require("esbuild");
const { chromium } = require("playwright");

const ROOT = join(__dirname, "../../..");
const PANEL = "http://localhost:8823";

async function run() {
  const { outputFiles } = buildSync({
    stdin: {
      contents: `export * from "./src/core/source.ts"; export * from "./src/core/m3u.ts"; export * from "./src/core/snapshot.ts";`,
      resolveDir: ROOT,
    },
    bundle: true, format: "iife", globalName: "cekirdek", target: "chrome120", write: false,
  });
  const panel = spawn(process.execPath, [join(ROOT, "mock/serve.ts"), new URL(PANEL).port], { stdio: ["ignore", "pipe", "inherit"] });
  await new Promise((resolve) => panel.stdout.once("data", resolve));
  const browser = await chromium.launch({ executablePath: process.env.TIZEN9 ?? "/usr/local/bin/tizen9-chromium", args: ["--no-sandbox", "--disable-web-security"] });
  try {
    const page = await browser.newPage();
    await page.goto("about:blank");
    await page.addScriptTag({ content: outputFiles[0].text });
    const result = await page.evaluate(async (base) => {
      const { parseSource, parseM3u, loadSnapshot } = cekirdek;
      const source = parseSource({ kind: "xtream", server: base, username: "kullanici", password: "parola" });
      const { categories } = await loadSnapshot(source, (url, init) => fetch(url, { signal: init.signal }), Date.now());
      let refused;
      try { parseSource({ kind: "m3u", url: "http://" }); } catch (error) { refused = error.code; }
      return {
        engine: /Chrome\/(\d+)/.exec(navigator.userAgent)[1],
        m3u: parseSource({ kind: "m3u", url: "http://liste.example/a" }),
        refused,
        listed: parseM3u("#EXTM3U\n#EXTINF:-1,A\nhttp://liste.example/1.ts").length,
        channels: categories.flatMap((category) => category.channels).length,
      };
    }, PANEL);
    assert.deepEqual(result, { engine: "120", m3u: { kind: "m3u", url: "http://liste.example/a" }, refused: "invalid_input", listed: 1, channels: 8 });
  } finally {
    await browser.close();
    panel.kill();
  }
}

run().then(() => { console.log("çekirdek: tamam"); process.exit(0); }, (error) => { console.error(error); process.exit(1); });
