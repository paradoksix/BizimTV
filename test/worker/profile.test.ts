import { runInDurableObject } from "cloudflare:test";
import { afterEach, expect, test, vi } from "vitest";
import type { Profile } from "../../src/worker/index.ts";
import { importKey, seal, unseal } from "../../src/worker/vault.ts";
import { account, advance, breakAccount, endAccount, fresh, HOUR, ORIGIN, panelCount, panelFail, refs, row, saved, selection, shelfRefs } from "./helpers.ts";

afterEach(() => panelFail(false));

test("kasa: şifreler, çözer, yanlış anahtarla açılmaz", async () => {
  const key = await importKey(btoa("0123456789abcdef0123456789abcdef"));
  const sealed = await seal(key, { a: "gizli" });
  expect(new TextDecoder().decode(sealed.data)).not.toContain("gizli");
  expect(await unseal(key, sealed)).toEqual({ a: "gizli" });
  await expect(unseal(await importKey(btoa("x".repeat(32))), sealed)).rejects.toThrow();
  await expect(importKey("kisa")).rejects.toThrow();
});

test("tanım seçilen satırları taşır", async () => {
  const { get } = await saved();
  const reply = await get("/manifest.json");
  expect(JSON.parse(reply.body).catalogs.map((c: { name: string }) => c.name)).toEqual(["Spor", "Tüm kanallar", "Kanallar"]);
  expect(reply.cache).toBe("no-store"); // satırlar değişince hemen yeni tanım kurulabilsin
});

test("ana sayfa satırı", async () => {
  const { metas } = await saved();
  expect((await metas(row("Spor"))).map((m) => m.name)).toEqual(["ŞİMŞEK SPOR HD", "Spor Yedek"]);
});

test("Keşfet'te & içeren kategori", async () => {
  const { metas } = await saved();
  expect((await metas(`/catalog/tv/tum/genre=${encodeURIComponent("Çocuk & Aile")}.json`)).map((m) => m.name)).toEqual(["Çizgi Kuşağı"]);
});

test("arama yalnızca açık kategorilere bakar", async () => {
  const { metas } = await saved();
  expect((await metas("/catalog/tv/ara/search=simsek.json")).map((m) => m.name)).toEqual(["ŞİMŞEK SPOR HD"]);
  expect(await metas("/catalog/tv/ara/search=gece.json")).toEqual([]);
});

test("tek kategoride 20.000 kanal saklanır ve sayfalanır", async () => {
  const { metas } = await saved("tek-kategori", { home: refs("Ulusal Kanallar"), discover: [] });
  const path = row("Ulusal Kanallar").replace(".json", "/skip=19950.json");
  expect(await metas(path)).toHaveLength(50);
});

test("kanal sayfası programı, yayın isteği iki biçimi verir", async () => {
  const { get } = await saved();
  const meta = await get("/meta/tv/bizimtv%3Ax1.json");
  expect(JSON.parse(meta.body).meta.description).toMatch(/^Ulusal Kanallar\n\nŞimdi {2}\d\d:00–\d\d:00 {2}Ana Haber\nSonra/);
  const stream = await get("/stream/tv/bizimtv%3Ax1.json");
  expect(JSON.parse(stream.body).streams).toHaveLength(2);
  expect(stream.cache).toBe("no-store");
});

const names = async (get: (path: string) => Promise<{ body: string }>) =>
  JSON.parse((await get("/stream/tv/bizimtv%3Ax1.json")).body).streams.map((s: { description: string }) => s.description.split(" ")[0]);
const guide = async (get: (path: string) => Promise<{ body: string }>) =>
  JSON.parse((await get("/meta/tv/bizimtv%3Ax1.json")).body).meta.description as string;

