// Kesilen canlı yayını gerçek oynatıcıyla (mpv) dener: npm run kopma
// mpv ve ffmpeg gerekir; projenin bağımlılığı değildirler, bu yüzden "npm run check" içinde yoktur.
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as wait } from "node:timers/promises";

const SITE = "http://localhost:8797";
const PANEL = "http://localhost:8798";
/** Stremio'nun Windows uygulamasındaki değer (stremio-shell-ng, player.rs). */
const STREMIO = "reconnect=1,reconnect_on_network_error=1,reconnect_on_http_error=%23%408,429,500,502,503,504,reconnect_delay_max=15";

for (const tool of ["mpv", "ffmpeg"]) {
  if (spawnSync(tool, ["-version"]).error) {
    console.error(`${tool} bulunamadı; bu deneme için kurulu olmalı.`);
    process.exit(1);
  }
}

const children = [];
const start = (command, args, stdio = ["ignore", "pipe", "pipe"]) => {
  const child = spawn(command, args, { stdio, detached: true, env: { ...process.env, WRANGLER_SEND_METRICS: "false" } });
  children.push(child);
  return child;
};
const dir = mkdtempSync(join(tmpdir(), "bizimtv-kopma-"));

// Uydurma sağlayıcı: her kanalın tek bağlantı hakkı vardır, yeni bağlantı eskisini düşürür.
const viewers = new Map();
const opened = {};
const blockedUntil = {};
/** Hesabın bildirdiği yayın hakkı. Kapı, bundan çok cihaz açılınca eskisini bırakır. */
let connections = "1";
const live = start("ffmpeg", [
  "-v", "error", "-re", "-f", "lavfi", "-i", "testsrc2=s=320x180:r=25", "-f", "lavfi", "-i", "sine=440",
  "-c:v", "libx264", "-preset", "ultrafast", "-g", "25", "-pix_fmt", "yuv420p", "-c:a", "aac", "-f", "mpegts", "-",
]);
live.stdout.on("data", (chunk) => { for (const viewer of viewers.values()) viewer.write(chunk); });

function drop(id, blockMs = 0) {
  blockedUntil[id] = Date.now() + blockMs;
  viewers.get(id)?.destroy();
  viewers.delete(id);
}

const panel = createServer((request, response) => {
  const url = new URL(request.url, PANEL);
  const id = /^\/live\/kullanici\/parola\/(\d)\.ts$/.exec(url.pathname)?.[1];
  if (!id) {
    const replies = {
      get_live_categories: [{ category_id: "1", category_name: "Spor" }],
      get_live_streams: [1, 2, 3, 4, 5].map((n) => ({ stream_id: n, name: `Kanal ${n}`, category_id: "1" })),
    };
    const account = { user_info: { auth: 1, status: "Active", max_connections: connections, allowed_output_formats: ["ts"] } };
    response.setHeader("content-type", "application/json");
    return response.end(JSON.stringify(replies[url.searchParams.get("action")] ?? account));
  }
  opened[id] = (opened[id] ?? 0) + 1;
  if (Date.now() < (blockedUntil[id] ?? 0)) return response.writeHead(403).end();
  drop(id);
  // Uzunluk ve parçalı aktarım bildirilmez: gerçek sağlayıcılar gibi bağlantı kapanınca biter.
  response.useChunkedEncodingByDefault = false;
  response.shouldKeepAlive = false;
  response.writeHead(200, { "content-type": "video/mp2t" });
  viewers.set(id, response);
  response.on("close", () => { if (viewers.get(id) === response) viewers.delete(id); });
});

const script = join(dir, "olay.lua");
writeFileSync(script, `
mp.register_event("end-file", function(e) print("bitti " .. tostring(e.reason)) end)
mp.add_periodic_timer(0.5, function() print("konum " .. tostring(mp.get_property("time-pos"))) end)
`);

function watch(url) {
  const child = start("mpv", ["--no-config", "--idle=yes", "--vo=null", "--ao=null", "--keep-open=no", "--msg-level=all=no,olay=info", `--script=${script}`, `--stream-lavf-o=${STREMIO}`, url]);
  const player = { position: undefined, ended: undefined };
  child.stdout.on("data", (chunk) => {
    for (const [, kind, value] of String(chunk).matchAll(/(bitti|konum) (\S+)/g)) {
      if (kind === "bitti") player.ended = value;
      else player.position = value === "nil" ? undefined : Number(value);
    }
  });
  return player;
}

async function until(what, condition, ms) {
  const end = Date.now() + ms;
  while (!condition()) {
    if (Date.now() > end) throw new Error(`${what}: ${ms / 1000} saniyede olmadı`);
    await wait(100);
  }
}
/** Konumun gerçekten ilerlediğini görür; yalnızca dolu olması yetmez. */
async function plays(what, player, ms) {
  await until(what, () => player.position !== undefined, ms);
  const from = player.position;
  await until(what, () => player.position > from + 1, ms);
}

