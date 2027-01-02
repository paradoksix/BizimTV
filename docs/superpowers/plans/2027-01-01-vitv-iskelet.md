# ViTV uygulaması, 1. dilim (iskelet) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Durum:** bitti (2027-01-01). TV'de denendi, sonuçlar yol haritasının 3. bölümünde. Görüntü oranı düzeltmesine sonraki kurulumda bakılacak; `main`'e alınmadı.

**Goal:** TV'ye kurulan ViTV kod göstersin, hesabı telefondan alsın, kanalları listelesin ve seçilen kanalı oynatsın.

**Architecture:** `tv/` içinde, hazır arayüz paketi olmayan düz TypeScript uygulaması. Mantık (oynatıcı, kasa, eşleştirme, kitaplık, gezinme) TV'den ve ekrandan ayrı parçalardır ve Node'da sınanır; ekranlar onları birleştirir ve Chromium 120'de, taklit AVPlay ile klavyeden sınanır. Tek dosyaya derlenip Tizen projesinin içine düşer.

**Tech Stack:** TypeScript 7, esbuild (hedef `chrome120`), Vitest 5, Playwright + Chromium 120, Tizen 9.0 web uygulaması, AVPlay. Çalışma anında dış paket yok; `jsqr` ve `@fontsource-variable/mona-sans` yalnızca test ve derleme içindir.

**Spec:** `docs/superpowers/specs/2026-12-27-vitv-design.md`; platform tuzakları `docs/vitv-yol-haritasi.md` 5. ve 6. bölüm; sunucu yolları `docs/superpowers/plans/2026-12-27-vitv-sunucu.md` "Sunucu yolları" tablosu.

## Global Constraints

- Depo herkese açık: sunucu adresi, sağlayıcı adı, gerçek hesap, DUID, TV'nin adresi yazılmaz. Uydurma değerler yalnızca `panel.example`, `kullanici`, `parola`. Sunucu adresi git'in görmediği `tv/yerel.json`'dan gelir.
- Ekrandaki hata, kayıt ve tanılama yalnızca kod içerir; adres, kullanıcı adı, şifre, kanal adı içermez. `onerrormsg` metni hiç kullanılmaz.
- En düşük sürüm Tizen 9.0 (Chromium 120). "Since : 10.0" yazan API kullanılmaz.
- Çalışma anında dış paket ve uzaktan kod yok. `src/core` Cloudflare'i içe aktarmaz; eklentinin davranışı ve kayıtlı verisi değişmez.
- Kullanıcının gördüğü metinler Türkçedir. Sağlayıcıdan gelen ad yalnızca `textContent` ile yazılır.
- Görünüm: zemin siyah, yazı beyaz, ikincil yazı beyazın %72'si; en küçük yazı 26 px, liste yazısı 30 px; tek odak, beyaz plaka. Hareket yalnızca `transform` ve `opacity`; `filter` ve `backdrop-filter` yok.
- Yeni yayın açılmadan eskisi tam kapanır. Hesap tek bağlantılıdır.
- TV'ye her kurulumdan ve her açmadan önce kullanıcıya sorulur. `main`'e alınmaz; almadan önce sorulur.
- Önce başarısız test, sonra kod. Her görev `npm run check` ile biter.

## Dilimler

Tasarım beş dilimde yapılır. Bu plan yalnızca birincisidir; ötekilerin planı bir öncekinin TV sonucu görülünce yazılır, çünkü ışık, yazı boyu ve afiş yöntemi 1. dilimde TV'de ölçülüp kesinleşecek.

| Dilim | İçinde |
|---|---|
| **1. İskelet (bu plan)** | `src/core` uyarlaması, kasa, eşleştirme, "Kumandayla gir", kategoriler ve kanal listesi, bir kanalı oynatma, TV ölçümleri |
| 2. Canlı TV | Yeniden bağlanma ve bekçi, CH ile geçiş, kanal listesi yayının üstünde, oynatıcı denetimleri, favoriler, son izlenenler, arama, program bilgisi |
| 3. Film ve dizi | Raflar, ayrıntı, kaldığı yerden devam, sonraki bölüm, ses ve altyazı, **ana sayfa** |
| 4. Kişisel | Profiller, yedek, renkli tuşlar, gizleme ve sıralama, ayarlar, hesabı silme; eklenti sayfasına ViTV bağlantısı ve "Her şeyi sil" notu |
| 5. Dayanıklılık | İnternet kesintisi, bellek, tanılama, mağaza kurallarının son denetimi |

## Kararlar