test("oynatma ayarları hemen geçerli olur", async () => {
  const { stub, get } = await saved();
  expect((await stub.status()).settings).toEqual({ order: "hls", guideShiftMin: 0 });
  expect([await names(get), await guide(get)]).toEqual([["HLS", "TS"], expect.stringMatching(/Şimdi .* {2}Ana Haber\nSonra/)]);

  expect(await stub.setSettings({ order: "ts", guideShiftMin: 60 })).toEqual({ ok: true });
  expect([await names(get), await guide(get)]).toEqual([["TS", "HLS"], expect.stringMatching(/Şimdi .* {2}Sabah Haberleri\nSonra .* {2}Ana Haber$/)]);
  // Yalnızca oynatma değişti; satırlar için TV'yi eşitlemek gerekmez.
  expect((await stub.status()).revision).toBe(1);
});

test("geçersiz ayar yazılmaz, eskisi kalır", async () => {
  const { stub } = await saved();
  await stub.setSettings({ order: "ts", guideShiftMin: -30 });
  expect(await stub.setSettings({ order: "ts", guideShiftMin: 10 })).toEqual({ error: "invalid_input" });
  expect(await stub.setSettings(undefined)).toEqual({ error: "invalid_input" });
  expect((await stub.status()).settings).toEqual({ order: "ts", guideShiftMin: -30 });
});

test("ayarlar kaynak ve seçim değişince korunur", async () => {
  const { stub } = await saved();
  await stub.setSettings({ order: "ts", guideShiftMin: 0 });
  await stub.save({ source: account("html"), selection: { home: refs("<img src=x onerror=window.bozuldu=1>"), discover: [] } });
  await stub.refreshNow();
  expect((await stub.status()).settings).toEqual({ order: "ts", guideShiftMin: 0 });
});

test("ayar yazılırken her şey silinirse ayar geri gelmez", async () => {
  const { stub } = await saved();
  await runInDurableObject(stub, async (profile: Profile) => {
    const writing = profile.setSettings({ order: "ts", guideShiftMin: 60 });
    await profile.wipe();
    expect(await writing).toEqual({ error: "changed" });
  });
  expect((await stub.status()).settings).toEqual({ order: "hls", guideShiftMin: 0 });
});

test("program alınamazsa kanal sayfası yine açılır", async () => {
  const { get } = await saved();
  await panelFail(true);
  expect(JSON.parse((await get("/meta/tv/bizimtv%3Ax1.json")).body).meta.description).toBe("Ulusal Kanallar");
});

test("yanlış anahtar, kurulmamış profil, bilinmeyen kanal ve yol 404", async () => {
  const { stub, get } = await saved();
  expect((await stub.addon("x".repeat(43), "/manifest.json", ORIGIN)).status).toBe(404);
  expect((await fresh().addon("", "/manifest.json", ORIGIN)).status).toBe(404);
  expect((await get("/meta/tv/bizimtv%3Ax999.json")).status).toBe(404);
  expect((await get("/baska.json")).status).toBe(404);
});

test("on satır aynı anda istenince tek yenileme", async () => {
  const { stub, get } = await saved();
  await advance(stub, 7 * HOUR);
  const before = await panelCount();
  const replies = await Promise.all(Array.from({ length: 10 }, () => get(row("Spor"))));
  expect(new Set(replies.map((r) => r.body)).size).toBe(1);
  await vi.waitFor(async () => expect((await stub.status()).fetchedAt).toBeGreaterThan(Date.now() + 6 * HOUR));
  expect(await panelCount()).toBe(before + 1);
});

test("taze listede sağlayıcıya gidilmez", async () => {
  const { stub, get } = await saved();
  await advance(stub, 5 * HOUR);
  const before = await panelCount();
  await get(row("Spor"));
  await scheduler.wait(100); // arka planda başlayacak bir yenilemeye zaman tanır
  expect(await panelCount()).toBe(before);
});

test("yenileme sürerken okuma bozulmaz", async () => {
  const { stub, metas } = await saved("buyuk", { home: refs("Büyük Kategori 1"), discover: refs("Büyük Kategori 2") });
  const refresh = stub.refreshNow();
  const pages = await Promise.all(Array.from({ length: 8 }, () => metas("/catalog/tv/ara/search=kanal.json")));
  expect(await refresh).toEqual({ ok: true });
  expect(pages.map((p) => p.length)).toEqual(Array(8).fill(100));
});

