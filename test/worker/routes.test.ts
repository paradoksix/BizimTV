import { runInDurableObject } from "cloudflare:test";
import { env, exports } from "cloudflare:workers";
import { beforeEach, expect, test } from "vitest";
import worker, { type Profile } from "../../src/worker/index.ts";
import { issueSession, SESSION_MS } from "../../src/worker/session.ts";
import { account, advance, refs, row, selection } from "./helpers.ts";

const SITE = "https://bizimtv.example";
const profile = () => env.PROFILE.get(env.PROFILE.idFromName("profil"));

beforeEach(() =>
  runInDurableObject<Profile, void>(profile(), (instance, state) => {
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
  expect([found.status, found.headers.get("access-control-allow-origin"), found.headers.get("cache-control")]).toEqual([200, "*", "max-age=300"]);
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
  expect(await status.json()).toEqual({ categories: [], revision: 0 });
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
  expect((await addon(`/stream/tv/${id}.json`)).streams[0].url).toBe("http://panel.example:8080/live/kullanici/parola/4.m3u8");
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