1. **1. dilimin açılış ekranı Canlı TV'dir.** Ana sayfa favori, geçmiş ve film ister, üçüncü dilimde gelir. O zamana kadar üst menüde yalnızca "Canlı TV" ve saat görünür; çalışmayan menü gösterilmez.
2. **Arka plana geçince yayın kapanır, dönünce yeniden açılır.** Yol haritasında 5. dilimdeydi. Hesap tek bağlantılı olduğu için arkada açık kalan yayın öteki cihazı engellerdi, o yüzden baştan var.
3. **Kopunca kendiliğinden bağlanma bu dilimde yok.** Yayın koparsa neden ve "Yeniden dene" görünür.
4. **API'si olmayan sağlayıcı.** Tasarım, Xtream yanıt vermezse M3U'ya düşmeyi yasaklıyor, çünkü kanal kimlikleri değişir. Kimi sağlayıcı ise yalnızca M3U verir. Bu yüzden M3U'ya yalnızca **ilk bağlantıda** ve hesap M3U bağlantısıyla geldiyse geçilir; tutarsa hesap kalıcı olarak M3U diye kaydedilir. Sonraki yenilemelerde tür değişmez.
5. **İndirme sınırı `Fetch` üzerinden gelir** (`maxBytes`). Eklentide 24 MB kalır, TV'de 64 MB olur. TV istek başlığı göndermez: tarayıcı kendi kimliğini yazar.
6. **Dosya adları İngilizce, ekran metinleri Türkçedir**; `src/core` ile aynı düzen.
7. **Gerçek Tizen projesi bu planda açılır** ve kimliği bir daha değişmez. Yalnızca `tizen-create-project` becerisiyle açılır. Bu bulut oturumunda `tizen-*` becerileri yüklü değildi (2027-01-01); uygulama sırasında da yoksa proje kullanıcının bilgisayarında, aynı becerinin aracıyla açılıp dala alınır. Bunun için bilgisayarın açık olması istenir.

## Dosyalar

| Dosya | İş |
|---|---|
| `tv/derle.mjs`, `tv/tsconfig.json`, `tv/yerel.ornek.json` | Derleme: `app.js`, `app.css` ve yazı tipi `tv/uygulama/` içine |
| `tv/uygulama/` | Tizen projesi: `config.xml`, `index.html`, `icon.png`, `tizen_web_project.yaml`. Derleme çıktısı git'te görünmez |
| `tv/src/platform.ts` | `webapis` ve `tizen`'e dokunan tek dosya |
| `tv/src/types.ts`, `player.ts`, `vault.ts`, `pairing.ts`, `library.ts`, `qr.ts`, `pictures.ts` | Ekrandan bağımsız parçalar |
| `tv/src/navigation.ts`, `long-list.ts` | Tuş, odak, geri yığını, uzun liste |
| `tv/src/screens/pairing.ts`, `manual.ts`, `live.ts`, `player.ts` | Ekranlar |
| `tv/src/app.ts`, `app.css`, `messages.ts`, `trial.ts` | Giriş, biçem, hata metinleri, TV ölçümü |
| `tv/test/*.test.ts` | Vitest projesi `tv` (Node) |
| `tv/test/tarayici/uygulama.cjs`, `sahte-tv.js`, `cekirdek.cjs` | Chromium 120 denemeleri (`npm run tv:e2e`) |
| `src/core/source.ts`, `http.ts`, `types.ts`, `xtream.ts`, `m3u.ts` | Chromium 120 ve TV uyarlaması |
| `tools/tara.mjs` | Yeni sızıntı kalıpları |

## Review Focus

1. **Uygulama, hesabı alıp "aldım" diyemeden kapanır** → sonraki açılışta hesap kasadadır, "aldım" yeniden gönderilir; kullanıcı yeni kod görmez (Görev 4, 9).
2. **Kanal açılırken Geri'ye basılır** → geç gelen hazır yanıtı yayını başlatmaz, bağlantı açık kalmaz (Görev 6).
3. **TV yeni açılmış, ağ daha gelmemiş** → kod ekranı "Sunucuya ulaşılamıyor" yazar ve ağ gelince kendiliğinden kod alır; kayıtlı liste varsa hemen görünür (Görev 4, 9).
4. **Liste yenilenince odaktaki kanal ya da kategori kaybolur** → odak aynı sıradaki en yakın kanala geçer, ekran odaksız ya da boş kalmaz (Görev 9).
5. **Sayfada "Yalnızca yedeği bağla" seçilir ama TV'de hesap yoktur** → TV bunu yazar ve yeni kod gösterir; boş listeye düşmez (Görev 4).

---

Her görevin adımları aynı sırayladır ve aşağıda yalnızca testler ile kararlar yazar: **(1)** testleri yaz, **(2)** koş, adı geçen eksik yüzünden başarısız olduğunu gör, **(3)** kodu yaz, **(4)** koş, geçtiğini gör, **(5)** `npm run check`, commit, dala gönder.