test("yenileme sürerken kaynak değişirse eski kaynağın listesi yazılmaz", async () => {
  const { stub, metas } = await saved("buyuk", { home: refs("Büyük Kategori 1"), discover: [] });
  const refresh = stub.refreshNow();
  await stub.save({ source: account("kullanici"), selection });
  await refresh;
  expect(await metas(row("Spor"))).toHaveLength(2);
});

test("sağlayıcı düşünce son iyi liste kalır, bir dakika yeni istek gitmez", async () => {
  const { stub, metas } = await saved();
  await panelFail(true);
  await advance(stub, 7 * HOUR);
  expect(await stub.refreshNow()).toEqual({ error: "unreachable" });
  await panelFail(false);
  const before = await panelCount();
  expect(await metas(row("Spor"))).toHaveLength(2);
  await scheduler.wait(100);
  expect((await stub.status()).lastError).toBe("unreachable");
  expect(await panelCount()).toBe(before);
  await advance(stub, 61_000);
  await metas(row("Spor"));
  await vi.waitFor(async () => expect((await stub.status()).lastError).toBeUndefined());
});

test("eski liste varken süre dolarsa neden en başta", async () => {
  const { stub, get } = await saved();
  await breakAccount(stub, "suresi-dolmus");
  expect(await stub.refreshNow()).toEqual({ error: "expired" });
  const reply = await get(row("Spor"));
  expect(JSON.parse(reply.body).metas.map((m: { name: string }) => m.name)).toEqual(["Hesabın süresi dolmuş", "ŞİMŞEK SPOR HD", "Spor Yedek"]);
  expect(reply.cache).toBe("no-store");
  expect(JSON.parse((await get("/meta/tv/bizimtv%3Abilgi-expired.json")).body).meta.name).toBe("Hesabın süresi dolmuş");
  expect(JSON.parse((await get("/stream/tv/bizimtv%3Abilgi-expired.json")).body)).toEqual({ streams: [] });
});

test("hesabın süresi liste tazeyken dolarsa neden hemen görünür, uzatılınca kendiliğinden kalkar", async () => {
  const { stub, metas } = await saved();
  await endAccount(stub);
  expect((await stub.status()).lastError).toBe("expired");
  expect((await metas(row("Spor"))).map((m) => m.name)).toEqual(["Hesabın süresi dolmuş", "ŞİMŞEK SPOR HD", "Spor Yedek"]);
  // Uydurma sağlayıcı hesabı uzatılmış bildirir; satırın istenmesi yenilemeyi başlatmış olmalıdır.
  await vi.waitFor(async () => expect((await stub.status()).lastError).toBeUndefined());
  expect(await metas(row("Spor"))).toHaveLength(2);
});

test("hesap hatası giderilince kart bir dakika içinde kalkar", async () => {
  const { stub, metas } = await saved();
  await breakAccount(stub, "suresi-dolmus");
  await stub.refreshNow();
  await breakAccount(stub, "kullanici");
  await advance(stub, 61_000);
  expect(await metas(row("Spor"))).toHaveLength(3);
  await vi.waitFor(async () => expect(await metas(row("Spor"))).toHaveLength(2));
});

test("sağlayıcı bir günden uzun süre yanıt vermezse nedeni de görünür", async () => {
  const { stub, metas } = await saved();
  await breakAccount(stub, "reddet");
  await advance(stub, 7 * HOUR);
  await stub.refreshNow();
  expect(await metas(row("Spor"))).toHaveLength(2);
  await advance(stub, 20 * HOUR);
  await stub.refreshNow();
  expect((await metas(row("Spor")))[0]!.name).toBe("Sağlayıcı bağlantıyı reddetti");
});

test("kategori kaybolursa kart bir kez çıkar", async () => {
  const { metas } = await saved();
  expect((await metas("/catalog/tv/cyok.json")).map((m) => m.name)).toEqual(["Bu kategori listede artık yok"]);
  expect(await metas("/catalog/tv/cyok/skip=1.json")).toEqual([]);
});

