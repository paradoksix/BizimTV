import { runInDurableObject } from "cloudflare:test";
import { env, exports } from "cloudflare:workers";
import { beforeEach, expect, test } from "vitest";
import worker, { type Profile } from "../../src/worker/index.ts";
import { issueSession, SESSION_MS } from "../../src/worker/session.ts";
import { importKey, unseal } from "../../src/worker/vault.ts";
import { account, advance, refs, row, selection } from "./helpers.ts";

const SITE = "https://bizimtv.example";
const profile = () => env.PROFILE.get(env.PROFILE.idFromName("profil"));

beforeEach(() =>
  runInDurableObject<Profile, void>(profile(), async (instance, state) => {
    await instance.wipe();
    instance.now = Date.now;
    for (const table of ["chunk", "kv", "state"]) state.storage.sql.exec(`DELETE FROM ${table}`);
  }),
);

const visit = (path: string, init?: RequestInit) => exports.default.fetch(SITE + path, { redirect: "manual", ...init });
const post = (path: string, body: unknown = {}, headers: Record<string, string> = {}) =>
  visit(path, {
    method: "POST",
    body: JSON.stringify(body),
    headers: { "content-type": "application/json", origin: SITE, ...headers },
  });
const cookieOf = (setCookie: string) => ({ cookie: setCookie.split(";", 1)[0]! });

async function login(): Promise<{ cookie: string }> {
  return cookieOf((await post("/api/giris", { parola: "deneme-parola" })).headers.get("set-cookie")!);
}

async function install() {
  const session = await login();
  const { token } = await (await post("/api/kaydet", { source: account("kullanici"), selection }, session)).json<{ token: string }>();
  return { session, token, addon: async (path: string) => (await visit(`/${token}${path}`)).json<any>() };
}

test("eklenti yanıtı her kökene açık, bulunamayan da", async () => {
  const { token } = await install();
  const found = await visit(`/${token}/manifest.json`);
  expect([found.status, found.headers.get("access-control-allow-origin"), found.headers.get("cache-control")]).toEqual([200, "*", "no-store"]);
  expect(found.headers.get("content-type")).toContain("application/json");
  for (const path of [`/${"x".repeat(43)}/manifest.json`, "/manifest.json", "/olmayan"]) {
    const missing = await visit(path);
    expect([missing.status, missing.headers.get("access-control-allow-origin")]).toEqual([404, "*"]);
  }
  expect((await visit(`/${token}/manifest.json`, { method: "OPTIONS" })).headers.get("access-control-allow-origin")).toBe("*");
});

test("Stremio'daki Ayarla düğmesi kurulum sayfasına gider", async () => {
  const reply = await visit(`/${"x".repeat(43)}/configure`);
  expect([reply.status, reply.headers.get("location")]).toEqual([302, `${SITE}/`]);
});

test("oturumsuz istekler geri çevrilir", async () => {
  expect((await visit("/api/durum")).status).toBe(401);
  for (const path of ["sina", "boyut", "kaydet", "yenile", "adres", "sil"]) expect((await post(`/api/${path}`)).status).toBe(401);
});

test("doğru parola oturum açar", async () => {
  const reply = await post("/api/giris", { parola: "deneme-parola" });
  expect(reply.status).toBe(200);
  const cookie = reply.headers.get("set-cookie")!;
  expect(cookie).toMatch(/^oturum=\d+\.[\w-]{43}; Path=\/; Max-Age=43200; HttpOnly; Secure; SameSite=Strict$/);
  const status = await visit("/api/durum", { headers: cookieOf(cookie) });
  expect([status.status, status.headers.get("cache-control")]).toEqual([200, "no-store"]);
  expect(await status.json()).toEqual({ categories: [], revision: 0, openings: [] });
});

test("yanlış ya da biçimsiz parola", async () => {
  for (const parola of ["yanlis-parola", "", null, 5]) expect((await post("/api/giris", { parola })).status).toBe(401);
});

test("başka siteden ya da form biçiminde gelen istek reddedilir", async () => {
  const session = await login();
  expect((await post("/api/sil", {}, { ...session, origin: "https://kotu.example" })).status).toBe(403);
  expect((await post("/api/sil", {}, { ...session, "content-type": "text/plain" })).status).toBe(403);
});

