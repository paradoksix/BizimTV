# BizimTV Stremio Eklentisi Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** Xtream ya da M3U kaynağındaki canlı kanalları, Samsung TV'deki Stremio'nun ana sayfasında satır satır gösteren bulut eklentisi.

**Architecture:** `src/core` kaynağı okuyup tek bir anlık görüntüye çevirir ve Stremio yanıtlarını üretir; Cloudflare'i bilmez. `src/worker` bunu bir Worker ve tek bir Durable Object ile sunar, her şeyi şifreli saklar. `public/` veri içermeyen kurulum sayfasıdır, yalnızca `/api/*` ile konuşur.

**Tech Stack:** TypeScript 7, Node 24, Vitest 5, `@cloudflare/vitest-plugin` 1.x, Wrangler 4, Cloudflare Workers + SQLite destekli Durable Object. Bu birleşim 26 Aralık 2026'da geçici bir klasörde denendi ve çalıştı.

**Spec:** `docs/superpowers/specs/2026-12-26-bizimtv-stremio-eklentisi-design.md`

## Global Constraints

- Çalışma anında dış bağımlılık yok; yalnızca `devDependencies`.
- `src/core` içinden `cloudflare:*` içe aktarılmaz; ağ erişimi dışarıdan verilen `Fetch` ile yapılır.
- Eklenti tanımı en çok 8192 bayt; kendi sınırımız `MANIFEST_BUDGET = 7680` (kalanı adres ve bayraklar için pay).
- Ana sayfada en az 1, en çok 10 satır; sayfa başına 100 kanal; liste 6 saatte eskir.
- Program saatleri `Europe/Istanbul`.
- Parola: 15 dakikada 5 yanlış denemeden sonra 15 dakika kilit; kilit TV'yi etkilemez.
- Depo herkese açık: gerçek yanıt, sağlayıcı adı, kurulum adresi, kullanıcı adı ya da şifre girmez. Uydurma değerler yalnızca `panel.example`, `kullanici`, `parola`.
- Hata iletileri ve kayıtlar yalnızca hata kodu içerir; adres içermez. Cloudflare istek kayıtları kapalıdır.
- Kullanıcının gördüğü bütün metinler Türkçedir.
- Commit iletilerine model adı yazılmaz.

## Review Focus

1. **Kategori adında `&`, `/`, `%` olması** ("Çocuk & Aile"): Keşfet'te seçilince kanallar gelmeli. → Görev 5
2. **TV'nin 10 satırı aynı anda istemesi**, liste eskiyken: sağlayıcıya tek yenileme gitmeli, listeler karışmamalı. → Görev 6 (ölçüm sırasında bu hata gerçekten oluştu)
3. **M3U dosyasında film ve dizilerin de olması:** canlı satırlara karışmamalı. → Görev 2
4. **Aramada Türkçe harf kullanılmaması** ("simsek" ↔ "ŞİMŞEK"): kanal bulunmalı. → Görev 5
5. **Eski liste varken hesabın süresinin dolması:** kanallar açılmazken nedeni görünmeli. → Görev 6

## Dosyalar

| Dosya | Sorumluluğu |
|---|---|
| `src/core/types.ts`, `errors.ts` | Ortak türler, hata kodları ve Türkçe metinleri |
| `src/core/text.ts` | `fold`, `hash53`, `categoryId` |
| `src/core/source.ts` | Girilen adresi ve bilgileri `Source`a çevirme |
| `src/core/http.ts` | Süre ve boyut sınırıyla indirme, hata eşleme |
| `src/core/m3u.ts`, `xtream.ts` | Kaynak okuyucular |
| `src/core/snapshot.ts` | Kaynağı `Snapshot`a çevirme |
| `src/core/stremio.ts` | Tanım, katalog, kanal, yayın yanıtları ve adres çözümleme |
| `src/worker/vault.ts` | Şifreleme |
| `src/worker/profile.ts` | Durable Object: saklama, yenileme, yanıt verme |
| `src/worker/session.ts` | Parola ve oturum |
| `src/worker/index.ts` | Adresler |
| `public/` | `index.html`, `kurulum.js`, `kurulum.css`, `_headers` |
| `mock/panel.ts`, `serve.ts`, `worker.ts` | Uydurma sağlayıcı: testte, yerelde, TV provasında |
| `tools/kayit.mjs`, `tara.mjs` | Deneme hesabı kaydı, sızıntı taraması |

---

### Task 1: İskelet ve kaynak adresini anlama

**Files:**
- Create: `package.json`, `tsconfig.json`, `vitest.config.ts`, `.gitignore`, `CLAUDE.md`, `src/core/types.ts`, `src/core/errors.ts`, `src/core/source.ts`
- Modify: `README.md`
- Test: `test/core/source.test.ts`

**Interfaces — Produces:**

```ts
// types.ts
export type Format = "m3u8" | "ts";
export interface XtreamSource { kind: "xtream"; base: string; username: string; password: string; m3uUrl?: string }
export interface M3uSource { kind: "m3u"; url: string }
export type Source = XtreamSource | M3uSource;
export interface Account { status: "active" | "unknown"; expiresAt?: number; maxConnections?: number; formats: Format[] }
export interface Channel { id: string; name: string; logo?: string; url?: string }   // url yalnızca M3U'da
export interface Category { id: string; name: string; adult: boolean; channels: Channel[] }
export interface Snapshot { version: 1; source: "xtream" | "m3u"; fetchedAt: number; account: Account; categories: Category[] }
export interface Programme { title: string; start: number; end: number }             // ms
export interface CategoryRef { id: string; name: string }
export interface Selection { home: CategoryRef[]; discover: CategoryRef[] }
export type Fetch = (url: string, init?: RequestInit) => Promise<Response>;
// errors.ts
export type ErrorCode = "auth" | "expired" | "disabled" | "refused" | "unreachable" | "bad_response"
  | "too_large" | "numeric_address" | "empty" | "invalid_input";
export class SourceError extends Error { constructor(readonly code: ErrorCode) }     // message === code
export const ERROR_TEXT: Record<ErrorCode, string>;
// source.ts
export function parseSource(input: unknown): Source;          // geçersizse SourceError("invalid_input")
export function hasNumericHost(source: Source): boolean;
```