test("seçim değişince sürüm artar, adres değişmez", async () => {
  const { stub, token, get } = await saved();
  expect(await stub.save({ selection: { home: refs("Haber"), discover: [] } })).toEqual({ token });
  expect((await stub.status()).revision).toBe(2);
  expect(JSON.parse((await get("/manifest.json")).body)).toMatchObject({ version: "1.0.2", catalogs: [{ name: "Haber" }, { id: "ara" }] });
});

test("listede olmayan ya da biçimsiz seçim kaydedilmez", async () => {
  const { stub } = await saved();
  expect(await stub.save({ selection: { home: refs("Uydurma"), discover: [] } })).toEqual({ error: "home_empty" });
  expect(await stub.save({ selection: { home: [null, 5, { name: 7 }] } as never })).toEqual({ error: "home_empty" });
  expect(await stub.save({ selection: null as never })).toEqual({ error: "home_empty" });
});

test("kaynaksız kayıt reddedilir", async () => {
  expect(await fresh().save({ selection })).toEqual({ error: "invalid_input" });
});

test("okunamayan yeni kaynak kaydedilmez", async () => {
  const { stub, metas } = await saved();
  expect(await stub.save({ source: account("reddet"), selection })).toEqual({ error: "refused" });
  expect(await metas(row("Spor"))).toHaveLength(2);
  expect((await stub.status()).lastError).toBeUndefined();
});

test("sınama kategorileri ve varsayılan seçimi verir, hiçbir şey kaydetmez", async () => {
  const stub = fresh();
  const result = await stub.probe(account("kullanici"));
  if ("error" in result) throw new Error(result.error);
  expect(result.categories.map((c) => [c.name, c.count, c.adult])).toEqual([
    ["Ulusal Kanallar", 3, false], ["Spor", 2, false], ["Haber", 1, false], ["Çocuk & Aile", 1, false], ["Yetişkin", 1, true],
    ["Klasikler", 2, false], ["Yerli", 2, false], ["Yetişkin Filmler", 1, true], ["Yerli", 2, false],
  ]);
  expect(result.categories.map((c) => c.kind).slice(4)).toEqual([undefined, "movie", "movie", "movie", "series"]);
  expect(result.defaults.home).toEqual([]);
  expect(result.defaults.discover).toHaveLength(7);
  expect(result.account.status).toBe("active");
  expect(await stub.status()).toEqual({ categories: [], revision: 0, openings: [], sources: [], settings: { order: "hls", guideShiftMin: 0 } });
});

test("sağlayıcı değişirken aynı adlı kategorilerin seçimi önerilir", async () => {
  const chosen = { ...selection, discover: [...selection.discover, ...shelfRefs("movie", "Yerli")] };
  const { stub } = await saved("kullanici", chosen);
  const result = await stub.probe(account("kullanici"));
  expect(result).toMatchObject({ defaults: chosen });
});

test("başka sağlayıcı sınanırken yeni kategoriler açık önerilir", async () => {
  const { stub } = await saved();
  const result = await stub.probe(account("buyuk"));
  if ("error" in result) throw new Error(result.error);
  expect(result.defaults.home).toEqual([]);
  expect(result.defaults.discover.length).toBeGreaterThan(150);
});

test("kaydedilirken silinen profil geri gelmez", async () => {
  const { stub } = await saved();
  const saving = stub.save({ source: account("buyuk"), selection: { home: refs("Büyük Kategori 1"), discover: [] } });
  await stub.wipe();
  expect(await saving).toEqual({ error: "changed" });
  expect(await stub.status()).toEqual({ categories: [], revision: 0, openings: [], sources: [], settings: { order: "hls", guideShiftMin: 0 } });
});

test("sınama kayıtlı kaynağı bozmaz", async () => {
  const { stub } = await saved();
  expect(await stub.probe(account("reddet"))).toEqual({ error: "refused" });
  expect((await stub.status()).lastError).toBeUndefined();
});

test("sayısal adrese istek gitmez", async () => {
  const source = { ...account("kullanici"), server: "http://1.2.3.4:8080" };
  const before = await panelCount();
  expect(await fresh().probe(source)).toEqual({ error: "numeric_address" });
  expect(await fresh().save({ source, selection })).toEqual({ error: "numeric_address" });
  expect(await panelCount()).toBe(before);
});