test("bozuk JSON 400, çok büyük gövde 413, bilinmeyen adres 404", async () => {
  const session = await login();
  const headers = { ...session, "content-type": "application/json", origin: SITE };
  expect((await visit("/api/sina", { method: "POST", body: "{", headers })).status).toBe(400);
  expect((await visit("/api/sina", { method: "POST", body: "[]", headers })).status).toBe(400);
  expect((await post("/api/sina", { a: "x".repeat(70_000) }, session)).status).toBe(413);
  expect((await post("/api/baska", {}, session)).status).toBe(404);
  expect((await visit("/api/sil", { headers: session })).status).toBe(404);
});

test("beş yanlış denemeden sonra giriş kilitlenir, eklenti çalışır, 15 dakika sonra açılır", async () => {
  const { token } = await install();
  for (let i = 0; i < 5; i++) expect((await post("/api/giris", { parola: "yanlis" })).status).toBe(401);
  const locked = await post("/api/giris", { parola: "deneme-parola" });
  expect(locked.status).toBe(429);
  expect(Number(locked.headers.get("retry-after"))).toBeGreaterThan(880);
  expect(Number(locked.headers.get("retry-after"))).toBeLessThanOrEqual(900);
  expect((await visit(`/${token}/manifest.json`)).status).toBe(200);
  await advance(profile(), 15 * 60_000 + 1000);
  expect((await post("/api/giris", { parola: "deneme-parola" })).status).toBe(200);
});

test("15 dakikaya yayılan yanlış denemeler kilitlemez", async () => {
  for (let i = 0; i < 8; i++) {
    expect((await post("/api/giris", { parola: "yanlis" })).status).toBe(401);
    await advance(profile(), 5 * 60_000);
  }
});

test("her şeyi silmek kilidi kaldırmaz", async () => {
  for (let i = 0; i < 5; i++) await post("/api/giris", { parola: "yanlis" });
  await profile().wipe();
  expect((await post("/api/giris", { parola: "deneme-parola" })).status).toBe(429);
});

test("süresi geçmiş, kurcalanmış ya da eski parolayla açılmış oturum geçmez", async () => {
  const good = cookieOf(await issueSession(env, Date.now())).cookie;
  const old = cookieOf(await issueSession(env, Date.now() - SESSION_MS - 1000)).cookie;
  const longer = good.replace(/=(\d+)/, (_, at) => `=${Number(at) + 1}`);
  const formerPassword = cookieOf(await issueSession({ ...env, SETUP_PASSWORD: "eski-parola" }, Date.now())).cookie;
  const status = async (cookie: string) => (await visit("/api/durum", { headers: { cookie } })).status;
  expect(await status(good)).toBe(200);
  expect(await status(`baska=1; ${good}`)).toBe(200);
  for (const cookie of [old, longer, formerPassword, "oturum=", "oturum=1.2"]) expect(await status(cookie)).toBe(401);
});

test.each([
  ["parola yok", { SETUP_PASSWORD: undefined }],
  ["parola kısa", { SETUP_PASSWORD: "1234567" }],
  ["anahtar yok", { CONFIG_KEY: undefined }],
  ["anahtar bozuk", { CONFIG_KEY: "kisa" }],
])("ayar eksikse: %s", async (_, change) => {
  const request = new Request(`${SITE}/api/giris`, {
    method: "POST",
    body: JSON.stringify({ parola: "1234567" }),
    headers: { "content-type": "application/json", origin: SITE },
  });
  const reply = await worker.fetch(request as never, { ...env, ...change });
  expect(reply.status).toBe(503);
  expect(await reply.json()).toMatchObject({ hata: "ayarsiz" });
});

test("kurulumdan yayına uçtan uca", async () => {
  const { addon } = await install();
  const manifest = await addon("/manifest.json");
  expect(manifest.catalogs[0].name).toBe("Spor");
  const catalog = await addon(row("Spor"));
  const id = encodeURIComponent(catalog.metas[0].id);
  expect((await addon(`/meta/tv/${id}.json`)).meta.name).toBe("ŞİMŞEK SPOR HD");
  expect((await addon(`/stream/tv/${id}.json`)).streams[0].url).toMatch(/^https:\/\/bizimtv\.example\/[\w-]{43}\/yayin\/x4\.m3u8$/);
});