`ERROR_TEXT` (aynen): auth "Kullanıcı adı ya da şifre yanlış" · expired "Hesabın süresi dolmuş" · disabled "Hesap etkin değil" · refused "Sağlayıcı bağlantıyı reddetti" · unreachable "Sağlayıcı yanıt vermiyor" · bad_response "Sağlayıcı anlaşılmayan bir yanıt verdi" · too_large "Liste çok büyük" · numeric_address "Sağlayıcının adresi yalnızca sayılardan oluşuyor, buluttan bağlanılamıyor" · empty "Listede canlı kanal yok" · invalid_input "Adres geçerli değil".

- [x] **Step 1: İskeleti kur.** `vitest.config.ts`: `core` projesi (`test/core/**`, node). Betikler: `test` (`vitest run`), `check` (`tsc --noEmit` + test). `.gitignore`: `node_modules`, `.wrangler`, `dist`, `kayit/`, `.dev.vars`, `worker-configuration.d.ts`. `CLAUDE.md`: Global Constraints'in kısa hâli, komutlar, tasarım ve plan bağlantıları.

- [x] **Step 2: Başarısız testi yaz**

```ts
const x = { kind: "xtream", server: "panel.example:8080/", username: " kullanici ", password: "parola" };
test("eksik http ve sondaki bölü düzeltilir", () =>
  expect(parseSource(x)).toEqual({ kind: "xtream", base: "http://panel.example:8080", username: "kullanici", password: "parola" }));
test("player_api.php yapıştırılırsa temizlenir", () =>
  expect(parseSource({ ...x, server: "https://panel.example/player_api.php?username=a" })).toMatchObject({ base: "https://panel.example" }));
test("get.php bağlantısı Xtream sayılır, M3U yedek kalır", () => {
  const url = "http://panel.example:8080/get.php?username=kullanici&password=p%26a&type=m3u_plus&output=ts";
  expect(parseSource({ kind: "m3u", url })).toEqual({ kind: "xtream", base: "http://panel.example:8080", username: "kullanici", password: "p&a", m3uUrl: url });
});
test("düz M3U olduğu gibi kalır", () =>
  expect(parseSource({ kind: "m3u", url: "https://liste.example/tv.m3u8" })).toEqual({ kind: "m3u", url: "https://liste.example/tv.m3u8" }));
test.each([null, {}, { ...x, server: "ftp://a" }, { ...x, password: "" }, { kind: "m3u", url: "merhaba dünya" }])("geçersiz girdi %#", (i) =>
  expect(() => parseSource(i)).toThrow(new SourceError("invalid_input")));
test.each([["http://1.2.3.4:80", true], ["http://16909060", true], ["http://[2001:db8::1]", true], ["http://1.2.3.4.example", false]])("%s sayısal mı", (server, v) =>
  expect(hasNumericHost(parseSource({ ...x, server }))).toBe(v));
```

- [x] **Step 3: Çalıştır:** `npx vitest run --project core` → FAIL (`parseSource` yok)
- [x] **Step 4: `types.ts`, `errors.ts`, `source.ts` dosyalarını yaz.** Sayısal adres denetimi `new URL().hostname` üzerinden yapılır.
- [x] **Step 5: Çalıştır:** aynı komut → PASS; `npx tsc --noEmit` → hatasız
- [x] **Step 6: Commit** `Scaffold the addon and parse IPTV source input`

### Task 2: M3U okuyucu

**Files:** Create: `src/core/text.ts`, `src/core/m3u.ts` · Test: `test/core/m3u.test.ts`

**Interfaces**
- Consumes: `Category`, `Channel`
- Produces:

```ts
export function fold(s: string): string;        // tr küçük harf, ı→i, işaretler atılır, boşluklar teklenir
export function hash53(s: string): string;      // cyrb53, base36; eşzamanlı ve hızlı
export function categoryId(name: string): string;   // "c" + hash53(fold(name))
export function isAdultName(name: string): boolean; // xxx, adult, porn, 18+, +18, yetişkin
export function parseM3u(text: string): Category[];
```

Kategori kimliği adından türediği için sağlayıcı değişse de seçimler korunur. Aynı adlı kategoriler birleşir. Kanal kimliği `"m" + hash53(fold(kategori) + "\n" + fold(ad) + "\n" + kaçıncı tekrar)`.

- [x] **Step 1: Başarısız testi yaz**

```ts
const m = (...l: string[]) => "\uFEFF#EXTM3U\r\n" + l.join("\r\n");
const inf = (name: string, group = "Ulusal", extra = "") => `#EXTINF:-1 tvg-logo="http://logo.example/1.png" group-title="${group}"${extra},${name}`;
test("ad, logo, kategori ve adres okunur", () => {
  const [c] = parseM3u(m(inf("TRT 1, HD"), "http://panel.example/1.ts"));
  expect(c).toMatchObject({ id: categoryId("Ulusal"), name: "Ulusal", adult: false });
  expect(c.channels[0]).toMatchObject({ name: "TRT 1, HD", logo: "http://logo.example/1.png", url: "http://panel.example/1.ts" });
});
test("film ve diziler alınmaz", () =>
  expect(parseM3u(m(inf("A"), "http://p.example/movie/k/p/1.mkv", inf("B"), "http://p.example/series/k/p/2.mp4", inf("C"), "http://p.example/k/p/3")).flatMap((c) => c.channels.map((x) => x.name))).toEqual(["C"]));
test("kategorisiz kanal Diğer'e, EXTGRP kendi kategorisine gider", () =>
  expect(parseM3u(m("#EXTINF:-1,A", "http://p.example/1", "#EXTINF:-1,B", "#EXTGRP:Spor", "http://p.example/2")).map((c) => c.name)).toEqual(["Diğer", "Spor"]));
