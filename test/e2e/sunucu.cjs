// Tarayıcı denemelerinin ortak parçası: yerel Worker, uydurma sağlayıcı ve sayfa.
// Playwright bu ortamda önceden kuruludur, projenin bağımlılığı değildir.
const { spawn } = require("node:child_process");
const { mkdtempSync, mkdirSync } = require("node:fs");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
const { chromium } = require("playwright");

const SHOTS = process.env.E2E_SHOTS;
const key = Buffer.from("0123456789abcdef0123456789abcdef").toString("base64");

const children = [];
function start(command, args) {
  const child = spawn(command, args, { stdio: ["ignore", "pipe", "pipe"], detached: true, env: { ...process.env, WRANGLER_SEND_METRICS: "false" } });
  child.log = "";
  for (const stream of [child.stdout, child.stderr]) stream.on("data", (chunk) => (child.log += chunk));
  children.push(child);
  return child;
}
function stopAll() {
  for (const child of children) {
    try { process.kill(-child.pid, "SIGTERM"); } catch {}
  }
}
async function ready(url, child) {
  for (let i = 0; i < 100; i++) {
    if (await fetch(url).then(() => true, () => false)) return;
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error(`${url} açılmadı\n${child.log}`);
}

/** `site` ve `panel` yerel adreslerdir. Her deneme kendi bağlantı noktalarını kullanır; ikisi birlikte koşabilir. */
async function serve({ site, panel }) {
  const state = mkdtempSync(join(tmpdir(), "bizimtv-e2e-"));
  await Promise.all([
    ready(`${panel}/_sayac`, start("node", ["mock/serve.ts", new URL(panel).port])),
    ready(site, start("npx", [
      "wrangler", "dev", "--port", new URL(site).port, "--inspector-port", "0", "--persist-to", state, "--show-interactive-dev-session=false",
      "--var", "SETUP_PASSWORD:deneme-parola", "--var", `CONFIG_KEY:${key}`,
    ])),
  ]);
}

/** Telefon boyunda sayfa. `problems`: sayfanın ve konsolun hataları. */
async function openPage() {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  page.setDefaultTimeout(10_000);
  const problems = [];
  page.on("pageerror", (error) => problems.push(`sayfa hatası: ${error.message}`));
  page.on("console", (message) => {
    // 401 yanıtını ve açılmayan logoyu tarayıcı kendiliğinden yazar; beklenen durumlardır.
    if (message.type() === "error" && !message.location().url.includes("/api/gorsel?") && !/status of 401|ERR_FAILED/.test(message.text())) problems.push(message.text());
  });
  const shot = async (name) => {
    if (!SHOTS) return;
    mkdirSync(SHOTS, { recursive: true });
    await page.screenshot({ path: join(SHOTS, `${name}.png`), fullPage: true });
  };
  const visible = (text) => page.getByText(text, { exact: false }).filter({ visible: true }).first().waitFor({ timeout: 10_000 });
  return { browser, page, problems, shot, visible };
}

function finish(run) {
  run().then(
    () => { stopAll(); console.log("e2e: tamam"); process.exit(0); },
    (error) => { console.error(error); for (const child of children) console.error(child.log.slice(-1500)); stopAll(); process.exit(1); },
  );
}

module.exports = { serve, stopAll, openPage, finish };