### Task 1: `src/core` TV'de çalışır, tarama yeni sızıntıları tanır

**Files:** Modify `src/core/source.ts`, `http.ts`, `types.ts`, `xtream.ts`, `m3u.ts`, `tools/tara.mjs`. Test `test/core/source.test.ts`, `xtream.test.ts`, `m3u.test.ts`, `tools.test.ts`; Create `test/core/http.test.ts`, `tv/test/tarayici/cekirdek.cjs`.

**Interfaces — Produces:**

```ts
// types.ts
export type Fetch = ((url: string, init?: RequestInit) => Promise<Response>) & { maxBytes?: number };
export interface Channel { /* var olanlar */ no?: number } // sağlayıcının tam listesindeki sıra, 1'den
// xtream.ts, m3u.ts
export function fetchLive(source: XtreamSource, f: Fetch, numbered?: boolean): Promise<Category[]>;
export function parseM3u(text: string, numbered?: boolean): Category[];
```

- [ ] **Testler (Node):**
  - `http.test.ts`: `maxBytes: 10` verilen `Fetch` ile 11 baytlık yanıt `too_large`, 10 bayt geçer; `maxBytes` yokken 24 MB sınırı aynıdır.
  - `fetchLive(..., true)`: uydurma sağlayıcıda `Spor Yedek` `no: 8`'dir (kategorisi birleşse de); ikinci bağımsız değişken olmadan hiçbir kanalda `no` yoktur. `parseM3u` için de aynısı.
  - `tools.test.ts`: dört sayılı özel ağ adresi (`10.`, `172.16–31.`, `192.168.`), `duid` sözcüğünden sonra gelen en az 12 büyük harf ve rakam, `--password <değer>` ve `<… password="…">` bulunur; `192.0.2.7`, `10.1.2` sürüm numarası ve `password="parola"` bulunmaz. Deneme dizgeleri testte parçalardan birleştirilir, yoksa tarama kendi testini yakalar.
  - Özel ağ adresi kalıbı `docs/samsung/` altında uygulanmaz: Samsung'un belgelerinde örnek adresler vardır.
- [ ] **Test (Chromium 120):** `cekirdek.cjs`, `parseSource`, `parseM3u` ve `loadSnapshot`'ı esbuild ile paketleyip `tizen9-chromium`'da çalıştırır: M3U ve Xtream girişi okunur, uydurma sağlayıcıdan 8 kanal gelir. Koş: `node tv/test/tarayici/cekirdek.cjs` → önce `URL.parse is not a function` ile başarısız.
- [ ] **Kod:** `webUrl`, `URL.canParse` + `new URL` kullanır. `package.json`'a `esbuild` (kurulu 0.28.2) açık geliştirme bağımlılığı olarak eklenir.
- [ ] Commit `Make the core run on Chromium 120`

### Task 2: Derleme ve Tizen projesi

**Files:** Create `tv/derle.mjs`, `tv/tsconfig.json`, `tv/yerel.ornek.json`, `tv/uygulama/*`, `tv/src/app.ts` (yalnızca başlık yazar), `tv/src/app.css`, `tv/src/globals.d.ts`, `tv/test/build.test.ts`. Modify `package.json`, `vitest.config.ts`, `.gitignore`, `.claude/skills/tvde-dene/SKILL.md`.

**Interfaces — Produces:**

```
node tv/derle.mjs [--deneme] [--sunucu <adres>] [--cikti <klasör>]
```

`globals.d.ts`: `declare const SERVER: string; declare const TRIAL: boolean;` (esbuild `define`).

- [ ] **Proje:** `tizen-create-project` ile tür `tv`, şablon `Basic_Empty`, `--platform-version 9.0`, ad `ViTVPlayer`. Sonra `config.xml` `docs/tizen-kurulum.md` "Şablonun config.xml dosyasında değişecekler" listesine göre düzenlenir: `<name>ViTV</name>`, `version="0.1.0"`, `required_version="9.0"`, dört izin, `access origin="*"`, `devel.api.version` ve `base_screen_resolution=extensive`.
- [ ] **Testler (`build.test.ts`):** geçici klasöre derler.
  - `--sunucu https://sunucu.example` ile `app.js` tek dosyadır, `import` içermez, adres içindedir; `https` olmayan adres reddedilir, `http://localhost` geçer.
  - Adres ne `--sunucu` ne `yerel.json` ile verilmişse derleme "tv/yerel.json yok" diye durur.
  - `trial.ts`'nin metni yalnızca `--deneme` ile derlenince çıktıdadır.
  - `config.xml`: `required_version` `9.0`, dört izin vardır, `application.launch` yoktur.
  - Çıktı klasörünün toplamı 5 MB'ın altındadır.