test("aynı adlı kanallar ayrı ve kalıcı kimlik alır, adres kimliğe girmez", () => {
  const ids = (host: string) => parseM3u(m(inf("A"), `http://${host}/1`, inf("A"), `http://${host}/2`))[0].channels.map((c) => c.id);
  expect(new Set(ids("a.example")).size).toBe(2);
  expect(ids("a.example")).toEqual(ids("b.example"));
});
test("fold", () => expect([fold("ŞİMŞEK  TV"), fold("MINI")]).toEqual(["simsek tv", "mini"]));
test.each([["XXX", true], ["Adult 18+", true], ["Yetişkin", true], ["Essex TV", false]])("%s yetişkin mi", (n, v) => expect(isAdultName(n)).toBe(v));
```

- [x] **Step 2: Çalıştır** → FAIL · **Step 3: Yaz.** Metin satır satır `indexOf("\n")` ile gezilir, `split` kullanılmaz. Ad, son tırnaktan sonraki ilk virgülden başlar. · **Step 4: Çalıştır** → PASS
- [x] **Step 5: Commit** `Parse live channels from M3U playlists`

### Task 3: Uydurma sağlayıcı ve Xtream istemcisi

**Files:** Create: `mock/panel.ts`, `src/core/http.ts`, `src/core/xtream.ts` · Test: `test/core/xtream.test.ts`

**Interfaces — Produces:**

```ts
// mock/panel.ts: saf işlev; Node'da, workerd'de ve Cloudflare'de aynı çalışır
export function panel(req: Request): Promise<Response>;
// http.ts
export const MAX_BYTES = 24 * 1024 * 1024;
export function getText(url: string, f: Fetch, timeoutMs?: number): Promise<string>;  // varsayılan 20 sn
// xtream.ts
export function fetchAccount(s: XtreamSource, f: Fetch, now: number): Promise<Account>;
export function fetchLive(s: XtreamSource, f: Fetch): Promise<Category[]>;             // kanal kimliği "x" + stream_id
export function fetchShortEpg(s: XtreamSource, channelId: string, f: Fetch): Promise<Programme[]>;
export function liveUrl(s: XtreamSource, channelId: string, format: Format): string;
```

`panel` davranışı kullanıcı adıyla seçilir, şifre hep `parola`: `kullanici` (olağan), `suresi-dolmus`, `kapali`, `yavas` (yanıt vermez), `bozuk` (HTML döner), `reddet` (403), `bos`, `buyuk` (Türkçe adlı 20.000 kanal, 200 kategori). Kategoriler: Ulusal Kanallar, Spor, Haber, Çocuk & Aile, Yetişkin, ayrıca ikinci bir "Spor". `player_api.php`, `get.php`, `/live/…` (302 ile herkese açık yayınlara: TRT 1 `https://tv-trt1.medya.trt.com.tr/master.m3u8`, Mux ve Apple test videoları) sunar. Test uçları: `/_sayac` (`get_live_streams` sayısı), `/_ariza?ac=1|0` (her şeye 500).

Hata eşlemesi: 401 ve `auth: 0` → `auth`; 403 → `refused`; 5xx, ağ hatası, süre aşımı → `unreachable`; diğer durumlar ve çözülemeyen JSON → `bad_response`; sınır aşımı → `too_large`; `status: "Expired"` ya da geçmiş `exp_date` → `expired`; `Banned`/`Disabled` → `disabled`.

- [x] **Step 1: Başarısız testi yaz**

```ts
const f: Fetch = (u, i) => panel(new Request(u, i));
const s = (username = "kullanici", password = "parola"): XtreamSource => ({ kind: "xtream", base: "http://panel.example:8080", username, password });
test("hesap bilgisi", async () => expect(await fetchAccount(s(), f, Date.now())).toMatchObject({ status: "active", maxConnections: 1, formats: ["m3u8", "ts"] }));
test.each([["suresi-dolmus", "expired"], ["kapali", "disabled"], ["bozuk", "bad_response"], ["reddet", "refused"]])("%s → %s", async (u, code) =>
  expect(fetchAccount(s(u), f, Date.now())).rejects.toEqual(new SourceError(code as ErrorCode)));
test("yanlış şifre", () => expect(fetchAccount(s("kullanici", "x"), f, 0)).rejects.toEqual(new SourceError("auth")));
test("yanıt vermeyen sağlayıcı", () => expect(getText("http://panel.example:8080/player_api.php?username=yavas&password=parola", f, 50)).rejects.toEqual(new SourceError("unreachable")));
test("24 MB'tan büyük yanıt", () => expect(getText("http://panel.example/l", async () => new Response("a".repeat(MAX_BYTES + 1)))).rejects.toEqual(new SourceError("too_large")));
test("aynı adlı kategoriler birleşir, sıra korunur", async () => {
  const cats = await fetchLive(s(), f);
  expect(cats.map((c) => c.name)).toEqual(["Ulusal Kanallar", "Spor", "Haber", "Çocuk & Aile", "Yetişkin"]);
  expect(cats[0].channels[0]).toMatchObject({ id: "x1", name: "TRT 1" });
  expect(cats[4].adult).toBe(true);
});
test("dizi yerine nesne gelirse de okunur", async () => {
  const g: Fetch = async (u) => Response.json(u.includes("categories") ? [{ category_id: 7, category_name: "Spor" }] : { "0": { stream_id: 9, name: "S", category_id: "7", stream_icon: null } });
  expect((await fetchLive(s(), g))[0].channels).toEqual([{ id: "x9", name: "S" }]);
});
test("program adları çözülür", async () => {
  const [p] = await fetchShortEpg(s(), "x1", f);
  expect(p.title).toBe("Ana Haber"); expect(p.start).toBeLessThanOrEqual(Date.now()); expect(p.end).toBeGreaterThan(Date.now());
});
test("yayın adresi kaçışlanır", () => expect(liveUrl(s("a/b", "p&?"), "x1", "ts")).toBe("http://panel.example:8080/live/a%2Fb/p%26%3F/1.ts"));
test("hata iletisi adres içermez", async () => { const e = await fetchAccount(s("reddet"), f, 0).catch((x) => x); expect(e.message + e.stack).not.toMatch(/parola|panel\.example/); });
```

- [x] **Step 2: Çalıştır** → FAIL · **Step 3: `panel`i yaz · Step 4: `http.ts` ve `xtream.ts` yaz** (istek başlığı `User-Agent: BizimTV/1.0`; program adları base64 + UTF-8, zaman `start_timestamp`/`stop_timestamp`) · **Step 5: Çalıştır** → PASS
- [x] **Step 6: Commit** `Add Xtream client and a fake provider for tests`

### Task 4: Anlık görüntü

**Files:** Create: `src/core/snapshot.ts` · Test: `test/core/snapshot.test.ts`

**Interfaces**
- Consumes: `fetchAccount`, `fetchLive`, `parseM3u`, `getText`
- Produces: `export function loadSnapshot(source: Source, f: Fetch, now: number): Promise<Snapshot>`

Kural: `m3uUrl` varsa ve Xtream `expired` dışında bir hatayla biterse M3U okunur; o da olmazsa ilk hata bildirilir. M3U hesabı `{ status: "unknown", formats: [] }`. Boş kategoriler atılır; hiç kanal yoksa `empty`.

- [x] **Step 1: Başarısız testi yaz**