test("adres değişince eskisi ölür", async () => {
  const { stub, get } = await saved();
  const { token } = await stub.rotate();
  expect(token).toMatch(/^[\w-]{43}$/);
  expect((await get("/manifest.json")).status).toBe(404);
  expect((await stub.addon(token, "/manifest.json", ORIGIN)).status).toBe(200);
});

test("diskte ve durumda açık bilgi yok", async () => {
  const { stub } = await saved();
  const status = await stub.status();
  expect(status.source).toEqual({ kind: "xtream", host: "panel.example:8080", user: "ku***" });
  expect(JSON.stringify(status)).not.toMatch(/parola|kullanici/);
  await runInDurableObject(stub, (_, state) => {
    let cells = 0;
    for (const table of ["chunk", "kv", "state"]) {
      for (const record of state.storage.sql.exec(`SELECT * FROM ${table}`)) {
        for (const cell of Object.values(record)) {
          cells++;
          const shown = cell instanceof ArrayBuffer ? new TextDecoder().decode(cell) : String(cell);
          expect(shown).not.toMatch(/parola|kullanici|panel\.example|Haber/);
        }
      }
    }
    expect(cells).toBeGreaterThan(10);
  });
});

test("her şeyi sil", async () => {
  const { stub, get } = await saved();
  await stub.setSettings({ order: "ts", guideShiftMin: 60 });
  await stub.wipe();
  expect(await stub.status()).toEqual({ categories: [], revision: 0, openings: [], sources: [], settings: { order: "hls", guideShiftMin: 0 } });
  expect((await get("/manifest.json")).status).toBe(404);
});

const second = { ...account("html"), server: "http://panel.example:8080" };
const secondRows = { home: refs("<img src=x onerror=window.bozuldu=1>"), discover: [] };

test("önceki kaynak saklanır, seçimiyle geri dönülür, şifre dışarı verilmez", async () => {
  const { stub, token } = await saved();
  await stub.save({ source: second, selection: secondRows });
  const { sources } = await stub.status();
  expect(sources.map((s) => [s.user, s.active])).toEqual([["ht***", true], ["ku***", false]]);
  expect(sources[0]).toMatchObject({ kind: "xtream", host: "panel.example:8080" });
  expect(await stub.sourceFields(sources[1]!.id)).toEqual({ server: "http://panel.example:8080", username: "kullanici" });
  expect(await stub.sourceFields(undefined)).toEqual({ error: "invalid_input" });
  expect(JSON.stringify(await stub.status())).not.toContain("parola");

  expect(await stub.save({ source: { saved: sources[1]!.id } })).toEqual({ token });
  const back = await stub.status();
  expect([back.selection, back.sources.map((s) => [s.user, s.active])]).toEqual([selection, [["ku***", true], ["ht***", false]]]);
});

test("kayıtlı kaynak şifre yazmadan sınanır, bilinmeyen kimlik geri çevrilir", async () => {
  const { stub } = await saved();
  const [current] = (await stub.status()).sources;
  expect(await stub.probe({ saved: current!.id })).toMatchObject({ account: { status: "active" }, defaults: selection });
  expect(await stub.probe({ saved: "yok" })).toEqual({ error: "invalid_input" });
  expect(await stub.save({ source: { saved: "yok" }, selection })).toEqual({ error: "invalid_input" });
});

test("aynı hesap yeniden girilince ikinci kez eklenmez", async () => {
  const { stub } = await saved();
  await stub.save({ source: account("kullanici"), selection });
  expect((await stub.status()).sources).toHaveLength(1);
});

test("kullanılmayan kaynak kaldırılır, kullanılan kaldırılmaz", async () => {
  const { stub } = await saved();
  await stub.save({ source: second, selection: secondRows });
  const [active, old] = (await stub.status()).sources;
  expect(await stub.forget(active!.id)).toEqual({ error: "invalid_input" });
  expect(await stub.forget(old!.id)).toEqual({ ok: true });
  expect((await stub.status()).sources).toEqual([active]);
});