- [ ] **Kod:** hedef `chrome120`, biçim `iife`. Yazı tipi `@fontsource-variable/mona-sans`'ın `latin` ve `latin-ext` `wdth` dosyalarıdır (200–900 ağırlık, %75–125 genişlik); lisansı `tv/uygulama/yazi/LISANS.txt` olarak yanına kopyalanır. `index.html`'de `$WEBAPIS/webapis/webapis.js`, `<object type="application/avplayer">`, `app.css`, `app.js` bulunur.
- [ ] **Komutlar:** `check` artık `tsc --noEmit -p tv/tsconfig.json` ve vitest projesi `tv`'yi de koşar. `tsconfig`'in `lib`'i `ES2023`, `DOM`, `DOM.Iterable`'dır; Chromium 120'de olmayan yeni dil özellikleri böylece derlenmez. `tv:derle` ve `tv:e2e` eklenir. `tvde-dene` becerisinin 2. adımına derleme komutu ve `yerel.json` yazılır.
- [ ] Commit `Add the ViTV app project and its build`

### Task 3: Kasa

**Files:** Create `tv/src/types.ts`, `tv/src/vault.ts`, `tv/test/vault.test.ts`.

**Interfaces — Produces:**

```ts
// types.ts
export interface LiveList { at: number; account: Account; categories: Category[] } // kanallarda `no` dolu
export interface SavedAccount { source: Source; linked?: boolean; format?: Format } // linked yoksa "aldım" daha gönderilmedi
// vault.ts
export interface Store {
  get(key: string): Promise<unknown>;
  put(key: string, value: unknown): Promise<void>;
  delete(key: string): Promise<void>;
}
export const indexedStore: (name?: string) => Store; // IndexedDB, "vitv"
export interface Entries { hesap: SavedAccount; liste: LiveList; cihaz: string }
export class Vault {
  static open(store: Store): Promise<Vault>;
  get lost(): boolean; // var olan bir kayıt açılamadı
  read<K extends keyof Entries>(name: K): Promise<Entries[K] | undefined>;
  write<K extends keyof Entries>(name: K, value: Entries[K]): Promise<void>;
  remove(name: keyof Entries): Promise<void>;
}
```

- [ ] **Testler** (bellekte duran `Store` ile): yazılan okunur; yeniden açılan kasa aynı kaydı okur; depodaki ham değerlerde `parola`, `kullanici` ve `panel.example` geçmez; anahtar `extractable: false`'tur; anahtar silinirse ya da kaydın baytı bozulursa `read` `undefined`, `lost` `true` döner ve bozuk kayıt silinir; `hesap` kaydı `liste` adına taşınırsa açılmaz; boş depoda `lost` `false`'tur.
- [ ] **Kod:** AES-GCM 256, kayıt başına yeni 12 baytlık `iv`, ek doğrulama verisi kaydın adı.
- [ ] Commit `Add the encrypted vault`

### Task 4: Eşleştirme ve kare kod

**Files:** Create `tv/src/pairing.ts`, `tv/src/qr.ts`, `tv/test/pairing.test.ts`, `tv/test/qr.test.ts`.

**Interfaces — Produces:**

```ts
export type PairingState =
  | { step: "asking" } | { step: "offline" } | { step: "full" } | { step: "unready" }
  | { step: "code"; code: string; minutes: number; backupOnly: boolean };
export class Pairing {
  constructor(options: {
    server: string; deviceKey: string; model: string; fetch: Fetch;
    onState(state: PairingState): void;
    onAccount(source: Source): Promise<void>; // kasaya yazılınca biter
  });
  start(): void;
  stop(): void;
}
export const newDeviceKey: () => string; // 32 rastgele bayt, base64url, 43 karakter
/** "Aldım" der. `undefined`: sunucuya ulaşılamadı, yeniden denenmeli. */
export function acknowledge(server: string, deviceKey: string, fetch: Fetch): Promise<boolean | undefined>;
export function qr(text: string): boolean[][]; // bayt kipi, M düzeyi, sürüm 1–6, en çok 106 bayt
```

- [ ] **Testler, eşleştirme** (sahte saat ve sahte sunucuyla):
  - Kod istenir, 3 saniyede bir sorulur; onayda önce `onAccount` biter, sonra `DELETE` gider. `onAccount` hata verirse `DELETE` gitmez.
  - Kodun süresi dolunca (`yok`) kendiliğinden yeni kod istenir. `minutes`, `kalanSn`'nin yukarı yuvarlanmış dakikasıdır.
  - 429 → `full`, 30 saniye sonra yeniden. Ağ hatası → `offline`, 5 saniyede bir yeniden; ağ gelince kullanıcı bir şey yapmadan `code` (Review Focus 3). 503 → `unready`.
  - Kod ekrandayken tek bir yoklama ağ hatası verirse kod ekranda kalır.
  - `kaynak: null` → `DELETE` gönderilir, yeni kod istenir, `backupOnly: true` olur (Review Focus 5).
  - `stop()` sonrası geç gelen onay `onAccount` çağırmaz.
  - İstekler `Authorization: Bearer <anahtar>` taşır; anahtar adreste geçmez. `acknowledge` ağ hatasında `undefined`, `{bagli:false}` yanıtında `false` döner.