```ts
test("Xtream", async () => expect(await loadSnapshot(s(), f, 5)).toMatchObject({ version: 1, source: "xtream", fetchedAt: 5, account: { status: "active" } }));
test("get.php, API kapalıysa M3U olarak okunur", async () => {
  const src = parseSource({ kind: "m3u", url: "http://panel.example:8080/get.php?username=kullanici&password=parola&type=m3u_plus" });
  const g: Fetch = (u, i) => (u.includes("player_api") ? Promise.resolve(new Response("", { status: 404 })) : f(u, i));
  const snap = await loadSnapshot(src, g, 5);
  expect(snap.source).toBe("m3u"); expect(snap.categories[0].channels[0].url).toContain("/live/");
});
test("süresi dolmuş hesapta M3U denenmez", async () => {
  const seen: string[] = []; const g: Fetch = (u, i) => (seen.push(u), f(u, i));
  await expect(loadSnapshot({ ...s("suresi-dolmus"), m3uUrl: "http://panel.example:8080/get.php" }, g, 5)).rejects.toEqual(new SourceError("expired"));
  expect(seen.some((u) => u.includes("get.php"))).toBe(false);
});
test("boş liste", () => expect(loadSnapshot(s("bos"), f, 5)).rejects.toEqual(new SourceError("empty")));
test("20.000 kanal", async () => expect((await loadSnapshot(s("buyuk"), f, 5)).categories.reduce((n, c) => n + c.channels.length, 0)).toBe(20000));
```

- [x] **Step 2: Çalıştır** → FAIL · **Step 3: Yaz · Step 4: Çalıştır** → PASS
- [x] **Step 5: Commit** `Build a source-independent channel snapshot`

### Task 5: Stremio yanıtları

**Files:** Create: `src/core/stremio.ts` · Test: `test/core/stremio.test.ts`

**Interfaces — Produces:**

```ts
export const MANIFEST_BUDGET = 7680, MAX_HOME = 10, PAGE = 100, ID_PREFIX = "bizimtv:";
export type InfoCode = ErrorCode | "category_gone";
export type Route = { kind: "manifest" } | { kind: "catalog"; id: string; extra: Record<string, string> } | { kind: "meta" | "stream"; id: string };
export function parseRoute(rawPath: string): Route | null;       // ham, çözülmemiş yol
export function buildManifest(sel: Selection, revision: number): object;
export function manifestBytes(sel: Selection): number;           // UTF-8, en uzun sürüm numarasıyla
export function checkSelection(sel: Selection): "home_empty" | "home_many" | "too_big" | null;
export function defaultSelection(cats: Category[]): Selection;
export function searchChannels(cats: Category[], query: string): Channel[];   // en çok 100
export function catalogBody(channels: Channel[], skip: number, category?: string): { metas: object[] };
export function metaBody(ch: Channel, category: string, epg: Programme[], now: number): { meta: object };
export function streamBody(ch: Channel, source: Source, formats: Format[]): { streams: object[] };
export function infoCard(code: InfoCode): object;                // kimlik "bizimtv:bilgi-<kod>"
```

Sabitler: tanım kimliği `tv.bizim.iptv`, ad `BizimTV`, sürüm `1.0.<revision>`, `types: ["tv"]`, `behaviorHints.configurable: true`. Katalog sırası: ana sayfa satırları (`id` = kategori kimliği, yalnızca `skip`), `tum` "Tüm kanallar" (`genre` zorunlu, `skip`), `ara` "Kanallar" (`search` zorunlu). Bilgi kartının adı `ERROR_TEXT`ten, `category_gone` için "Bu kategori listede artık yok" olur; açıklaması "Kurulum sayfasından denetleyin." ve yayın listesi boştur.

- [x] **Step 1: Başarısız testi yaz**

```ts
const ref = (name: string) => ({ id: categoryId(name), name });
const sel = { home: [ref("Spor")], discover: [ref("Spor"), ref("Çocuk & Aile")] };
test("tanım", () => {
  const m: any = buildManifest(sel, 3);
  expect(m.version).toBe("1.0.3");
  expect(m.catalogs.map((c: any) => c.id)).toEqual([categoryId("Spor"), "tum", "ara"]);
  expect(m.catalogs[1].extra[0]).toEqual({ name: "genre", isRequired: true, options: ["Spor", "Çocuk & Aile"] });
  expect(linter.lintManifest(m)).toMatchObject({ valid: true, errors: [] });
});
test.each(["Çocuk & Aile", "TR/Spor", "%50 = HD"])("özel karakterli kategori: %s", (name) =>
  expect(parseRoute(`/catalog/tv/tum/genre=${encodeURIComponent(name)}&skip=100.json`)).toEqual({ kind: "catalog", id: "tum", extra: { genre: name, skip: "100" } }));
test.each(["/", "/catalog/movie/x.json", "/catalog/tv/%E0%A4%A.json", "/stream/tv/../x.json"])("geçersiz yol %s", (p) => expect(parseRoute(p)).toBeNull());
test("varsayılan seçim bütçeye sığar, yetişkin kapalı gelir", () => {
  const cats = Array.from({ length: 900 }, (_, i) => ({ id: "c" + i, name: "Uzun Kategori Adı " + i, adult: i === 0, channels: [] }));
  const d = defaultSelection(cats);
  expect(d.home).toEqual([]); expect(d.discover[0].name).toBe("Uzun Kategori Adı 1");
  expect(manifestBytes(d)).toBeLessThanOrEqual(MANIFEST_BUDGET); expect(d.discover.length).toBeGreaterThan(100);
});
test("seçim denetimi", () => expect([checkSelection({ home: [], discover: [] }), checkSelection({ home: Array(11).fill(ref("a")), discover: [] }), checkSelection(sel)]).toEqual(["home_empty", "home_many", null]));
test("Türkçe harfsiz arama", () => expect(searchChannels([{ ...ref("Spor"), adult: false, channels: [{ id: "x1", name: "ŞİMŞEK TV" }] }], "simsek")).toHaveLength(1));
test("sayfalama ve bozuk logo", () => {
  const ch = Array.from({ length: 150 }, (_, i) => ({ id: "x" + i, name: "K" + i, logo: i ? "http://logo.example/a.png" : "javascript:1" }));
  expect(catalogBody(ch, 0).metas).toHaveLength(100); expect(catalogBody(ch, 100).metas).toHaveLength(50); expect(catalogBody(ch, 200).metas).toEqual([]);
  expect(catalogBody(ch, 0).metas[0]).toEqual({ id: "bizimtv:x0", type: "tv", name: "K0", posterShape: "square" });
});
test("şimdi ve sonra, Türkiye saatiyle", () => {
  const t = Date.parse("2026-12-26T17:00:00Z"), h = 3600e3;
  const { meta }: any = metaBody({ id: "x1", name: "TRT 1" }, "Ulusal", [{ title: "Ana Haber", start: t, end: t + h }, { title: "Dizi", start: t + h, end: t + 2 * h }], t + 1);
  expect(meta.description).toBe("Ulusal\n\nŞimdi  20:00–21:00  Ana Haber\nSonra  21:00–22:00  Dizi");
});
test("yayınlar: HLS önce", () => expect(streamBody({ id: "x1", name: "A" }, s(), ["ts", "m3u8"]).streams.map((x: any) => [x.description, x.url.split("/").pop()])).toEqual([["HLS", "1.m3u8"], ["TS (HLS açılmazsa)", "1.ts"]]));
test("M3U adresi aynen verilir", () => expect(streamBody({ id: "m1", name: "A", url: "http://p.example/k" }, { kind: "m3u", url: "" }, []).streams).toMatchObject([{ url: "http://p.example/k", behaviorHints: { notWebReady: true } }]));
```

