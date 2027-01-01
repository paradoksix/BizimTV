# ViTV sunucusu ve /iptv sayfası Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Durum:** onaylandı. 1–6. görevler ve belgeler çalışma dalında bitti (2026-12-31); 1. yayın çıktı (2027-01-01, PR 21). 2. yayın için ayrıca izin istenecek.

**Goal:** Kullanıcı telefondaki `/iptv` sayfasından IPTV hesabını TV'ye kodla gönderebilsin, ViTV yedeğini aynı sunucuda tutabilsin; yayındaki Stremio eklentisi hiç değişmesin.

**Architecture:** Var olan Worker'a ikinci bir Durable Object (`Tv`) eklenir: bekleyen kodlar, bağlı TV'ler ve yedek. TV `/tv/*` yollarına kendi anahtarıyla, sayfa `/api/tv/*` yollarına bugünkü kurulum oturumuyla gelir. `Profile`'dan yalnızca okunur.

**Tech Stack:** Var olan yapı (TypeScript 7, Cloudflare Workers, SQLite'lı Durable Object, Vitest 5, düz HTML/CSS/JS). Yeni bağımlılık yok.

**Spec:** `docs/superpowers/specs/2026-12-27-vitv-design.md` ("Eşleştirme", "Yedek", "Sınama")

## Global Constraints

- Depo herkese açık: sunucu adresi, sağlayıcı adı, gerçek hesap yazılmaz. Uydurma değerler yalnızca `panel.example`, `kullanici`, `parola`.
- Hata iletileri ve kayıtlar yalnızca hata kodu içerir.
- Kullanıcının gördüğü metinler Türkçedir. Çalışma anında dış bağımlılık yok. `src/core` Cloudflare'i içe aktarmaz.
- Kod: 8 karakter, `ABCDEFGHJKMNPQRSTUVWXYZ23456789` (0/O, 1/I/L yok), 10 dakika geçerli, aynı anda en çok 5 bekleyen.
- Yanlış kod sınırı 10 dakikada 10; giriş kilidinden ayrı.
- Cihaz anahtarı 256 bit, base64url (43 karakter). Sunucu yalnızca SHA-256 özetini saklar.
- Geçici hesap ve yedek `CONFIG_KEY` ile şifreli durur. En çok 10 TV; yedek parçası en çok 1 MB (1.048.576 bayt).
- `public/` için `PRODUCT.md` ve `DESIGN.md` geçerlidir: satır içi biçem ve betik yok, alan ve düğme en az 48 piksel.
- `main`'e her alıştan önce kullanıcıya sorulur. TV'ye bu planda hiç dokunulmaz.
- Önce başarısız test, sonra kod. Her görevin sonunda `npm run check` geçer.

## Kararlar

Tasarımın açık bıraktığı ya da burada netleşen yerler:

1. **İki ayrı yayın.** Cloudflare, yeni bir Durable Object sınıfı yayına çıkınca ondan önceki sürüme geri dönmeye izin vermiyor ve bunu tek başına yayımlamayı öneriyor ([belge](https://developers.cloudflare.com/workers/versions-and-deployments/gradual-deployments/with-durable-objects/)). Önce yalnızca `Tv` sınıfı çıkar (kimse çağırmaz), sonra yollar ve sayfa. İkincisi sorun çıkarırsa eklenti birinciye döner. Sonradan geri alınırken `wrangler.jsonc` içindeki `Tv` satırları kalır.
2. **Yedek sürüm numarası hiç yinelenmez.** Bütün parçalar tek sayaçtan numara alır, "Yedeği sil" sayacı sıfırlamaz. Sıfırlansaydı eski numarayı bilen bir TV, ötekinin yeni yazdığını birleştirmeden ezebilirdi.
3. **"Yedeği sil" bağlı TV'leri ayırmaz.** Bağlı TV sonraki değişiklikte yeniden yedekler; sayfa bunu yazar. Kalıcı silmek için önce TV kaldırılır.
4. **Kod biçimi bozuksa deneme sayılmaz.** Küçük harf, boşluk ve tire düzeltilir; eksik ya da olmayan karakterli yazım hakkı yemez.
5. **`/iptv` sayfasında televizyon ve dantel yok:** televizyon seçilen satırları gösterir, burada satır yok. Petrol duvarda onun yerine kod alanı durur.
6. **Eklenti sayfasındaki ViTV bağlantısı ve "Her şeyi sil" notu ikinci plana kalır.** Uygulama henüz yokken eklentiyi kuranı boş yere yönlendirirdi. `/iptv` eklenti sayfasını şimdiden anar.
7. **Bu planda olmayanlar:** `src/core`'un Chromium 120 uyarlaması, sızıntı taramasının yeni kalıpları, QR üreteci. Üçü de TV uygulamasının planındadır.

## Sunucu yolları

TV uygulamasının planı bu tabloya dayanır. `/tv/yokla` dışında hepsi `Authorization: Bearer <anahtar>` ister; yoksa ya da biçimi bozuksa 401 `{hata:"anahtar"}`. Hepsi CORS'a açıktır.

| İstek | Yanıt |
|---|---|
| `GET /tv/yokla` | 204; gizli değerler eksikken de çalışır |
| `POST /tv/esles` `{model}` | `{kod, kalanSn}`; ad en çok 24 harf, rakam, boşluk ya da tiredir, gerisi atılır; 5 kod bekliyorsa 429 `{hata:"dolu"}` |
| `GET /tv/esles` | `{durum:"bekliyor",kalanSn}`, `{durum:"onay",kaynak,kalanSn}` ya da `{durum:"yok"}`. `kaynak`, `src/core`'daki `Source`'tur; yalnızca yedek bağlanıyorsa `null` |
| `DELETE /tv/esles` ("aldım") | `{bagli}`. Onaylıysa TV'yi bağlar ve geçici kopyayı siler; onaysızsa yalnızca kodu bırakır. Yinelenebilir |
| `GET /tv/yedek/<parça>` | `{surum, veri, zaman?}`; parça yoksa `{surum:0, veri:null}` |
| `PUT /tv/yedek/<parça>` `{surum, veri}` | `{surum}`; eskiyse 409 `{hata:"eski",surum}`; 413 `cok_buyuk`; 20'den çok parçada 409 `cok_parca`. `veri:null` parçayı siler, `{surum:0}` döner |
| `POST /tv/ayril` | `{ok:true}` |

`<parça>`: `ortak` ya da `profil-<1–16 küçük harf, rakam>`; başkası 404. Bağlı olmayan TV yedekte 401 `{hata:"tanimsiz"}` alır ("Bu TV sunucudan kaldırıldı").

Sayfa (`/api/tv/*`, oturum ve aynı köken şart; iş hataları bugünkü gibi 200 `{hata, metin}`):

| İstek | Yanıt |
|---|---|
| `GET durum` | `{tvler:[{id,ad,baglandi,gorulme,yedek?}], bekleyen:[id], verilen:[{id,zaman}], yedek?, hesaplar: SourceInfo[]}`. `verilen`: hesabı son bir günde okuyan TV'ler |
| `POST kod` `{kod}` | `{ad}` |
| `POST gonder` `{kod, kaynak}` ya da `{kod, yalnizYedek:true}` | `{id, zaman}`. `kaynak`: `{saved:id}` ya da kurulum formunun alanları |
| `POST kaldir` `{id}` | `{ok:true}` |
| `POST yedek-sil` | `{ok:true}` |

Kod hataları: `kod_bicim` "Kod 8 karakterdir, TV'deki gibi yazın", `kod_yanlis` "Bu kod geçerli değil ya da süresi doldu. TV'deki koda bakın", `kod_kilitli` "Çok fazla yanlış kod yazıldı, 10 dakika sonra yeniden deneyin".

## Dosyalar

| Dosya | İş |
|---|---|
| `src/worker/tv.ts` (yeni) | `Tv` Durable Object, `tvOf(env)` |
| `src/worker/tv-routes.ts` (yeni) | `/tv/*` ve `/api/tv/*` |
| `src/worker/http.ts` (yeni) | `index.ts`'ten taşınan `CORS`, `json`, `refused`, `readFields` |
| `src/worker/index.ts`, `session.ts`, `profile.ts`, `wrangler.jsonc` | Yönlendirme, `keyDigest`, `accounts` ve `sourceOf`, `TV` bağı |
| `public/iptv.html`, `public/iptv.js`, `public/ortak.js` (yeni) | Sayfa; iki sayfanın ortak yardımcıları |
| `public/kurulum.js`, `public/kurulum.css` | Yardımcılar `ortak.js`'ten gelir; yeni sayfanın birkaç kuralı |
| `test/worker/tv.test.ts`, `test/worker/tv-routes.test.ts`, `test/e2e/iptv.cjs`, `test/e2e/sunucu.cjs` (yeni) | Testler |

## Review Focus

1. **Yanıt yolda kaybolur:** TV hesabı ya da "aldım" yanıtını alamaz → ikisini de yineler, aynı sonucu alır (Görev 1).
2. **QR, sayfa zaten açıkken ya da oturum kapalıyken okutulur** → kod alana gelir, girişten sonra da durur (Görev 6).
3. **Yedek silinir, eski numarayı bilen TV yazar** → 409 alır, ötekinin yazdığını ezmez (Görev 2).
4. **İki TV aynı anda yazar** → biri 409 alır; şifreleme beklerken araya girme denetlenir (Görev 2).
5. **`CONFIG_KEY` değişir** → eski yedek okunamaz ama TV kilitlenmez: güncel numara ve `null` döner, TV üstüne yazar (Görev 2).

---

### Task 1: `Tv` kaydı ve eşleştirme

**Files:** Create `src/worker/tv.ts`, `test/worker/tv.test.ts`. Modify `src/worker/index.ts` (yalnızca `export { Tv } from "./tv.ts"`), `wrangler.jsonc`.

**Interfaces:**
- Consumes: `importKey`, `seal`, `unseal`, `Sealed` (`vault.ts`); `Source` (`src/core/types.ts`)
- Produces (`id`: cihaz anahtarının özeti):

```ts
export type CodeProblem = "kod_bicim" | "kod_yanlis" | "kod_kilitli";
export type Pairing =
  | { durum: "bekliyor"; kalanSn: number }
  | { durum: "onay"; kaynak: Source | null; kalanSn: number }
  | { durum: "yok" };
export const tvOf: (env: Env) => DurableObjectStub<Tv>; // idFromName("tv")
export class Tv extends DurableObject<Env> {
  now: () => number;
  ask(id: string, model: unknown): Promise<{ kod: string; kalanSn: number } | { error: "dolu" }>;
  pairing(id: string): Promise<Pairing>;
  taken(id: string): Promise<{ bagli: boolean }>;
  find(code: unknown): Promise<{ ad: string } | { error: CodeProblem }>;
  send(code: unknown, source: Source | null): Promise<{ id: string; zaman: number } | { error: CodeProblem }>;
}
```

- [ ] **Step 1: Bağı ekle.** `wrangler.jsonc`: `bindings`'e `{ "name": "TV", "class_name": "Tv" }`, `exports`'a `"Tv": { "type": "durable-object", "storage": "sqlite" }`.
- [ ] **Step 2: Başarısız testleri yaz.** Her test `env.TV.get(env.TV.idFromName(crypto.randomUUID()))` ile taze kayıt kullanır; `account = { kind: "xtream", base: "http://panel.example:8080", username: "kullanici", password: "parola" }`; `code(stub, id)` `ask` çağırıp kodu verir; `advance` `helpers.ts`'teki gibi saati ilerletir.

```ts
test("kod TV'ye hesabı bir kez, yalnızca isteyen cihaza verir", async () => {
  const kod = await code(stub, "tv1", "QE55");
  expect(kod).toMatch(/^[A-HJKMNP-Z2-9]{8}$/);
  expect(await stub.pairing("tv1")).toEqual({ durum: "bekliyor", kalanSn: 600 });
  expect(await stub.find(kod)).toEqual({ ad: "QE55" });
  expect(await stub.send(kod, account)).toEqual({ id: "tv1", zaman: expect.any(Number) });
  expect(await stub.pairing("tv2")).toEqual({ durum: "yok" });
  // Yanıt kaybolursa yeniden istenir
  for (let i = 0; i < 2; i++) expect(await stub.pairing("tv1")).toMatchObject({ durum: "onay", kaynak: account });
  for (let i = 0; i < 2; i++) expect(await stub.taken("tv1")).toEqual({ bagli: true });
  expect(await stub.pairing("tv1")).toEqual({ durum: "yok" });
  expect(await rows(stub, "waiting")).toEqual([]);
});
test("onaylanmış kod ikinci kez kullanılamaz", …);          // find ve send → kod_yanlis
test("onaysız kod bırakılınca TV bağlanmaz", …);             // taken → { bagli: false }, find → kod_yanlis
test("yalnızca yedek bağlanır", …);                           // send(kod, null) → pairing.kaynak === null, taken.bagli true
test("yazım düzeltilir, bozuk biçim deneme sayılmaz", …);    // " abcd-efgh " biçimi bulur; "", null, "ABC", "0OIL1111" ×20 → kod_bicim, sonra doğru kod bulunur
test("on yanlış koddan sonra doğru kod da geçmez, 10 dakika sonra geçer", …); // 10 × kod_yanlis, doğru kod → kod_kilitli; advance(600_001), yeni kod bulunur
test("altıncı bekleyen kod geri çevrilir; aynı TV kendi kodunu yeniler", …);  // tv6 → dolu; tv1 yeniden ask → yeni kod, eskisi kod_yanlis
test("onaydan 10 dakika sonra geçici hesap silinir", …);     // send, advance(600_001) → pairing "yok"; runDurableObjectAlarm sonrası rows(waiting) boş
test("onay süreyi yeniden başlatır", …);                      // ask, advance(9 dk), send, advance(9 dk) → durum "onay"
test("saklanan kayıtta şifre açık durmaz", …);                // data sütununun çözülmüş metninde "parola" ve "panel.example" yok
test("model adı kısaltılır, boşsa Samsung TV", …);            // 200 karakter → 60; "", 5, "\u0000" → "Samsung TV"
```

- [ ] **Step 3: Çalıştır:** `npx vitest run --project worker test/worker/tv.test.ts` → `Tv` bulunamadığı için FAIL.
- [ ] **Step 4: `src/worker/tv.ts`'i yaz.** Tablolar: `waiting(id PRIMARY KEY, code UNIQUE, name, until, iv, data)`, `device(id PRIMARY KEY, name, joined, seen, backup)`, `part(name PRIMARY KEY, version, at, iv, data)`, `state(key PRIMARY KEY, value)`. Onaylanınca `code` NULL olur, `data` dolar (kaynak `null` olsa da şifrelenip yazılır). Kod `getRandomValues` ile üretilir, 248 ve üstü bayt atılır (31'in katı; eşit dağılım). `send` önce şifreler, sonra beklemeden kodu yeniden denetleyip yazar. Süresi geçen satır her okumada yok sayılır, alarm da siler; alarm en yakın `until`'e kurulur. Bekleyen sayısına onaylanmışlar girmez.
- [ ] **Step 5: Çalıştır:** aynı komut → PASS; `npm run check` → PASS, 0 bulgu.
- [ ] **Step 6: Commit** `Add the TV pairing store`.

### Task 2: Bağlı TV'ler ve yedek

**Files:** Modify `src/worker/tv.ts`, `test/worker/tv.test.ts`.

**Interfaces:**
- Consumes: Görev 1'deki `Tv`; testlerde `linked(stub, id)` = `ask` + `send(kod, null)` + `taken`
- Produces (`text`: parçanın JSON metni; RPC'den metin geçer):

```ts
export interface TvInfo { id: string; ad: string; baglandi: number; gorulme: number; yedek?: number }
overview(): Promise<{ tvler: TvInfo[]; bekleyen: string[]; yedek?: number }>; // en son görülen başta
remove(id: unknown): Promise<void>;                                             // "Kaldır" ve /tv/ayril
read(id: string, part: string): Promise<{ surum: number; text: string | null; zaman?: number } | { error: "tanimsiz" }>;
write(id: string, part: string, surum: number, text: string | null): Promise<{ surum: number } | { error: "tanimsiz" | "cok_parca" } | { error: "eski"; surum: number }>;
eraseBackup(): Promise<void>;
```

- [ ] **Step 1: Başarısız testleri yaz.**

```ts
test("boş TV dolu yedeğin üstüne yazamaz", async () => {
  await linked(stub, "tv1"); await linked(stub, "tv2");
  expect(await stub.read("tv1", "ortak")).toEqual({ surum: 0, text: null });
  const { surum } = await stub.write("tv1", "ortak", 0, '{"a":1}') as { surum: number };
  expect(await stub.write("tv2", "ortak", 0, "{}")).toEqual({ error: "eski", surum });
  expect(await stub.read("tv2", "ortak")).toEqual({ surum, text: '{"a":1}', zaman: expect.any(Number) });
});
test("aynı anda yazan iki TV'den biri geri çevrilir", …);  // Promise.all iki write(…, 0, …): tam bir "eski"
test("yedek silinince eski numara yeniden geçerli olmaz", …);
  // tv1 yazar (n1); eraseBackup; tv2 0 ile yazar (n2 > n1); tv1 n1 ile yazar → eski, surum n2
test("silinen parça yok sayılır", …);                        // write(…, n, null) → { surum: 0 }, read → { surum: 0, text: null }
test("anahtar değişince eski yedek üstüne yazılabilir", …);  // data bozulur → read { surum: n, text: null }; write(n) geçer
test("bağlı olmayan ya da kaldırılan TV yedeğe ulaşamaz", …); // tanimsiz; yedek öteki TV için durur
test("kaldırma, şifreleme sürerken gelirse yazılmaz", …);    // SubtleCrypto.prototype.encrypt gözetlenir (routes.test.ts'teki decrypt örneği)
test("on birinci TV gelince en uzun süredir görünmeyen düşer", …); // tv1 sonradan read yapar → tv2 düşer
test("yirmi birinci parça geri çevrilir", …);                // cok_parca; var olan parça yine yazılır
test("özet: ad, son yedek, bekleyen", …);                    // yedek yalnızca yazan TV'de; onaylı ama alınmamış id bekleyen'de
test("yedek açık yazılmaz", …);                              // data içinde "Favori Kanal" geçmez
```

- [ ] **Step 2: Çalıştır** → yöntemler olmadığı için FAIL.
- [ ] **Step 3: Yöntemleri yaz.** `write` önce şifreler, sonra beklemeden bağlılığı ve numarayı denetleyip yazar. Numara `state.version` sayacından gelir. Bağlama sırasında `device` 10'u aşarsa en eski `seen` silinir. `read` ve `write` `seen`'i günceller.
- [ ] **Step 4: Çalıştır** → PASS; `npm run check` → PASS.
- [ ] **Step 5: Commit** `Store TV backups with conflict checks`.

### Task 3: TV'nin yolları

**Files:** Create `src/worker/http.ts`, `src/worker/tv-routes.ts`, `test/worker/tv-routes.test.ts`. Modify `src/worker/index.ts`, `src/worker/session.ts`.

**Interfaces:**
- Produces: `keyDigest(key: string): Promise<string>` (`session.ts`); `readFields(request: Request, max?: number): Promise<Fields | Response>` (varsayılan 64 KB); `device(request: Request, url: URL, env: Env): Promise<Response>` (`tv-routes.ts`)

- [ ] **Step 1: Başarısız testleri yaz** (`exports.default.fetch` ile, "Sunucu yolları" tablosunun her satırı):

```ts
test("ön istek Authorization'a ve PUT'a izin verir", async () => {
  const reply = await visit("/tv/yedek/ortak", { method: "OPTIONS" });
  expect(reply.status).toBe(204);
  expect(reply.headers.get("access-control-allow-origin")).toBe("*");
  expect(reply.headers.get("access-control-allow-headers")).toBe("authorization, content-type"); // "*" Authorization'ı kapsamaz
  expect(reply.headers.get("access-control-allow-methods")).toBe("GET, POST, PUT, DELETE");
});
test("yoklama kimlik istemez, bilgi vermez", …);        // 204, gövde boş; CONFIG_KEY yokken de 204
test("anahtarsız ya da bozuk anahtarlı istek 401", …);  // başlık yok, "Bearer kisa", "Basic …" → {hata:"anahtar"}
test("başka anahtarla hesap alınamaz", …);              // A'nın kodu onaylanır; B'nin GET'i {durum:"yok"}
test("sunucu anahtarın kendisini saklamaz", …);         // waiting ve device satırlarında 43 karakterlik anahtar geçmez
test("yedek yazılır, okunur, çakışma 409", …);
test("1 MB'ı aşan parça 413, tam 1 MB geçer", …);       // content-length'i olmayan akışla da; Türkçe harfler baytla sayılır
test("geçersiz parça adı 404", …);                       // profil-, profil-A, profil-<17 harf>, baska
test("bütün hatalar CORS başlığı taşır", …);
test("gizli değerler eksikse 503", …);
```

- [ ] **Step 2: Çalıştır:** `npx vitest run --project worker test/worker/tv-routes.test.ts` → 404 döndüğü için FAIL.
- [ ] **Step 3: Yaz.** Yardımcıları `http.ts`'e taşı; `readFields` gövdeyi akıştan okur, sınır aşılınca bırakır ve bayt sayar. `index.ts`'te `/tv/` ile başlayan yol `device`'a gider. Anahtar `/^Bearer ([\w-]{43})$/`; `Tv`'ye yalnızca özeti geçer. Kimlik, yöntem ve parça adı gövde okunmadan denetlenir.
- [ ] **Step 4: Çalıştır** → PASS. `npm run check` → PASS; eklentinin eski testleri değişmeden geçer.
- [ ] **Step 5: Commit** `Serve pairing and backup to the TV`.

### Task 4: Sayfanın yolları

**Files:** Modify `src/worker/tv-routes.ts`, `src/worker/index.ts`, `src/worker/profile.ts`, `test/worker/tv-routes.test.ts`.

**Interfaces:**
- Consumes: Görev 1 ve 2'nin `Tv` yöntemleri; `parseSource` (`src/core/source.ts`), `ERROR_TEXT`
- Produces: `Profile.accounts(): Promise<SourceInfo[]>` (`status()` da bunu kullanır), `Profile.sourceOf(id: unknown): Promise<Source | { error: ErrorCode }>` (yalnızca Worker içinden; hiçbir yol yanıtında dönmez), `tvPage(action: string, post: boolean, fields: Fields, env: Env): Promise<Response>`

- [ ] **Step 1: Başarısız testleri yaz.**

```ts
test("eşleştirme eklentinin kaydını değiştirmez", async () => {
  const session = await install();                         // kayıtlı hesap ve seçim
  const before = await dump(profile());                   // chunk, kv, state, match, info satırları ve getAlarm()
  await pair(session, { kaynak: { saved: savedId } });    // kod, gonder, TV alır, "aldım"
  await pair(session, { kaynak: account("baska") });
  await post("/api/tv/kaldir", { id }, session);
  await post("/api/tv/yedek-sil", {}, session);
  expect(await dump(profile())).toEqual(before);
});
test("kayıtlı hesap TV'ye şifresiyle gider, sayfaya hiç gelmez", …); // GET /tv/esles kaynak.password "parola"; bütün /api/tv yanıtlarında /"parola"|kullanici/ yok
test("yazılan hesap sağlayıcıya sorulmadan gönderilir", …);  // panelCount değişmez; sayısal adres kabul edilir; bozuk adres → invalid_input
test("kaynak da yalnizYedek de yoksa gönderilmez", …);        // invalid_input, kod hâlâ bekliyor
test("oturumsuz 401, başka kökenden 403", …);                 // beş yolun hepsi
test("yanlış kodlar girişi kilitlemez", …);                   // 10 yanlış kod → kod_kilitli; /api/giris yine 200
test("eklentideki Her şeyi sil bağlı TV'leri ve yedeği bırakır", …);
```

- [ ] **Step 2: Çalıştır** → FAIL.
- [ ] **Step 3: Yaz.** `api()` içinde oturum denetiminden sonra `action` `tv/` ile başlıyorsa `tvPage`'e gider. `gonder` kaynağı bulur ya da `parseSource` ile okur, sonra `Tv.send`'i çağırır; `hasNumericHost` uygulanmaz (bağlanan TV'dir).
- [ ] **Step 4: Çalıştır** → PASS; `npm run check` → PASS.
- [ ] **Step 5: Commit** `Let the setup session approve TVs`.

### Task 5: İki sayfanın ortak yardımcıları

**Files:** Create `public/ortak.js`. Modify `public/kurulum.js`.

**Interfaces:**
- Produces: `$`, `say(id, text, kind?)`, `busy(button, label, work)`, `confirmed(title, text, action)`, `moment` (tarih biçimi), `connect({ expired(path), unready() })` → `call(path, body?)`, `signIn(call, done)` (`#giris-formu`'nu bağlar)

- [ ] **Step 1: Taşı.** Bu işlevler `kurulum.js`'ten olduğu gibi `ortak.js`'e geçer; davranış ve metin değişmez. Bu görev yeniden düzenlemedir, koruyan test var olan `npm run e2e`'dir.
- [ ] **Step 2: Çalıştır:** `npm run e2e` → `e2e: tamam`. `git diff` ile yalnızca taşıma olduğunu gör.
- [ ] **Step 3: Commit** `Share the setup page helpers`.

### Task 6: `/iptv` sayfası

**Files:** Create `public/iptv.html`, `public/iptv.js`, `test/e2e/iptv.cjs`, `test/e2e/sunucu.cjs`. Modify `public/kurulum.css`, `test/e2e/kurulum.cjs`, `package.json`.

**Interfaces:** Consumes: Görev 5'in yardımcıları, Görev 4'ün yolları. `sunucu.cjs`: `serve({ site, panel }): Promise<void>`, `stopAll()`; iki test ayrı bağlantı noktası kullanır, birlikte koşabilir.

**Sayfa.** Duvarda "ViTV", "IPTV hesabınızı telefondan TV'ye gönderin", girişten sonra kod alanı. İş alanında sırayla:

| Bölüm | İçerik |
|---|---|
| Hesabı gönder (kod bulununca) | "**QE55** bağlanmak istiyor. Kod şu an TV'nizde görünüyor mu? Görünmüyorsa göndermeyin." Seçim: kayıtlı hesaplar (sunucu adı, maskeli kullanıcı), "Başka hesap yaz", "Yalnızca yedeği bağla". Düğme "TV'ye gönder" → onay penceresi |
| Bağlı TV'ler | Ad; "Son yedek …" ya da "Henüz yedeklenmedi"; "Bağlandı …"; "Kaldır". Boşsa: "Bağlı TV yok. ViTV'yi açın, ekrandaki kodu yukarıya yazın." |
| Yedek | "Son yedek …"; favoriler, profiller ve kalınan yerler olduğunu, IPTV şifresinin girmediğini yazar; "Yedeği sil" |

Altta: "Stremio eklentisinin ayarları ayrı sayfadadır" bağlantısı. Yazılan hesabın yanında: "Hesap burada sınanmaz, TV bağlanınca dener."

Onaylar: Kaldır → "TV'nin yedek yetkisi kesilir. TV'deki IPTV hesabı silinmez; onu TV'de Ayarlar'dan silin." Yedeği sil → "Favoriler, profiller ve kalınan yerler sunucudan silinir. TV'deki kayıtlar kalır; bağlı TV sonraki değişiklikte yeniden yedekler. Stremio eklentisi etkilenmez."

Gönderdikten sonra sayfa `durum`'u 3 saniyede bir sorar: "Gönderildi, TV'nin alması bekleniyor." → `baglandi >= zaman` olunca "TV hesabı aldı." → `id` bekleyenlerden çıkıp bağlanmadıysa "TV hesabı almadı. TV'de yeni kod alıp yeniden deneyin."

- [ ] **Step 1: Başarısız tarayıcı testini yaz** (`iptv.cjs`; TV'yi `fetch` ile canlandırır). Adımlar: `/iptv#KOD` oturumsuz açılır → giriş → kod alanda durur, adres çubuğunda `#` kalmaz → ad görünür → "Başka hesap yaz" ile gönderilir, onaydan önce TV `bekliyor`, sonra `onay` görür → "aldım" → sayfada "TV hesabı aldı" ve TV listede → sayfa açıkken adres `#YENİKOD` olur, alan yenilenir → kayıtlı hesapla gönderilir (sayfada şifre ve tam kullanıcı adı yok) → "Yalnızca yedeği bağla" → yanlış kod iletisi → HTML içeren model adı düz metin görünür → Kaldır, sonra TV yedekte 401 alır → Yedeği sil. Her adımda konsol hatası yok; 340, 390, 1280 genişlikte yatay taşma yok; `/iptv` güvenlik başlıklarını taşır; açık ve koyu görünümün ekran görüntüsü alınır.
- [ ] **Step 2: Çalıştır:** `node test/e2e/iptv.cjs` → sayfa olmadığı için FAIL.
- [ ] **Step 3: Sayfayı yaz.** `kurulum.css` kullanılır; yeni kural yalnızca kod alanı (geniş, aralıklı harf, eşit genişlikte rakam) ve gerekirse hesap seçimi için eklenir. Kod alanı `autocapitalize="characters"`, `autocomplete="off"`. Kod hem açılışta hem `hashchange`'te `location.hash`'ten okunur, `history.replaceState` ile silinir. TV'den gelen ad yalnızca `textContent` ile yazılır. `package.json`: `"e2e": "node test/e2e/kurulum.cjs && node test/e2e/iptv.cjs"`.
- [ ] **Step 4: Çalıştır:** iki e2e → `tamam`; `npm run check` → PASS. Ekran görüntülerine bak ve kullanıcıya göster.
- [ ] **Step 5: Commit** `Add the page that sends the account to the TV`.

### Task 7: Belgeler, denetim ve yayın

**Files:** Modify `PRODUCT.md`, `DESIGN.md`, `CLAUDE.md`, `docs/vitv-yol-haritasi.md`.

- [ ] **Step 1: Belgeler.** `PRODUCT.md`: ikinci sayfa, kullanıcısı ve ilk işi. `DESIGN.md`: "Layout"a `/iptv`, 5. karar. `CLAUDE.md`: `npm run e2e` iki sayfayı da dener. Yol haritası: "Şu an" satırı ve TV uygulamasının planına kalanlar (6. ve 7. karar). Commit `Document the TV page`.
- [ ] **Step 2: Bütün dalın denetimi** (`superpowers:requesting-code-review`), ayrıca `security-review`. Bulgular düzeltilir, `npm run check` ve `npm run e2e` yeniden geçer.
- [ ] **Step 3: 1. yayın, kullanıcıya sorulur.** `main`'den açılan ayrı bir dalda yalnızca `src/worker/tv.ts`, `index.ts`'teki dışa aktarma, `wrangler.jsonc` ve `tv.test.ts`. `tv-deneme/` ve `mock/` değişiklikleri girmez. Dal açma, PR ve birleştirme için izin istenir. Sonra: eklentinin `manifest.json`'ı 200, kurulum sayfası açılıyor.
- [ ] **Step 4: 2. yayın, ayrıca sorulur.** Kalan kod, testler ve belgeler. Sonra: `/tv/yokla` 204, `/iptv` açılıyor, eklenti çalışıyor. Uydurma bir TV ve uydurma hesapla bir kez eşleştirilir; onayı sayfada kullanıcı verir, sonra o TV sayfadan kaldırılır.
- [ ] **Step 5:** Yol haritasına sonucu yaz; sıradaki iş TV uygulamasının planı.