- [ ] **Testler, kare kod:** 1, 14, 26, 42, 62, 84 ve 106 baytlık metin `jsqr` ile geri okunur; `https://sunucu.example/iptv#K7M4XR2P` okunur; 107 bayt hata verir.
- [ ] Commit `Add pairing and the QR code`

### Task 5: Kitaplık

**Files:** Create `tv/src/library.ts`, `tv/test/library.test.ts`.

**Interfaces — Produces:**

```ts
export const tvFetch: Fetch; // init'ten yalnızca signal'i geçirir, maxBytes 64 MB
/** İlk bağlantı: hesabın kalıcı türünü belirler (Karar 4). */
export function connect(source: Source, fetch: Fetch, now: number): Promise<{ source: Source; list: LiveList }>;
export class Library {
  constructor(options: { source: Source; saved?: LiveList; fetch: Fetch; now(): number; save(list: LiveList): Promise<void>; onChange(): void });
  get categories(): Category[]; // yetişkin kategorileri yok
  get at(): number | undefined;
  get problem(): ErrorCode | undefined; // son yenilemenin hatası
  refresh(): Promise<void>; // sürerken ikinci çağrı aynı işi bekler
}
/** Denenecek adresler, sırasıyla. Hatırlanan biçim başa geçer. */
export function streams(source: Source, account: Account, channel: Channel, remembered?: Format): { url: string; format?: Format }[];
```

- [ ] **Testler:** uydurma sağlayıcıdan liste gelir, `Yetişkin` yoktur, numaralar sağlayıcının sırasıdır; yenileme başarısızsa eski liste ve `at` kalır, `problem` dolar, sonraki başarıda silinir; `suresi-dolmus` → `expired`; `save` yalnızca başarılı yenilemede çağrılır. `connect`: `apisiz` hesap, M3U bağlantısıyla gelince `{kind:"m3u"}` döner, `m3uUrl` yoksa hata verir; `suresi-dolmus` M3U'ya geçmez; var olan hesapta `refresh` API hatasında M3U okumaz. `streams`: `["m3u8","ts"]` → önce HLS; `["ts"]` → yalnızca TS; biçim bilinmiyorsa ikisi; hatırlanan `ts` başa geçer; M3U kanalında yalnızca kendi adresi.
- [ ] Commit `Add the channel library`

### Task 6: Oynatıcı

**Files:** Create `tv/src/player.ts`, `tv/src/platform.ts`, `tv/src/messages.ts`, `tv/test/player.test.ts`, `tv/test/fake-avplay.ts`.

**Interfaces — Produces:**

```ts
// platform.ts
export interface AvPlay { /* open, close, stop, play, prepareAsync, setListener, setBufferingParam, setDisplayRect, getState, getTotalTrackInfo */ }
export interface Platform {
  av: AvPlay;
  model(): string;              // productinfo.getModel(), okunamazsa "Samsung TV"
  online(): boolean;            // ağ geçidi; API yoksa true
  screenSaver(on: boolean): void;
  exit(): void;
}
export const samsung: () => Platform;
// player.ts
export type PlayerState =
  | { kind: "idle" } | { kind: "opening" }
  | { kind: "playing"; index: number; silent: boolean } // index: tutan adres; silent: ses izi yok
  | { kind: "failed"; code: string };
export class Player {
  constructor(av: AvPlay, onState: (state: PlayerState) => void);
  open(urls: string[]): void;
  close(): void;
}
// messages.ts
export function playerText(code: string, single: boolean): string; // single: hesap tek bağlantılı
```

- [ ] **Testler** (`fake-avplay.ts` her çağrıyı sıraya yazar, yanlış durumda `InvalidStateError` verir):
  - Açılış sırası `open`, tampon 4 saniye (oynatma ve devam), `setListener`, `setDisplayRect(0,0,1920,1080)`, `prepareAsync`, `play`. `playing`, oynatma süresi ilk kez ilerleyince gelir.
  - Oynarken `open`: önce `stop` ve `close`, sonra yeni `open`. Art arda üç `open` çağrısından yalnızca sonuncusu oynar.
  - Hazırlanırken `close()`: geç gelen hazır yanıtı `play` çağırmaz; durum `NONE` değilse o anda yeniden kapatılır (Review Focus 2).
  - İlk adres açılmazsa ikincisi denenir; ikisi de açılmazsa `failed` ve son hatanın kodu. 20 saniyede ilerlemeyen açılış `TIMEOUT` koduyla başarısız sayılır. Oynamaya başladıktan sonraki hata ya da "bitti" adres değiştirmez, `failed` verir.
  - Ses izi olmayan yayında `silent: true`.
  - `onerrormsg` verilen adres hiçbir `PlayerState`'e girmez.