async function run() {
  await new Promise((resolve) => panel.listen(8798, resolve));
  const worker = start("npx", [
    "wrangler", "dev", "--port", "8797", "--persist-to", join(dir, "durum"), "--show-interactive-dev-session=false",
    "--var", "SETUP_PASSWORD:deneme-parola", "--var", `CONFIG_KEY:${Buffer.from("0123456789abcdef0123456789abcdef").toString("base64")}`,
  ]);
  let log = "";
  for (const stream of [worker.stdout, worker.stderr]) stream.on("data", (chunk) => (log += chunk));
  for (let i = 0; !(await fetch(SITE).then(() => true, () => false)); i++) {
    if (i > 150) throw new Error(`yerel Worker açılmadı\n${log}`);
    await wait(200);
  }

  let cookie = "";
  const post = async (action, body) => {
    const reply = await fetch(`${SITE}/api/${action}`, { method: "POST", headers: { "content-type": "application/json", origin: SITE, cookie }, body: JSON.stringify(body) });
    cookie = reply.headers.get("set-cookie")?.split(";")[0] ?? cookie;
    return reply.json();
  };
  await post("giris", { parola: "deneme-parola" });
  const source = { kind: "xtream", server: PANEL, username: "kullanici", password: "parola" };
  const { token } = await post("kaydet", { source, selection: { home: [{ name: "Spor" }], discover: [] } });
  const address = async (id) => (await (await fetch(`${SITE}/${token}/stream/tv/bizimtv%3Ax${id}.json`)).json()).streams[0].url;

  const alone = {
    "kapı: kesilip 8 saniye reddedilen yayın kendiliğinden döner": async () => {
      const player = watch(await address(2));
      await plays("başlangıç", player, 15_000);
      const count = opened["2"];
      drop("2", 8_000);
      await until("yeniden bağlanma", () => opened["2"] > count && viewers.has("2"), 20_000);
      await wait(1_500);
      await plays("yeniden oynama", player, 10_000);
      assert.equal(player.ended, undefined);
    },
    "kapı: TV açınca bilgisayar çekilir, TV'nin yayınını kesmez": async () => {
      const url = await address(5);
      const player = watch(url);
      await plays("başlangıç", player, 15_000);
      const tv = await fetch(url, { headers: { "user-agent": "Mozilla/5.0 (SMART-TV; Tizen 9.0)" } });
      const reader = tv.body.getReader();
      let last = Date.now();
      let cut = false;
      (async () => {
        while (!(await reader.read()).done) last = Date.now();
        cut = true;
      })().catch(() => { cut = true; });
      await until("bilgisayarın bırakması", () => player.ended, 15_000);
      await wait(8_000);
      assert.equal(opened["5"], 2);
      assert.equal(cut, false);
      assert.ok(Date.now() - last < 2_000, "TV'ye veri gelmiyor");
      await reader.cancel();
    },
  };
  // Birlikte koşanlar aynı hesapla ayrı kanallar açar; birbirlerine rakip sayılmasınlar diye hak boldur.
  const together = {
    "hata: doğrudan adres kesilince yayın biter": async () => {
      const player = watch(`${PANEL}/live/kullanici/parola/1.ts`);
      await plays("başlangıç", player, 15_000);
      drop("1");
      await until("yayının bitmesi", () => player.ended, 15_000);
      assert.equal(player.ended, "eof");
      assert.equal(opened["1"], 1);
    },
    "kapı: Stremio'nun yan istekleri yayını kesmez": async () => {
      const url = await address(3);
      const player = watch(url);
      await plays("başlangıç", player, 15_000);
      for (const range of ["bytes=0-0", "bytes=0-65535"]) {
        assert.equal((await fetch(url, { headers: { range, "user-agent": "" } })).status, 403);
      }
      assert.equal((await fetch(url, { method: "HEAD", headers: { "user-agent": "node-fetch/1.0" } })).status, 403);
      await plays("oynamayı sürdürme", player, 5_000);
      assert.equal(opened["3"], 1);
    },
    "kapı: sağlayıcı hep reddederse altı denemede bırakılır": async () => {
      const player = watch(await address(4));
      await plays("başlangıç", player, 15_000);
      drop("4", 120_000);
      await until("yayının bitmesi", () => player.ended, 50_000);
      assert.ok(opened["4"] <= 6, `${opened["4"]} kez açıldı`);
    },
  };
  const attempt = ([name, work]) => work().then(
    () => { console.log(`tamam  ${name}`); return true; },
    (error) => { console.log(`HATA   ${name}\n       ${error.message}`); return false; },
  );
  const results = [];
  for (const one of Object.entries(alone)) results.push(await attempt(one));
  connections = "9";
  await post("yenile", {});
  results.push(...(await Promise.all(Object.entries(together).map(attempt))));
  return results.every(Boolean);
}

let passed = false;
try {
  passed = await run();
} catch (error) {
  console.error(error.message);
} finally {
  for (const child of children) {
    try { process.kill(-child.pid, "SIGTERM"); } catch {}
  }
  panel.closeAllConnections();
  panel.close();
}
process.exit(passed ? 0 : 1);