- [x] **Step 2: Çalıştır** → FAIL · **Step 3: Yaz.** Ek alanlar önce `&` ve `=` ile bölünür, sonra çözülür. Sağlayıcı biçim bildirmezse iki biçim de sunulur. · **Step 4: Çalıştır** → PASS
- [x] **Step 5: Commit** `Produce Stremio manifest, catalog, meta and stream responses`

### Task 6: Şifreli saklama ve yenileme

**Files:** Create: `wrangler.jsonc`, `src/worker/vault.ts`, `src/worker/profile.ts`, `src/worker/index.ts` (yalnızca `Profile` dışa aktarımı) · Modify: `vitest.config.ts`, `package.json` · Test: `test/worker/profile.test.ts`

`wrangler.jsonc`: `name: "bizimtv"`, `main: "src/worker/index.ts"`, `compatibility_date: "2026-12-01"`, `compatibility_flags: ["global_fetch_strictly_public"]` (provada aynı hesaptaki başka bir Worker'a istek gidebilsin), `observability.enabled: false`, `preview_urls: false`, `durable_objects.bindings: [{ name: "PROFILE", class_name: "Profile" }]`, `exports: { Profile: { type: "durable-object", storage: "sqlite" } }`. Vitest'e `worker` projesi eklenir (`test/worker/**`, `cloudflareTest`): `miniflare.outboundService` isteği `panel`e verir, `miniflare.bindings` uydurma `SETUP_PASSWORD: "deneme-parola"` ve 32 baytlık base64 `CONFIG_KEY` taşır. `check` başına `wrangler types` eklenir.

**Interfaces — Produces:**

```ts
// vault.ts
export interface Sealed { iv: ArrayBuffer; data: ArrayBuffer }
export function importKey(base64: string): Promise<CryptoKey>;            // 32 bayt, AES-GCM
export function seal(key: CryptoKey, value: unknown): Promise<Sealed>;
export function unseal<T>(key: CryptoKey, sealed: Sealed): Promise<T>;
// profile.ts: hatalar istisna değil sonuç olarak döner
export interface CategoryInfo { id: string; name: string; count: number; adult: boolean }
export interface TestOk { account: Account; categories: CategoryInfo[]; defaults: Selection }
export interface Status { source?: { kind: "xtream" | "m3u"; host: string; user?: string }; account?: Account; lastError?: ErrorCode;
  fetchedAt?: number; categories: CategoryInfo[]; selection?: Selection; revision: number; token?: string }
export interface Reply { status: 200 | 404; body: string; cache: string }
export class Profile extends DurableObject<Env> {
  now: () => number;
  test(source: unknown): Promise<TestOk | { error: ErrorCode }>;
  save(input: { source?: unknown; selection: Selection }): Promise<{ token: string } | { error: ErrorCode | "home_empty" | "home_many" | "too_big" }>;
  status(): Promise<Status>;                                              // user maskeli: "ku***"
  refreshNow(): Promise<{ ok: true } | { error: ErrorCode }>;
  rotate(): Promise<{ token: string }>;
  wipe(): Promise<void>;
  addon(token: string, rawPath: string): Promise<Reply>;
  attempt(ok: boolean): Promise<{ allowed: boolean; retryAfterSec: number }>;   // Görev 7
}
```

**Saklama kuralı.** Tablolar `chunk(gen, cat, iv, data)`, `kv(key, iv, data)` ve şifresiz sayaçlar için `state(key, value)`. `save` yeni kaynağı önce okur; okunamazsa hatayı döner ve kayıtlı hiçbir şeyi değiştirmez. Bu yüzden kurulu bir profilin her zaman bir listesi vardır. Her yenileme yeni bir `gen` yazar; hepsi yazıldıktan sonra tek işlemde geçerli `gen` değişir ve eskiler silinir. Kaynak, seçim, hesap ve kategori dizini de `seal` ile saklanır. Adres anahtarı 32 rastgele bayt (base64url) ve zaman sabit karşılaştırmayla denetlenir.

**Yenileme kuralı.** Aynı anda tek yenileme (`this.refreshing` sözü paylaşılır). 6 saatten eski liste hemen verilir, yenisi `ctx.waitUntil` ile alınır. Başarısız denemeden sonra 60 saniye yeni istek gitmez; `refreshNow` bunu atlar. `auth`, `expired`, `disabled` hatasında eski liste, başında bilgi kartıyla verilir. Program bilgisi bellekte şu anki program bitene, bulunamazsa 10 dakika kalır; alınamazsa kanal programsız gösterilir.

**Önbellek başlıkları.** Tanım `no-store` (incelemede düzeltildi: önbellekteki tanım, değişen satırların beş dakika kurulamamasına yol açıyordu); kanal listesi `max-age=300`; kanal sayfası `max-age=60`; yayın ve bilgi kartı içeren yanıt `no-store`.

- [x] **Step 1: Başarısız testi yaz.** Yardımcılar: `fresh()` her testte yeni adlı bir `Profile`; `saved(user)` geçerli seçimle `save` çağırıp `get(path)` döndürür; `advance(ms)` `runInDurableObject` ile `now`u ilerletir; `panelCount()` `/_sayac`ı, `panelFail(b)` `/_ariza`yı çağırır; `setSource(p, user)` kaynağı `runInDurableObject` içinde doğrudan değiştirir (hesabın sonradan bozulmasını canlandırır).

```ts
test("ana sayfa satırı", async () => expect((await (await saved()).get(`/catalog/tv/${categoryId("Spor")}.json`)).body).toContain('"bizimtv:x'));
test("yanlış anahtar 404", async () => expect((await (await saved()).stub.addon("x".repeat(43), "/manifest.json")).status).toBe(404));
test("kurulmamışken 404", async () => expect((await fresh().addon("", "/manifest.json")).status).toBe(404));
test("on satır aynı anda istenince tek yenileme", async () => {
  const p = await saved(); await advance(p, 7 * 3600e3); const before = await panelCount();
  const r = await Promise.all(Array.from({ length: 10 }, () => p.get(`/catalog/tv/${categoryId("Spor")}.json`)));
  expect(new Set(r.map((x) => x.body)).size).toBe(1);
  await vi.waitFor(async () => expect(await panelCount()).toBe(before + 1));
});
test("yenileme sürerken okuma bozulmaz", async () => {
  const p = await saved("buyuk"); const done = p.stub.refreshNow();
  const r = await Promise.all(Array.from({ length: 5 }, () => p.get("/catalog/tv/ara/search=kanal.json")));
  await done; for (const x of r) expect(JSON.parse(x.body).metas).toHaveLength(100);
});
test("sağlayıcı düşünce son iyi liste", async () => {
  const p = await saved(); await panelFail(true); await advance(p, 7 * 3600e3);
  await p.stub.refreshNow(); expect((await p.get(`/catalog/tv/${categoryId("Spor")}.json`)).body).toContain('"bizimtv:x'); await panelFail(false);
});
test("eski liste varken süre dolarsa neden en başta", async () => {
  const p = await saved(); await setSource(p, "suresi-dolmus"); await p.stub.refreshNow();
  const r = await p.get(`/catalog/tv/${categoryId("Spor")}.json`);
  const { metas } = JSON.parse(r.body); expect(metas[0].name).toBe("Hesabın süresi dolmuş"); expect(metas.length).toBeGreaterThan(1); expect(r.cache).toBe("no-store");
});
test("kategori kaybolursa kart", async () => expect((await (await saved()).get("/catalog/tv/cyok.json")).body).toContain("Bu kategori listede artık yok"));
test("seçim değişince sürüm artar, adres değişmez", async () => {
  const p = await saved(); const again: any = await p.stub.save({ selection: p.selection });
  expect(again.token).toBe(p.token); expect((await p.stub.status()).revision).toBe(2);
});
test("okunamayan yeni kaynak kaydedilmez", async () => {
  const p = await saved(); expect(await p.stub.save({ source: { kind: "xtream", server: "panel.example:8080", username: "reddet", password: "parola" }, selection: p.selection })).toEqual({ error: "refused" });
  expect((await p.get(`/catalog/tv/${categoryId("Spor")}.json`)).body).toContain('"bizimtv:x');
});
test("sınama kayıtlı kaynağı bozmaz", async () => {
  const p = await saved(); expect(await p.stub.test({ kind: "xtream", server: "panel.example:8080", username: "reddet", password: "parola" })).toEqual({ error: "refused" });
  expect((await p.stub.status()).lastError).toBeUndefined();
});
test("sayısal adrese istek gitmez", async () => expect(await fresh().test({ kind: "xtream", server: "http://1.2.3.4", username: "a", password: "b" })).toEqual({ error: "numeric_address" }));
test("adres değişince eskisi ölür", async () => { const p = await saved(); const { token } = await p.stub.rotate(); expect((await p.get("/manifest.json")).status).toBe(404); expect((await p.stub.addon(token, "/manifest.json")).status).toBe(200); });
test("diskte ve durumda açık bilgi yok", async () => {
  const p = await saved(); expect(JSON.stringify(await p.stub.status())).not.toContain("parola");
  await runInDurableObject(p.stub, (_, st) => { for (const t of ["chunk", "kv"]) for (const row of st.storage.sql.exec(`SELECT * FROM ${t}`)) expect(Object.values(row).map((v) => (v instanceof ArrayBuffer ? new TextDecoder().decode(v) : String(v))).join()).not.toMatch(/parola|kullanici|panel\.example/); });
});
test("sil", async () => { const p = await saved(); await p.stub.wipe(); expect(await p.stub.status()).toEqual({ categories: [], revision: 0 }); });
```

- [x] **Step 2: Çalıştır:** `npx vitest run --project worker` → FAIL · **Step 3: `vault.ts` · Step 4: `profile.ts` yaz · Step 5: Çalıştır** → PASS
- [x] **Step 6: Commit** `Store the profile encrypted and refresh the list safely`

### Task 7: Adresler, parola ve oturum

**Files:** Create: `src/worker/session.ts` · Modify: `src/worker/index.ts`, `src/worker/profile.ts` (`attempt`) · Test: `test/worker/routes.test.ts`

**Interfaces — Produces:**

```ts
export const SESSION_MS = 12 * 3600e3;
export function passwordOk(env: Env, given: string): Promise<boolean>;                    // SHA-256 + timingSafeEqual
export function issueSession(env: Env, now: number): Promise<string>;                     // Set-Cookie değeri
export function checkSession(env: Env, cookie: string | null, now: number): Promise<boolean>;
```

| Adres | Davranış |
|---|---|
| `/{anahtar}/…` | `Profile.addon`; her yanıtta `access-control-allow-origin: *`. `/{anahtar}/configure` → 302 `/` |
| `POST /api/giris` `{parola}` | 200 + çerez · 401 · 429 + `retry-after` · 503 `{hata:"ayarsiz"}` (`SETUP_PASSWORD` yok ya da 8 karakterden kısa, `CONFIG_KEY` geçersiz) |
| `GET /api/durum` | `Status` |
| `POST /api/sina` `{source}` · `/api/boyut` `{selection}` · `/api/kaydet` `{source?, selection}` | `test` · `{bytes, max}` · `save` |
| `POST /api/yenile` · `/api/adres` · `/api/sil` | `refreshNow` · `rotate` · `wipe` |

Giriş dışındaki `/api/*` oturum ister (401). Bütün `POST` istekleri `content-type: application/json` ve kendi `Origin`imizi ister (403), gövde en çok 64 KB'tır. Çerez `oturum=<bitiş>.<HMAC>`; `HttpOnly; Secure; SameSite=Strict; Path=/`. HMAC anahtarı `CONFIG_KEY` ile `SETUP_PASSWORD`dan türetilir, parola değişince oturumlar düşer. İş hataları 200 ile `{hata: kod, metin}` döner.

- [x] **Step 1: Başarısız testi yaz**

| Test | Beklenen |
|---|---|
| eklenti yanıtı | 200'de ve 404'te `access-control-allow-origin` = `*` |
| oturumsuz `/api/durum` | 401 |
| doğru parola | 200, çerezde `HttpOnly; Secure; SameSite=Strict`; o çerezle `/api/durum` 200 |
| başka `Origin` ya da `text/plain` gövde | 403 |
| 5 yanlış denemeden sonra | doğru parola bile 429, `retry-after` ≤ 900; aynı anda eklenti adresi 200 |
| kilitten 15 dakika 1 saniye sonra (`Profile.now` ilerletilir) | doğru parola 200 |
| 12 saat 1 saniyelik ya da son karakteri değişmiş çerez | 401 |
| `SETUP_PASSWORD` yok / 7 karakter / `CONFIG_KEY` bozuk (değiştirilmiş `env` ile doğrudan `fetch` işleyicisi) | 503, `{hata:"ayarsiz"}` |
| kaydet → tanım → Spor satırı → ilk kanal → yayın | son yanıtta `/live/kullanici/parola/` |
| bütün `/api/*` yanıtları | `parola` değerini içermez |

- [x] **Step 2: Çalıştır** → FAIL · **Step 3: Yaz · Step 4: Çalıştır** → PASS
- [x] **Step 5: Commit** `Serve the addon and a password-protected setup API`

### Task 8: Kurulum sayfası

**Files:** Create: `public/index.html`, `public/kurulum.js`, `public/kurulum.css`, `public/_headers`, `mock/serve.ts` · Test: `test/e2e/kurulum.cjs` (`npm run e2e`; önceden kurulu Playwright)

**Interfaces — Consumes:** Görev 7'deki `/api/*`. Çerçeve kullanılmaz.

Düzen tasarımdaki taslaktır: giriş → kaynak → kategoriler → kaydet. `[Bağlantıyı sına]` hesabı ve kategorileri getirir. Kategori listesinde arama kutusu vardır, 500 satırda takılmaz. "Kalan yer" `/api/boyut`tan gelir (300 ms bekletmeli). Sınır aşılınca ya da ana sayfa seçimi 0 veya 10'dan fazlaysa Kaydet kapanır ve nedeni yazar. Kayıttan sonra: `stremio://<host>/<anahtar>/manifest.json` düğmesi, kopyalanabilir https adresi ve "TV'de Addons → Sync addons. Satırlar değişmezse eklentiyi kaldırıp yeniden kurun." Bağlantıyı değiştirme ve silme onay ister. `_headers`: `Content-Security-Policy: default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`, `Referrer-Policy: no-referrer`, `X-Robots-Tag: noindex`, `Cache-Control: no-store`.

- [x] **Step 1: Başarısız uçtan uca testi yaz.** `wrangler dev` ve `node mock/serve.ts` başlatılır; telefon boyutunda (390×844): yanlış parola iletisi → doğru giriş → yanlış şifreyle sınama "Kullanıcı adı ya da şifre yanlış" → doğru sınama "Hesap etkin" → "Yetişkin" kapalı gelir → Spor ana sayfaya alınır → kaydet → gösterilen adresteki tanımda Spor satırı var → sayfa yenilenince şifre alanı boş, seçim duruyor. Ayrıca sayfa hatası ve CSP ihlali yok; kategori adı `<img onerror>` olsa da metin olarak görünür.
- [x] **Step 2: Çalıştır** → FAIL · **Step 3: Sayfayı yaz** (`textContent` kullanılır, `innerHTML` kullanılmaz) · **Step 4: Çalıştır** → PASS; masaüstü ve telefon ekran görüntülerine bakılır
- [x] **Step 5: Commit** `Add the Turkish setup page`

### Task 9: Kayıt aracı, sızıntı taraması, deneme günü kılavuzu

**Files:** Create: `tools/kayit.mjs`, `tools/tara.mjs`, `docs/deneme-hesabi.md` · Modify: `package.json` (`check`), `README.md` · Test: `test/core/tools.test.ts`

**Interfaces — Produces:** `redact(text: string, secrets: { host: string; username: string; password: string }): string` ve `scan(text: string): string[]`, ikisi de dosyalarından dışa aktarılır.

`kayit.mjs` tek dosyadır, bağımlılığı yoktur, Windows'ta Node 20+ ile `node kayit.mjs` diye çalışır. Sunucu, kullanıcı ve şifreyi sorar (şifre ekranda görünmez, diske yazılmaz). Hesap, canlı, film, dizi, kısa program, `get.php` ve `xmltv.php` yanıtlarını alır; listeleri 200 öğede keser. `kayit/ozet.json` yalnızca durum kodu, süre, boyut, sayı ve alan adlarını içerir; sohbete yapıştırılabilecek tek dosya budur.

- [x] **Step 1: Başarısız testi yaz**

```ts
const sec = { host: "gizli.sunucu.net", username: "ali veli", password: "p&1" };
test("bilgiler her yazımda ayıklanır", () => {
  const out = redact('http://gizli.sunucu.net:80/live/ali%20veli/p%261/1.ts {"password":"p&1","username":"ali veli"} http://logo.gizli2.net/a.png', sec);
  expect(out).not.toMatch(/gizli|ali|p&1|p%261/);
});
test("tarama gerçek bilgiyi yakalar, uydurmayı geçer", () => {
  expect(scan("http://a.net:80/live/veli/123/1.ts")).toHaveLength(1);
  expect(scan("http://a.net/get.php?username=veli&password=1")).toHaveLength(1);
  expect(scan("https://x.y.workers.dev/")).toHaveLength(1);
  expect(scan("http://panel.example:8080/live/kullanici/parola/1.ts")).toEqual([]);
});
```

- [x] **Step 2: Çalıştır** → FAIL · **Step 3: Yaz.** Bütün adreslerin sunucu adı `sunucu-N.example` olur. `tara.mjs` çalışma ağacını, `--gecmis` ile bütün commit'leri tarar; bulursa 1 ile çıkar. · **Step 4: Çalıştır** → PASS; `npm run check` ve `node tools/tara.mjs --gecmis` → temiz
- [x] **Step 5: `docs/deneme-hesabi.md`:** tasarımdaki dakika tablosu, her satır için yapılacak ve "tamam" ölçütü olan işaret listesi, C'ye geçiş karar kuralı.
- [x] **Step 6: Commit** `Add trial recorder, leak scan and trial-day checklist`

### Task 10: Yayına alma ve TV provası (kullanıcıyla)

**Files:** Create: `mock/worker.ts`, `wrangler.prova.jsonc`

- [x] **Step 1:** Bütün dal için kod incelemesi yapılır, bulgular giderilir, `npm run check` ve `npm run e2e` geçer.
- [ ] **Step 2: Kullanıcıya sorulur:** pull request açılsın ve `main`e alınsın mı?
- [ ] **Step 3: Kullanıcı** Cloudflare panelinde Workers & Pages → Create application → GitHub ile depoyu bağlar. Yapım komutu `npm run check`, yayın komutu `npx wrangler deploy`, üretim dalı `main`, diğer dalların yapımı kapalı.
- [ ] **Step 4:** `CONFIG_KEY`, Cloudflare API çağrısı içinde rastgele üretilip gizli değer olarak yazılır; çıktıya konmaz. **Kullanıcı** `SETUP_PASSWORD`ü (en az 8 karakter) panelden girer.
- [ ] **Step 5:** `bizimtv-prova` (uydurma sağlayıcı) yayınlanır. Doğrulama: kurulum sayfası açılır, başlıklar doğru, `/api/durum` 401, liste hazırken ana sayfa satırı 2 saniyenin altında (5 ölçüm).
- [ ] **Step 6: Kullanıcı TV'de dener:** satırlar, Keşfet'te "Çocuk & Aile", "trt" araması, kanal sayfasında program, HLS ve TS, logolar, satır seçimini değiştirip eşitleme, `suresi-dolmus` hesabıyla bilgi kartı, bir torrent. Sonuçlar tasarıma işlenir.
- [ ] **Step 7:** Yayın rehberinin Samsung uygulamasında görünüp görünmediğine, geçici deneme eklentisine eklenen uydurma bir rehberle bakılır.

### Task 11: Deneme hesabı ve kapanış (kullanıcıyla)

- [ ] **Step 1:** Prova sorunsuzsa kullanıcı 2 saatlik hesabı ister ve bilgileri kurulum sayfasına kendisi girer. `docs/deneme-hesabi.md` sırayla uygulanır.
- [ ] **Step 2:** A mı C mi kararı tasarımdaki ölçütlerle verilir ve yazılır. C gerekirse ayrı bir plan hazırlanır.
- [ ] **Step 3:** Bulunan her hata önce uydurma veriyle bir teste dönüştürülür, sonra düzeltilir.
- [ ] **Step 4: Temizlik:** `stremio-deneme` ve `bizimtv-prova` silinir, TV'den deneme eklentisi kaldırılır, deneme için açılan ağ izinleri geri alınır, `node tools/tara.mjs --gecmis` temiz çıkar.

---

## Uygulama kararları

Görev 1–9 uygulanırken plandan ayrılan ya da planın açık bıraktığı yerler. "Yanlışsa" sütunu, karar hatalıysa ne olacağını söyler.

| Karar | Neden | Yanlışsa |
|---|---|---|
| Yalnızca http(s) kanallar alınır | TV başka adres açmıyor | `udp`/`rtmp` kanallar listede görünmez |
| Liste için 60, hesap için 20, program için 4 saniye beklenir | Yavaş panel engellenmiş gibi görünmemeli, kanal sayfası hızlı açılmalı | Yavaş sağlayıcıda program bilgisi çıkmaz |
| Keşfet varsayılanı ana sayfa için yer bırakır | Yoksa ilk satır işaretlenince sınır aşılırdı | Çok büyük listede birkaç kategori baştan kapalı gelir |
| Keşfet'te kategori seçilmezse "Tüm kanallar" sunulmaz | Seçeneksiz katalog Stremio'da açılamaz | Etkisi yok |
| Arama sözcükleri sırasız eşler | TV klavyesinde daha rahat | Birkaç fazla sonuç |
| Yeni liste şifrelenip tek işlemde yazılır, sürüm numarası tutulmaz | Aynı güvence, daha az durum | Çok kısa bir anda tek satır boş dönebilir |
| Büyük kategoriler 2.000 kanallık parçalara bölünür | Bir kayıt en çok 8 MB | Etkisi yok |
| Kayıtta listede olmayan kategori adı atılır | Bozuk girdi tanımı şişirmesin | Kayıt anında kaybolan kategorinin işareti düşer |
| Bir sorun bir günden uzun sürerse kart çıkar | M3U'da sürenin dolduğu başka türlü anlaşılmaz | Kısa kesintide neden görünmez |
| Tanım önbelleğe alınmaz | Satır değişikliği hemen kurulabilsin | Biraz fazla istek |
| Kilit, "Her şeyi sil"den sonra da sürer | Silme deneme hakkını tazelememeli | Etkisi yok |
| Kayıt aracı bilmediği adreslerdeki kullanıcı/şifreyi ve IP'leri de ayıklar | Listelerde başka hesaplar da geçebilir | Örneklerde zararsız bir yol da değişmiş olabilir |
| Commit sonundaki araç satırı model adı taşır | Oturumun zorunlu imza satırı; kod ve belgelerde model adı yok | Etkisi yok |

**İncelemede konuşulup olduğu gibi bırakılanlar**

- Kurulum adresini bilen biri yanlış parola deneyerek girişi kilitli tutabilir. TV ve açık oturumlar etkilenmez.
- Sağlayıcının sonradan eklediği kategoriler, kurulum sayfasına girilene kadar görünmez.
- Film içeren ve 24 MB'ı aşan M3U dosyaları okunmaz; Xtream önerilir, gerekirse C.
- M3U'daki `#EXTVLCOPT` ve `|User-Agent=` ekleri işlenmez; böyle kanallar açılmayabilir.
- "##### SPOR #####" gibi ayraç satırları kanal gibi görünür.
- http logoların TV'de görünmesi ve "Sync addons"un tek başına yetmesi TV provasında anlaşılacak.
- Silinen veriler Cloudflare'in kurtarma geçmişinde bir süre şifreli kalabilir. Eklenti anahtarı şifresiz saklanır.
- Kurulum sayfasında çıkış düğmesi yok; oturum 12 saatte biter.

**Ertelenen küçük kusurlar**

- Bir kategoride tek kanal bile `is_adult` işaretliyse kategori Keşfet'te baştan kapalı gelir; elle açılabilir.
- M3U süzgeci `.webm` filmi kaçırır, adresinde `/movie/` geçen canlı bir yayını ise atar.
- Hata kartı görünürken uzun satırlarda her sayfa geçişinde bir kanal atlanır.