- [ ] **Metinler:** `InvalidAccessError` ve `PLAYER_ERROR_NOT_SUPPORTED_*` → "Bu yayın açılamadı. Bağlantı sorunu ya da TV'nin desteklemediği bir görüntü olabilir"; `PLAYER_ERROR_CONNECTION_FAILED`, `ENDED` → "Yayın kesildi", hesap tek bağlantılıysa sonuna "Hesap başka bir cihazda açılmış olabilir"; ötekiler → "Kanal açılmıyor". Ekranda altında kod yazar. Sessiz yayın: "TV bu yayının sesini çalamıyor".
- [ ] Commit `Add the player`

### Task 7: Gezinme ve uzun liste

**Files:** Create `tv/src/navigation.ts`, `tv/src/long-list.ts`, `tv/test/navigation.test.ts`, `tv/test/long-list.test.ts`.

**Interfaces — Produces:**

```ts
export type Action = "up" | "down" | "left" | "right" | "ok" | "back";
export const actionOf: (keyCode: number) => Action | undefined; // 38 40 37 39 13 10009
export interface Screen { readonly el: HTMLElement; press(action: Action, held: boolean): boolean; shown?(): void; hidden?(): void }
export class Navigator {
  constructor(root: HTMLElement, onExit: () => void);
  open(screen: Screen): void;    // üste koyar
  replace(screen: Screen): void; // yığını boşaltıp koyar
  back(): void;
  ask(question: { title: string; text?: string; action: string; run(): void }): void; // ilk odak "Vazgeç"
  press(action: Action, held: boolean): void;
}
/** `top`: en üstteki satır. Odak görünür kalacak kadar kaydırır; çizilecek aralık `spare` satır fazladır. */
export function windowOf(focus: number, top: number, rows: number, count: number, spare: number): { top: number; from: number; to: number };
export class LongList<T> {
  constructor(host: HTMLElement, options: { rowHeight: number; rows: number; draw(item: T, index: number): HTMLElement; onFocus?(item: T, index: number): void });
  set(items: T[], focus: number): void;
  move(step: number): boolean; // uçta false, başa dönmez
  activate(on: boolean): void;  // odağı gösterir ya da gizler
  get index(): number;
}
```