test("kurulum hataları Türkçe metinle döner", async () => {
  const session = await login();
  const reply = await post("/api/sina", { source: { ...account("kullanici"), password: "yanlis" } }, session);
  expect([reply.status, await reply.json()]).toEqual([200, { hata: "auth", metin: "Kullanıcı adı ya da şifre yanlış" }]);
  const empty = await post("/api/kaydet", { source: account("kullanici"), selection: { home: [], discover: [] } }, session);
  expect(await empty.json()).toEqual({ hata: "home_empty", metin: "Ana sayfa için en az bir kategori seçin" });
});

test("boyut, yenile, adres, sil", async () => {
  const { session, token } = await install();
  const size = await (await post("/api/boyut", { selection }, session)).json<any>();
  expect(size).toEqual({ bytes: expect.any(Number), max: 7680 });
  const many = refs(...Array.from({ length: 700 }, (_, i) => `Uzun Kategori ${i}`));
  expect(await (await post("/api/boyut", { selection: { home: many.slice(0, 1), discover: many } }, session)).json()).toMatchObject({
    hata: "too_big",
    metin: "Seçilen kategoriler Stremio'nun sınırını aşıyor, birkaçını kapatın",
  });
  expect(await (await post("/api/yenile", {}, session)).json()).toEqual({ ok: true });
  const next = await (await post("/api/adres", {}, session)).json<{ token: string }>();
  expect(next.token).not.toBe(token);
  expect((await visit(`/${token}/manifest.json`)).status).toBe(404);
  expect(await (await post("/api/sil", {}, session)).json()).toEqual({ ok: true });
  expect((await visit(`/${next.token}/manifest.json`)).status).toBe(404);
});

test("hiçbir kurulum yanıtı şifreyi ya da kullanıcı adını geri vermez", async () => {
  const session = await login();
  const replies = [
    await post("/api/sina", { source: account("kullanici") }, session),
    await post("/api/kaydet", { source: account("kullanici"), selection }, session),
    await visit("/api/durum", { headers: session }),
    await post("/api/yenile", {}, session),
  ];
  for (const reply of replies) {
    expect(reply.status).toBe(200);
    expect(await reply.text()).not.toMatch(/"parola"|kullanici/);
  }
});

// Yayın kapısı

const TV = { "user-agent": "Mozilla/5.0 (SMART-TV; Linux; Tizen 9.0)" };
const MPV = { "user-agent": "libmpv" };
const LIVE = "http://panel.example:8080/live/kullanici/parola";

async function gate() {
  const { session, token } = await install();
  const open = (file: string, headers: Record<string, string> = {}, method = "GET") => visit(`/${token}/yayin/${file}`, { method, headers });
  const status = async () => (await visit("/api/durum", { headers: session })).json<any>();
  return { session, token, open, status };
}

test("TV doğrudan sağlayıcıya yönlendirilir", async () => {
  const { open } = await gate();
  const reply = await open("x1.ts", TV);
  expect([reply.status, reply.headers.get("location"), reply.headers.get("cache-control")]).toEqual([302, `${LIVE}/1.ts`, "no-store"]);
  expect((await open("x1.m3u8", TV)).headers.get("location")).toBe(`${LIVE}/1.m3u8`);
  expect((await open("x1.ts", TV, "HEAD")).status).toBe(302);
});

test("Windows oynatıcısına düz TS için kendini yenileyen liste verilir", async () => {
  const { open, token } = await gate();
  const list = await open("x1.ts", MPV);
  expect([list.status, list.headers.get("content-type"), list.headers.get("cache-control")]).toEqual([200, "application/vnd.apple.mpegurl", "no-store"]);
  const part = /^\/.*$/m.exec(await list.text())![0];
  expect(part).toMatch(new RegExp(`^/${token}/yayin/x1\\.ts\\?n=\\d+$`));
  expect((await visit(part, { headers: MPV })).headers.get("location")).toBe(`${LIVE}/1.ts`);
  expect((await open("x1.m3u8", MPV)).headers.get("location")).toBe(`${LIVE}/1.m3u8`);
});

