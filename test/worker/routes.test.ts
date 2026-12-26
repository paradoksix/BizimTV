import { runDurableObjectAlarm, runInDurableObject } from "cloudflare:test";
import { env, exports } from "cloudflare:workers";
import { beforeEach, expect, test, vi } from "vitest";
import worker, { type Profile } from "../../src/worker/index.ts";
import { issueSession, SESSION_MS } from "../../src/worker/session.ts";
import { importKey, unseal } from "../../src/worker/vault.ts";
import { account as example, advance, refs, row, selection, shelfRefs } from "./helpers.ts";

const SITE = "https://bizimtv.example";
/** profile.test.ts panelin arızasını ve sayacını kullanır; bu dosya ayrı bir panelle çalışır. */
const account = (username: string) => ({ ...example(username), server: "http://panel.example:8081" });
const profile = () => env.PROFILE.get(env.PROFILE.idFromName("profil"));

beforeEach(() =>
  runInDurableObject<Profile, void>(profile(), async (instance, state) => {
    await instance.wipe();
    instance.now = Date.now;
    for (const table of ["chunk", "kv", "state", "match", "info"]) state.storage.sql.exec(`DELETE FROM ${table}`);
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

async function install(username = "kullanici", chosen = selection) {
  const session = await login();
  const { token } = await (await post("/api/kaydet", { source: account(username), selection: chosen }, session)).json<{ token: string }>();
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
  for (const path of ["sina", "boyut", "kaydet", "yenile", "adres", "ayarlar", "unut", "kaynak", "eslesme-listesi", "eslesmeler", "onizleme", "sil"]) expect((await post(`/api/${path}`)).status).toBe(401);
});

test("doğru parola oturum açar", async () => {
  const reply = await post("/api/giris", { parola: "deneme-parola" });
  expect(reply.status).toBe(200);
  const cookie = reply.headers.get("set-cookie")!;
  expect(cookie).toMatch(/^oturum=\d+\.[\w-]{43}; Path=\/; Max-Age=43200; HttpOnly; Secure; SameSite=Strict$/);
  const status = await visit("/api/durum", { headers: cookieOf(cookie) });
  expect([status.status, status.headers.get("cache-control")]).toEqual([200, "no-store"]);
  expect(await status.json()).toEqual({ categories: [], revision: 0, openings: [], sources: [], settings: { order: "hls", guideShiftMin: 0 } });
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

test("oynatma ayarları sayfadan yazılır, geçersizi açıklamayla döner", async () => {
  await install();
  const session = await login();
  expect(await (await post("/api/ayarlar", { order: "ts", guideShiftMin: 30 }, session)).json()).toEqual({ ok: true });
  expect(await (await post("/api/ayarlar", { order: "ts", guideShiftMin: 7 }, session)).json()).toEqual({ hata: "invalid_input", metin: expect.any(String) });
  expect(await (await visit("/api/durum", { headers: session })).json()).toMatchObject({ settings: { order: "ts", guideShiftMin: 30 } });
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
const LIVE = "http://panel.example:8081/live/kullanici/parola";

async function gate(...setup: Parameters<typeof install>) {
  const { session, token } = await install(...setup);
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

/** Windows oynatıcısının yaptığı gibi listeyi izler: önce oturum, sonra her kesintide yeni parça. */
async function player(open: (file: string, headers?: Record<string, string>) => Promise<Response>, file: string) {
  const line = async (reply: Response) => (/^\/.*$/m.exec(await reply.text())?.[0] ?? "").split("/").at(-1)!;
  const list = await line(await open(file, MPV));
  return {
    list,
    /** Listeyi okur, parça varsa açar. Liste bittiyse null. */
    next: async () => {
      const part = await line(await open(list, MPV));
      return part ? (await open(part, MPV)).headers.get("location") : null;
    },
  };
}

test("Windows oynatıcısına düz TS için kendini yenileyen liste verilir", async () => {
  const { open } = await gate();
  const first = await open("x1.ts", MPV);
  expect([first.status, first.headers.get("content-type"), first.headers.get("cache-control")]).toEqual([200, "application/vnd.apple.mpegurl", "no-store"]);
  const pc = await player(open, "x1.ts");
  expect(pc.list).toMatch(/^x1\.ts\?s=[\w-]{8}$/);
  expect((await player(open, "x1.ts")).list).not.toBe(pc.list);
  expect(await pc.next()).toBe(`${LIVE}/1.ts`);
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

const results = async (status: () => Promise<any>) => (await status()).openings.map((o: { result: string }) => o.result);

test("dakikada altı kez açılınca bırakılır, kanala yeniden girince baştan korunur", async () => {
  const { open, status } = await gate();
  const pc = await player(open, "x1.ts");
  for (let i = 0; i < 6; i++) expect(await pc.next()).toBe(`${LIVE}/1.ts`);
  expect([await pc.next(), await pc.next()]).toEqual([null, null]);
  expect(await results(status)).toEqual(["durdu", ...Array(5).fill("yeniden"), "acildi"]);
  const again = await player(open, "x1.ts");
  for (let i = 0; i < 2; i++) expect(await again.next()).toBe(`${LIVE}/1.ts`);
});

test("tek bağlantıda son açan cihaz kazanır, başka kanal da olsa", async () => {
  const { open, status } = await gate();
  const pc = await player(open, "x1.ts");
  await pc.next();
  await advance(profile(), 5 * 60_000);
  await open("x2.ts", TV);
  await advance(profile(), 2_000);
  expect([await pc.next(), await pc.next()]).toEqual([null, null]);
  expect(await results(status)).toEqual(["devretti", "acildi", "acildi"]);
  expect(await (await player(open, "x1.ts")).next()).toBe(`${LIVE}/1.ts`);
});

test("listesini yenileyen TV ve art arda gelen istekler tek açılış sayılır", async () => {
  const { open, status } = await gate();
  await open("x1.ts", TV, "HEAD");
  await open("x1.ts", TV);
  await open("x1.ts", TV);
  expect(await results(status)).toEqual(["acildi"]);
  await advance(profile(), 10_000);
  await open("x1.ts", TV);
  expect(await results(status)).toEqual(["yeniden", "acildi"]);
  await advance(profile(), 120_000);
  for (let i = 0; i < 5; i++) {
    await open("x2.m3u8", TV);
    await advance(profile(), 70_000);
  }
  expect(await results(status)).toEqual(["acildi", "yeniden", "acildi"]);
});

test.each([1, 2, 3, 4])("açılış sürerken (%i. çözmede) silinen profilde geçmiş kalmaz", async (nth) => {
  const { token } = await gate();
  await runInDurableObject<Profile, void>(profile(), async (instance, state) => {
    const { decrypt } = SubtleCrypto.prototype;
    let calls = 0;
    const spy = vi.spyOn(SubtleCrypto.prototype, "decrypt").mockImplementation(async function (this: SubtleCrypto, ...args) {
      const plain = await decrypt.apply(this, args);
      if (++calls === nth) await instance.wipe();
      return plain;
    });
    await instance.open(token, { id: "x1", format: "ts", client: "player", segment: false, head: false, agent: "Tizen", path: "" });
    spy.mockRestore();
    await scheduler.wait(20);
    expect(state.storage.sql.exec("SELECT key FROM kv").toArray()).toEqual([]);
  });
});

const films = { ...selection, discover: [...selection.discover, ...shelfRefs("movie", "Klasikler", "Yerli"), ...shelfRefs("series", "Yerli")] };
const FILES = "http://panel.example:8081";

test("film ve bölüm her oynatıcıda doğrudan dosyaya gider", async () => {
  const { open, status } = await gate("kullanici", films);
  for (const headers of [TV, MPV]) {
    const film = await open("f1.mp4", headers);
    expect([film.status, film.headers.get("location")]).toEqual([302, `${FILES}/movie/kullanici/parola/1.mp4`]);
    expect((await open("d1-102.ts", headers)).headers.get("location")).toBe(`${FILES}/series/kullanici/parola/102.ts`);
  }
  expect((await status()).openings.map((o: { channel: string }) => o.channel)).toEqual([
    "Pioneer One", "Yaşayan Ölülerin Gecesi (1968) [TR Dublaj]", "Pioneer One", "Yaşayan Ölülerin Gecesi (1968) [TR Dublaj]",
  ]);
  for (const file of ["f999.mp4", "d9-1.mp4", "f1.m/p", "d1.mp4", "f5.mp4", "x1.mkv"]) expect((await open(file, TV)).status).toBe(404);
});

test("ileri sarma açılış kaydını doldurmaz", async () => {
  const { open, status } = await gate("kullanici", films);
  for (let i = 0; i < 8; i++) {
    await open("f1.mp4", { ...TV, range: `bytes=${i}000-` });
    await advance(profile(), 5_000);
  }
  expect(await results(status)).toEqual(["acildi"]);
});

test("filmde yan istek yalnızca yayın hakkı birden çoksa geçer", async () => {
  const probe = { range: "bytes=0-65535" };
  const one = await gate("kullanici", films);
  expect((await one.open("f1.mp4", probe)).status).toBe(403);
  const two = await gate("genis-arsiv", films);
  expect((await two.open("f1.mp4", probe)).headers.get("location")).toBe(`${FILES}/movie/genis-arsiv/parola/1.mp4`);
  expect(await results(two.status)).not.toContain("acildi");
  expect((await two.open("x1.ts", probe)).status).toBe(403);
});

test("altyazı ayarı açıkken filmde yan istek geçer, canlı yayında geçmez", async () => {
  const one = await gate("kullanici", films);
  const probe = { range: "bytes=0-65535" };
  expect(await (await post("/api/ayarlar", { order: "hls", guideShiftMin: 0, fileSubtitles: true }, one.session)).json()).toEqual({ ok: true });
  expect((await one.open("f1.mp4", probe)).headers.get("location")).toContain("/movie/kullanici/parola/1.mp4");
  expect((await one.open("f1.mp4", probe)).status).toBe(302);
  expect((await one.open("x1.ts", probe)).status).toBe(403);
  expect(await results(one.status)).toEqual(["geri", "izin"]);
});

test("bulunan yapımların adları en çok 25'erli verilir, bozuk kimlik sorulmaz", async () => {
  const session = await login();
  const names = async (yapimlar: unknown) => (await (await post("/api/eslesmeler", { yapimlar }, session)).json<{ adlar: object }>()).adlar;
  const film = { kind: "movie", imdb: "tt0063350" };
  expect(await names([film, { kind: "series", imdb: "tt1748166" }, { kind: "movie", imdb: "tt404" }])).toEqual({
    tt0063350: "Night of the Living Dead (1968)", tt1748166: "Pioneer One (2010-2011)",
  });
  for (const bad of [undefined, "tt0063350", [null], [{ kind: "tv", imdb: film.imdb }], [{ kind: "movie", imdb: "tt1/../x" }]]) expect(await names(bad)).toEqual({});
  expect(await names([...Array.from({ length: 25 }, () => ({ kind: "movie", imdb: "tt0000006" })), film])).toEqual({ tt0000006: "Tarihsiz" });
});

test("önizleme satırları TV'deki sırayla ve görselleriyle gelir", async () => {
  const { session, addon } = await install("kullanici", { ...selection, discover: [...selection.discover, ...films.discover] });
  const rows = async (kategoriler: unknown) => (await (await post("/api/onizleme", { kategoriler }, session)).json<{ previews: Record<string, { name: string; image?: string }[]> }>()).previews;
  const [live] = refs("Ulusal Kanallar");
  const [old] = shelfRefs("movie", "Klasikler");
  await runDurableObjectAlarm(profile());
  const got = await rows([live!.id, old!.id, "yok", 5]);
  expect(Object.keys(got).sort()).toEqual([live!.id, old!.id].sort());
  expect(got[live!.id]).toEqual([
    { name: "TRT 1", image: "http://panel.example:8081/logo/1.png" }, { name: "Deneme Kanalı", image: "http://panel.example:8081/logo/yok.png" }, { name: "Logosuz Kanal" },
  ]);
  const { metas } = await addon(`/catalog/movie/${old!.id}.json`);
  expect(got[old!.id]).toEqual(metas.map(({ name, poster }: { name: string; poster: string }) => ({ name, image: poster })));
  expect(await rows("yok")).toEqual({});
});

test("önizleme en çok on satır ve on kare verir; sınanan kaynağınki sınama yanıtında gelir", async () => {
  const names = Array.from({ length: 12 }, (_, i) => `Büyük Kategori ${i}`);
  const { session } = await install("buyuk", { home: refs(names[0]!), discover: [] });
  const { previews } = await (await post("/api/onizleme", { kategoriler: refs(...names).map(({ id }) => id) }, session)).json<{ previews: Record<string, object[]> }>();
  expect(Object.values(previews).map((tiles) => tiles.length)).toEqual(Array(10).fill(10));
  const probed = await (await post("/api/sina", { source: account("buyuk") }, session)).json<{ previews: Record<string, object[]> }>();
  expect(Object.keys(probed.previews)).toHaveLength(200);
  expect(probed.previews[refs(names[3]!)[0]!.id]).toEqual(previews[refs(names[3]!)[0]!.id]);
});

test("görsel yalnızca oturumla, yalnızca görselse ve sınırı aşmıyorsa verilir", async () => {
  const picture = (adres: string, headers = {}) => visit(`/api/gorsel?adres=${encodeURIComponent(adres)}`, { headers });
  const PANEL = "http://panel.example:8081";
  expect((await picture(`${PANEL}/logo/1.png`)).status).toBe(401);
  const session = await login();
  const good = await picture(`${PANEL}/logo/1.png`, session);
  expect([good.status, good.headers.get("content-type"), good.headers.get("cache-control"), good.headers.get("x-content-type-options"), good.headers.get("content-security-policy")])
    .toEqual([200, "image/png", "private, max-age=86400", "nosniff", "default-src 'none'; sandbox"]);
  expect(new Uint8Array(await good.arrayBuffer()).slice(1, 4)).toEqual(new TextEncoder().encode("PNG"));
  for (const bad of ["", "javascript:1", "file:///etc/passwd", `${PANEL}/logo/yok.png`, `${PANEL}/logo/buyuk.png`, `${PANEL}/x?username=bozuk`]) {
    const reply = await picture(bad, session);
    expect(reply.status).toBe(404);
    expect(await reply.text()).not.toContain("panel.example");
  }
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

test("aynı anda gelen açılışların hepsi yazılır, kayıt şifreli saklanır ve son otuzu görünür", async () => {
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
  ).toBe(35);
});