- [ ] **Testler (Node, saf mantık):** `windowOf`: 20.000 satırda 0, orta ve son odakta aralık en çok `rows + 2*spare`; aşağı inince kaydırma son satırdan sonra başlar; boş listede `{0,0,0}`; liste kısalınca `top` taşmaz. `actionOf`: bilinmeyen tuş `undefined`.
- [ ] **Testler, `Navigator`** (küçük bir sahte `HTMLElement` ile): ekran `false` dönerse `back` bir geri gider; tek ekran kalınca çıkış sorusu açılır, "Çık" `onExit` çağırır; soru açıkken tuşlar ekrana gitmez ve Geri yalnızca soruyu kapatır; `held` iken `ok` ve `back` yutulur.
- [ ] `LongList` DOM davranışı (20.000 satırda DOM'daki satır sayısı, tek odak, kaydırma göstergesi) Görev 9'un tarayıcı testindedir.
- [ ] Commit `Add navigation and the long list`

### Task 8: Logolar ve ışık

**Files:** Create `tv/src/pictures.ts`, `tv/test/pictures.test.ts`.

**Interfaces — Produces:**

```ts
export class Pictures<P = ImageBitmap> {
  constructor(load: (url: string, width: number, height: number, signal: AbortSignal) => Promise<P>, drop: (picture: P) => void);
  want(url: string, width: number, height: number): Promise<P | undefined>; // olmazsa undefined
  cancel(): void; // başlamamış istekler bırakılır
}
export const fetchPicture: (url: string, width: number, height: number, signal: AbortSignal) => Promise<ImageBitmap>; // büyütmez
export class Light { constructor(host: HTMLElement); show(picture: ImageBitmap | undefined): void }
```

- [ ] **Testler:** aynı anda en çok 4 indirme; 81. resim gelince en eski kullanılan bırakılır ve `drop` çağrılır; başarısız adres ikinci kez istenince yeniden indirilmez; `cancel()` bekleyenleri `undefined` ile bitirir, sürenleri bitirmeye bırakır; aynı adres iki kez istenince tek indirme.
- [ ] **Kod:** ışık, resmin 64×36'ya küçültülüp bir kez yumuşatılmış hâlidir; iki katman `opacity` ile geçer, `transform: scale` ile büyütülür. Logo yoksa ışık kanal adından türeyen sabit bir renktir (`hash53`).
- [ ] Commit `Add pictures and the light`

### Task 9: Ekranlar ve uygulama

**Files:** Create `tv/src/screens/pairing.ts`, `manual.ts`, `live.ts`, `player.ts`, `tv/test/tarayici/uygulama.cjs`, `tv/test/tarayici/sahte-tv.js`. Modify `tv/src/app.ts`, `app.css`, `package.json`.

**Interfaces — Consumes:** Görev 3–8'in tamamı. Her ekran `(deps) => Screen` biçiminde bir işlevdir; AVPlay'e, ağa ve kasaya yalnızca kendisine verilen parçalarla ulaşır.

Ölçüler onaylanan "ViTV ekran taslakları"ndandır (1920×1080, kenar boşluğu 96):

| Ekran | Yerleşim |
|---|---|
| Eşleştirme | Solda başlık "Hesabı telefondan gönderin" (104 px, geniş kesim), üç adım: "1. Kareyi telefonunuzla okutun." "2. Kurulum parolanızla girin." "3. Kodu karşılaştırıp TV'ye gönderin." (34 px), kod 150 px ve ortadan boşluklu (`K7M4 XR2P`), altında "Kod 9 dakika daha geçerli", beyaz "Kumandayla gir" düğmesi (84 px). Sağda 560 px beyaz karede 448 px kare kod |
| Kumandayla gir | Hesap türü (Xtream, M3U), alanlar, "Şifreyi göster", "Bağlan". Alan OK ile açılır, TV klavyesinde Bitti (65376) sıradakine geçer, İptal (65385) alanda kalır |
| Canlı TV | Üstte "Canlı TV" ve saat; solda kategoriler (x 96, satır 78, 32 px, 9 satır); ortada kanallar (x 372, y 172, genişlik 700, satır 98, 8 satır): numara, 108×62 logo kutusu, ad (30 px). Odak beyaz plaka, köşe 24. x 1094'te kaydırma göstergesi |
| Açılırken | Kanalın ışığı, ortada logo (büyütülmez; yoksa ad), altta 148 px numara, ad ve "Açılıyor" |
| Oynatıcı | Görüntü tam ekran. Hata: metin, kod, "Yeniden dene" ve "Listeye dön" |

- [ ] **Davranış:**
  - Açılış: kasada hesap varsa kayıtlı liste hemen çizilir, arkada yenilenir; yoksa eşleştirme. Kasa açılamadıysa eşleştirme "Kayıtlı bilgiler açılamadı, hesabı yeniden gönderin" ile açılır. `linked` boşsa `acknowledge` 30 saniyede bir, yanıt gelene kadar denenir (Review Focus 1). Kumandayla girilen hesapta `linked: false`'tur.
  - Eşleştirme metinleri: `offline` "Sunucuya ulaşılamıyor, yeniden deneniyor"; `full` "Birazdan yeniden deneyin"; `unready` "Sunucunun kurulumu tamamlanmamış"; `backupOnly` "Yalnızca yedek bağlandı. Hesabı göndermek için bu kodu kullanın". Hepsinde "Kumandayla gir" durur.
  - Hesap gelince "Bağlanılıyor" yazar, `connect` çalışır. Sağlayıcı hata verse de hesap kasada kalır: neden, "Yeniden dene", "Hesabı değiştir".
  - Liste varken hata: üstte neden ve "Hesabı değiştir"; ağ hatasında "Liste <saat>'ten kalma". Listeden yukarı basınca odaklanır. "Hesabı değiştir" eşleştirmeyi açar; Geri ile vazgeçilir, yeni hesap gelene kadar eskisi durur.
  - Liste 12 saatte bir yenilenir. Odak kanalın kimliğiyle korunur; kanal yoksa aynı sıradaki en yakın kanala, kategori yoksa ilkine geçer.
  - OK kanalı açar; oynayan kanalda OK yeniden açmadan tam ekrana geçer. Oynatıcıdan Geri listeye döner, yayın arkada sürer. Liste ekranında Geri çıkış sorusunu açar; çıkarken yayın kapanır.
  - Kanal listesinde logolar, kaydırma 150 ms durunca istenir.
  - Gizlenince yayın kapanır; dönünce oynuyorduysa baştan açılır. Ekran koruyucu yalnızca yayın oynarken kapalıdır.
  - Tutan biçim `hesap.format` olarak kaydedilir.
- [ ] **Tarayıcı testi** (`uygulama.cjs`, Chromium 120, 1920×1080, yerel sunucu `test/e2e/sunucu.cjs`'in `serve`'i ile; `sahte-tv.js` `tv-deneme/dene.cjs` içindeki taklitten alınır, yalnızca `keydown` gönderilir):
  - Uçtan uca: kod ekranda, QR `jsqr` ile okunup `/iptv#<kod>` verir; kurulum oturumuyla `tv/gonder`; TV kanal listesine geçer; OK ile kanal oynar; taklit AVPlay'e giden adres beklenen yayındır.
  - Sayfa yenilenince kod istenmez, liste hemen gelir. "Aldım"dan önce yenilenirse yine liste gelir ve `tv/durum` TV'yi bağlı gösterir (Review Focus 1).
  - Sunucu kapalıyken açılış: "Sunucuya ulaşılamıyor"; sunucu açılınca kod gelir.
  - `buyuk` hesap: 200 aşağı basıştan sonra DOM'da en çok 20 kanal satırı; her basıştan sonra görünür tam bir `.odak`.
  - Yenilemede odaktaki kanal ve kategori kalkar: odak görünür kalır (Review Focus 4).
  - `html` hesap: kategori adı metin olarak görünür, `img` oluşmaz.
  - Açılırken Geri, arka plan ve dönüş, açılmayan yayın, "Yeniden dene", "Hesabı değiştir" ve vazgeçme, kumandayla giriş, çıkış sorusu.
  - Her adımda ekran metninde ve konsolda `parola`, `kullanici` ve sağlayıcının adresi yoktur (kumandayla giriş alanı dışında).
  - Ekran görüntüleri kullanıcıya gösterilir.
- [ ] Commit `Add the pairing, channel and player screens`

### Task 10: Denetim ve TV'de deneme

**Files:** Create `tv/src/trial.ts`. Modify `docs/vitv-yol-haritasi.md`, `CLAUDE.md`, `README.md`.

- [ ] **Step 1: Ölçüm.** `trial.ts` yalnızca `--deneme` derlemesindedir ve `window.olc()` verir; sonucu yalnızca sayıdır. Ölçtükleri: 400 satır kaydırırken kare süreleri (ışık açık ve kapalı), açılıştan listeye geçen süre, hesabın 80 film afişinin `fetch` + `createImageBitmap` ve düz `<img>` ile yüklenme süresi, boş belleğin önce ve sonrası. Taklit TV'de çalıştığı `uygulama.cjs`'te sınanır. Commit `Add the TV measurements`.
- [ ] **Step 2: Bağımsız denetim** (`superpowers:requesting-code-review`) ve `security-review`. Bulgular düzeltilir; `npm run check`, `npm run e2e`, `npm run tv:e2e` yeniden geçer.
- [ ] **Step 3: TV'ye kurma, kullanıcıya sorulur.** `tvde-dene` becerisiyle. Kullanıcının bilgisayarı açık, TV boşta olmalı; `yerel.json` bilgisayarda oluşturulur. Boş "ViTV" ve "ViTV Deneme" uygulamalarının TV'den kaldırılması ayrıca sorulur.
- [ ] **Step 4: TV'de bakılacaklar.** Hesap telefondan geçer, TV'de bir şey yazılmaz. Beş kanal açılır. Açılırken Geri'ye basılınca bağlantı kapanır: sonraki kanal hemen açılmalı. Ana Ekran'a çıkıp dönünce yayın gelir. Kullanıcıya sorulur: 30 px yazı oturduğu yerden okunuyor mu, ışık geçişi takılıyor mu, odak hep belli mi?
- [ ] **Step 5: Sonuç.** Ölçümler ve tasarımın "İlk dilimde TV'de ölçülecek" tablosundaki üç karar yol haritasına yazılır. Listeler 45 kare/sn'nin altındaysa ışık sabitlenir; yazı okunmuyorsa 34–38 px olur; `<img>` daha hızlıysa afişler onunla yüklenir. Sonra 2. dilimin planı yazılır. `main`'e alma ayrıca sorulur: `src/core` değişikliği eklentiyi yeniden yayına çıkarır.

## Bu dilimde bitti sayılması için

- Telefondan gönderilen hesapla, TV'de hiçbir şey yazılmadan bir kanal açılıyor.
- Uygulama kapatılıp açılınca kod sormadan liste geliyor.
- Yalnızca yön tuşları, OK ve Geri kullanılıyor; her ekranda tek odak görünüyor.
- Stremio eklentisinin testleri değişmeden geçiyor.
- Üç TV ölçümünün sonucu ve kararı yazıldı.