test("Stremio'nun yan istekleri sağlayıcıya ulaşmaz", async () => {
  const { open } = await gate();
  for (const reply of [
    await open("x1.ts", { range: "bytes=0-0" }),
    await open("x1.ts", { range: "bytes=0-65535" }),
    await open("x1.ts", { "user-agent": "node-fetch/1.0 (+https://github.com/bitinn/node-fetch)" }, "HEAD"),
  ]) expect([reply.status, reply.headers.get("location")]).toEqual([403, null]);
});

test("aynı kanal dakikada altı kez açılınca liste biter, bir dakika sonra yeniden sürer", async () => {
  const { open, status } = await gate();
  const ended = async (file: string) => (await (await open(file, MPV)).text()).includes("#EXT-X-ENDLIST");
  for (let i = 0; i < 6; i++) {
    expect(await ended("x1.ts")).toBe(false);
    expect((await open(`x1.ts?n=${i}`, MPV)).status).toBe(302);
  }
  expect([await ended("x1.ts"), await ended("x1.ts"), await ended("x2.ts")]).toEqual([true, true, false]);
  expect((await status()).openings.map((o: { result: string }) => o.result)).toEqual(["durdu", ...Array(5).fill("yeniden"), "acildi"]);
  await advance(profile(), 61_000);
  expect(await ended("x1.ts")).toBe(false);
});

test("bilinmeyen kanal, bozuk ad ve geçersiz adres 404", async () => {
  const { open, token, session } = await gate();
  for (const file of ["x999.ts", "x1.akis", "x1.mp4", "bilgi-expired.ts", "x1.ts/ek"]) expect((await open(file, TV)).status).toBe(404);
  expect((await visit(`/${"x".repeat(43)}/yayin/x1.ts`, { headers: TV })).status).toBe(404);
  await post("/api/adres", {}, session);
  expect((await visit(`/${token}/yayin/x1.ts`, { headers: TV })).status).toBe(404);
});

test("açılışlar kurulum sayfasında adres olmadan görünür", async () => {
  const { open, status, session } = await gate();
  await open("x1.ts", TV);
  await open("x4.ts?n=5", MPV);
  await open("x4.ts", { range: "bytes=0-0" });
  await open("x4.ts", { range: "bytes=0-65535" });
  const { openings } = await status();
  expect(openings).toEqual([
    { at: expect.any(Number), channel: "ŞİMŞEK SPOR HD", agent: "", client: "probe", result: "geri" },
    { at: expect.any(Number), channel: "ŞİMŞEK SPOR HD", agent: "libmpv", client: "mpv", result: "acildi" },
    { at: expect.any(Number), channel: "TRT 1", agent: TV["user-agent"], client: "player", result: "acildi" },
  ]);
  await post("/api/sil", {}, session);
  expect((await status()).openings).toEqual([]);
});

test("aynı anda gelen açılışların hepsi yazılır, kayıt şifreli saklanır ve otuzu geçmez", async () => {
  const { open, status } = await gate();
  await Promise.all(Array.from({ length: 35 }, (_, i) => open(`x${(i % 8) + 1}.ts`, { "user-agent": `Tizen ${i} ${"u".repeat(200)}` })));
  const { openings } = await status();
  expect(openings).toHaveLength(30);
  expect(new Set(openings.map((o: { agent: string }) => o.agent)).size).toBe(30);
  expect(openings[0].agent).toHaveLength(80);
  await expect.poll(() =>
    runInDurableObject(profile(), async (_, state) => {
      const { iv, data } = state.storage.sql.exec<{ iv: ArrayBuffer; data: ArrayBuffer }>("SELECT iv, data FROM kv WHERE key = 'openings'").one();
      expect(new TextDecoder().decode(data)).not.toContain("Tizen");
      return (await unseal<unknown[]>(await importKey(env.CONFIG_KEY!), { iv, data })).length;
    }),
  ).toBe(30);
});
