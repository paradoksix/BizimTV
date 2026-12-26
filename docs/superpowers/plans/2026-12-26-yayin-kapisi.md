# Yayın kapısı Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Tek yayın hakkı olan bir hesapta canlı yayın kesilince Windows'taki Stremio'da görüntü kendiliğinden geri gelsin, Stremio'nun kendi yan istekleri yayını kesmesin ve ne olduğu kurulum sayfasında görülsün.

**Architecture:** Stremio'ya sağlayıcı adresi yerine eklentinin kendi adresi (`/{anahtar}/yayin/x1.ts`) verilir. Bu "kapı" isteği kimin yaptığına bakar: yan isteği geri çevirir, Windows oynatıcısına kendini yenileyen kısa bir liste verir, diğer oynatıcıları doğrudan sağlayıcıya yönlendirir. Video yine cihazla sağlayıcı arasında akar, kapıdan geçmez.

**Tech Stack:** Var olan yapı (TypeScript 7, Cloudflare Workers, tek Durable Object, Vitest 5). Yeni bağımlılık yok. Elle çalıştırılan kesinti denemesi için `mpv` ve `ffmpeg`.

**Spec:** `docs/superpowers/specs/2026-12-26-bizimtv-stremio-eklentisi-design.md`; aşağıdaki "Teşhis" ve "Kararlar" ona ektir ve onaylanınca Görev 3'te tasarıma işlenir.

## Teşhis

**Belirti (Windows Stremio, gerçek hesap):** Uygulama arka plana alındıktan 2–3 saniye sonra beyaz ya da siyah ekran, yükleniyor simgesi yok, duraklatıp başlatmak işe yaramıyor, kanala yeniden girince düzeliyor.

| Soru | Yanıt | Dayanak |
|---|---|---|
| Ekran neden boş kalıyor? | Canlı bağlantı kesilince Stremio yeniden bağlanmıyor, yayını bitmiş sayıyor, ama canlı kanalda ekrana hiçbir şey yazmıyor | Stremio'nun ayarlarıyla `mpv` denendi: kesintiden sonra `END-FILE eof`, oynatıcı boşta. `stremio-shell-ng` `player.rs`; `stremio-web` `Player.js` `onEnded` |
| `.ts` yüzünden mi? | Dolaylı olarak. HLS kesintiyi kendisi toparlar, düz TS toparlamaz. Sağlayıcı yalnızca TS veriyor | Aynı kesinti, canlı liste içinden verilen TS'te toparlandı |
| Stremio arka planda yayını durduruyor mu? | Varsayılan ayarda hayır. "Küçültünce duraklat" ayarı var, kapalı gelir | `Player.js`, `pause_on_minimize: false` |
| Yayın kaynağı mı? | Yayın sağlam, ama hesap aynı anda **tek bağlantı** veriyor. İkinci bağlantı ilkini düşürebilir | Kayıt özeti: `max_connections = 1` |
| İkinci bağlantıyı kim açıyor? | **Henüz kesin değil.** En güçlü aday, aynı hesapla açılan diğer IPTV uygulaması. İkinci aday Stremio'nun kendisi: yayın başlayınca altyazı için aynı adrese ek istekler atıyor | Stremio'nun yerel sunucusu çalıştırıldı: tek bağlantılı uydurma sağlayıcıda bu istekler görüntüyü kesti |

Dışlanmayan üçüncü olasılık: küçültünce yalnızca **görüntünün** çizilememesi. O durumda ses sürer. Görev 1 bunları ayırır.

**Denenen çözümün sonucu** (uydurma tek bağlantılı sağlayıcı, `mpv` 0.37 ve FFmpeg 9.1): kapı yan istekleri geri çevirince yayın kesilmedi. Zorla kesilen ve 8 saniye reddedilen yayın 10–13 saniyede kendiliğinden döndü; bu sırada oynatıcı "yükleniyor" durumundaydı. İki uygulama aynı hesap için çekişince sınır devreye girdi ve Stremio çekildi.

## Kararlar

**Neden kapı?** Tek yerden üç sorunu çözer ve kullanıcı hiçbir cihazda ayar yapmaz.

| Seçenek | Neden seçilmedi |
|---|---|
| Windows'ta `mpv.conf` ile yeniden bağlanma | Yalnızca o bilgisayarı düzeltir, yan istekleri engellemez. Kapı işe yaramazsa yedek |
| Yayına `videoHash`/`videoSize` ipucu eklemek | Yan isteklerden yalnızca birini durdurur |
| Videoyu Worker'dan geçirmek | Tasarımın dışında; ücretsiz plana uygun değil |

**IPTV ayarları nerede durur?** Telefondaki kurulum sayfasında. Stremio, eklentilerin kendi ayar ekranını eklemesine izin vermiyor.

| Yer | Ne ayarlanabilir |
|---|---|
| Kurulum sayfası (telefon) | Kaynak, kategoriler, bütün BizimTV ayarları. Ana sayfa satırları dışındakiler TV'de yeniden kurulum ya da eşitleme istemez |
| Stremio'da eklentinin **Configure** düğmesi | Yalnızca kurulum sayfasını açar (zaten var) |
| Stremio'da kanalın yayın listesi | Uygulama içindeki tek seçim: aynı kanal için birden çok yayın seçeneği |
| Stremio'nun kendi ayarları | Oynatıcının ayarları (donanım hızlandırma, Windows'ta küçültünce duraklatma ve mpv ayar dosyası). Eklenti bunları değiştiremez |

**claude.ai sohbetindeki sonuçlar önce mi, sonra mı?** Önce **okundu**, düzeltmeden sonra **uygulanacak**. Kesintiyi zaten çözen hazır bir ayar çıkmadı (Görev 6). Yeni ayarlar kapı yayınlandıktan sonra eklenir: oynatmayla ilgili her ayar kapıya bağlanacak ve aynı anda iki değişiklik, hangisinin işe yaradığını gizler.

## Global Constraints

- Depo herkese açık: gerçek sağlayıcı yanıtı, sağlayıcı adı, kurulum adresi, kullanıcı adı ya da şifre yazılmaz. Uydurma değerler yalnızca `panel.example`, `kullanici`, `parola`.
- Hata iletileri ve kayıtlar adres içermez. Açılış kaydı da içermez.
- Çalışma anında dış bağımlılık yok. `src/core` Cloudflare'i içe aktarmaz.
- Kullanıcının gördüğü metinler Türkçedir. Önce başarısız test, sonra kod.
- Video Worker'dan geçmez.
- Yeniden açma aralığı 5 saniye; aynı kanal 60 saniyede en çok 6 kez açılır.
- `main`e alma: 2 saatlik deneme sürerken test geçen düzeltme sorulmadan yayınlanır; süre bitince her seferinde sorulur.

## Review Focus

- Aynı hesap başka uygulamada açıkken iki uygulama sonsuza dek birbirini kesmemeli: 60 saniyede 6 açılıştan sonra Stremio bırakır (Görev 3).
- TV oynatıcısı kendi adıyla `HEAD` ya da sınırlı `Range` isteği gönderirse geri çevrilmemeli (Görev 2).
- Uzantısı belli olmayan ya da sorgu taşıyan M3U adresi liste içine sarılmamalı, aynen yönlendirilmeli (Görev 2).
- Süresi dolan ya da reddeden hesapta oynatıcı sağlayıcıyı aralıksız yoklamamalı; aynı sınır geçerli (Görev 3 ve 4).
- "Bağlantıyı değiştir" sonrası eski kapı adresi 404 vermeli (Görev 3).

---

### Task 1: Tetikleyiciyi ayırma (kullanıcı, yaklaşık 3 dakika)

- [ ] **Step 1:** Kullanıcı bütün diğer IPTV uygulamalarını kapatır, Windows Stremio'da bir kanal açar, 1 dakika önde tutar, sonra 1 dakika küçültür.
- [ ] **Step 2:** Yayın sürüyorsa Stremio küçültülmüşken diğer IPTV uygulamasında aynı hesapla bir kanal açar. Ekran boşalınca **sesin sürüp sürmediğine** bakar.
- [ ] **Step 3: Karar**

| Gözlem | Tetikleyici | Plan |
|---|---|---|
| Yalnızca diğer uygulama açılınca kesiliyor | Tek bağlantı hakkı | Aynen uygulanır. İki uygulama aynı anda yine kullanılamaz |
| Diğer uygulama kapalıyken de kesiliyor, ses de gidiyor | Yan istek ya da sağlayıcının kesmesi | Aynen uygulanır; Görev 5'te açılış kaydı kesinleştirir |
| Görüntü gidiyor, **ses sürüyor** | Çizim sorunu, Stremio'nun kusuru | Kapı TV için yine yapılır. Windows için `mpv.conf` denemesi ve Stremio'ya hata bildirimi ayrıca planlanır |

### Task 2: Kapının kuralları (`core`)

**Files:** Create: `src/core/playback.ts`, `test/core/playback.test.ts` · Modify: `src/core/stremio.ts`, `test/core/stremio.test.ts`

**Interfaces (Produces):**
```ts
// playback.ts
export type GateFormat = Format | "akis";                 // "akis": biçimi bilinmeyen M3U adresi
export type Client = "probe" | "mpv" | "player";
export const REOPEN_STEP_MS = 5_000, REOPEN_WINDOW_MS = 60_000, REOPEN_LIMIT = 6;
export function clientOf(method: string, agent: string | null, range: string | null): Client;
export function gateFormat(url: string): GateFormat;      // yalnızca yolun uzantısına bakar
export function resumingPlaylist(path: string, now: number, closed: boolean): string;
// stremio.ts
export function streamBody(channel: Channel, source: Source, formats: Format[], gate: string): { streams: Stream[] };
export function streamTarget(channel: Channel, source: Source, format: GateFormat): string | undefined;
```

- [ ] **Step 1: Başarısız testler**

```ts
test.each([
  ["GET", null, "bytes=0-0", "probe"], ["GET", null, "bytes=0-65535", "probe"],
  ["HEAD", "node-fetch/1.0 (+https://github.com/bitinn/node-fetch)", null, "probe"],
  ["GET", "libmpv", "bytes=0-", "mpv"], ["GET", "Lavf/61.7.100", null, "mpv"],
  ["GET", "Mozilla/5.0 (SMART-TV; Linux; Tizen 9.0)", "bytes=0-1023", "player"],
  ["HEAD", "Mozilla/5.0 (SMART-TV; Linux; Tizen 9.0)", null, "player"],
  ["GET", null, "bytes=0-", "player"],
])("%s %s %s → %s", (method, agent, range, client) => expect(clientOf(method, agent, range)).toBe(client));

test.each([
  ["http://p.example/a.ts", "ts"], ["http://p.example/a.m3u8?k=1", "m3u8"],
  ["http://p.example/a?x=.ts", "akis"], ["http://p.example/kullanici/parola/7", "akis"],
])("%s → %s", (url, format) => expect(gateFormat(url)).toBe(format));

test("kendini yenileyen liste 5 saniyede bir yeni parça gösterir, kapanınca biter", () => {
  expect(resumingPlaylist("/k/yayin/x1.ts", 50_000, false)).toBe(
    "#EXTM3U\n#EXT-X-VERSION:3\n#EXT-X-TARGETDURATION:5\n#EXT-X-MEDIA-SEQUENCE:10\n" +
    "#EXT-X-DISCONTINUITY-SEQUENCE:10\n#EXTINF:5,\n/k/yayin/x1.ts?n=10\n");
  expect(resumingPlaylist("/k/yayin/x1.ts", 54_999, false)).toContain("?n=10\n");
  expect(resumingPlaylist("/k/yayin/x1.ts", 55_000, true)).toMatch(/\?n=11\n#EXT-X-ENDLIST\n$/);
});

test("yayın adresi kapıyı gösterir, şifre taşımaz", () => {
  const { streams } = streamBody({ id: "x1", name: "A" }, xtream(), ["ts", "m3u8"], "https://b.example/k");
  expect(streams.map((s) => s.url)).toEqual(["https://b.example/k/yayin/x1.m3u8", "https://b.example/k/yayin/x1.ts"]);
});
test("kapının hedefi sağlayıcının adresidir", () => {
  expect(streamTarget({ id: "x1", name: "A" }, xtream(), "ts")).toBe(liveUrl(xtream(), "x1", "ts"));
  const url = "http://p.example/k?a=1";
  expect(streamTarget({ id: "m1", name: "A", url }, { kind: "m3u", url: "http://p.example/" }, "akis")).toBe(url);
});
```
`stremio.test.ts` içindeki var olan yayın testleri yeni imzaya ve kapı adreslerine göre güncellenir.

- [ ] **Step 2:** `npx vitest run --project core` → yeni testler FAIL.
- [ ] **Step 3: Uygula.** `probe`, yalnızca kullanıcı adı boş ya da `node-fetch` olan **ve** (`HEAD` ya da üst sınırı olan `Range`) isteklerdir. Yayın açıklamaları (`HLS`, `TS`, `TS (HLS açılmazsa)`, `Yayın`) değişmez.
- [ ] **Step 4:** Aynı komut → PASS. **Step 5: Commit** `Add playback gate rules`

### Task 3: Kapının adresi ve açılış kaydı (`worker`)

**Files:** Modify: `src/worker/index.ts`, `src/worker/profile.ts`, `test/worker/{helpers,profile.test,routes.test}.ts`, tasarım belgesi

**Interfaces**
- Consumes: Görev 2'nin bütün dışa verdikleri.
- Produces:
```ts
export interface OpeningLog { at: number; channel: string; agent: string; client: Client; result: "acildi" | "yeniden" | "geri" | "durdu" }
export type Opening = { kind: "redirect"; url: string } | { kind: "playlist"; body: string } | { kind: "refused" } | { kind: "missing" };
Profile.addon(token: string, rawPath: string, origin: string): Promise<Reply>;
Profile.open(token: string, request: { id: string; format: GateFormat; client: Client; segment: boolean; agent: string }): Promise<Opening>;
Status.openings: OpeningLog[];                            // en yenisi başta, en çok 30
```

- [ ] **Step 1: Başarısız testler** (`routes.test.ts`, `visit` ve `install` ile; `mpv = { "user-agent": "libmpv" }`)

| Test | Beklenen |
|---|---|
| TV: `GET /{k}/yayin/x1.ts`, Tizen adıyla | 302, `location` sağlayıcının `.ts` adresi, `cache-control: no-store` |
| mpv: `x1.ts` | 200, `application/vnd.apple.mpegurl`, gövdede `/{k}/yayin/x1.ts?n=` |
| mpv: `x1.ts?n=5` ve `x1.m3u8` | 302 |
| Yan istek: adsız, `range: bytes=0-0` | 403, `location` yok |
| Aynı kanal mpv ile 6 kez `?n=` açılınca | Sonraki liste `#EXT-X-ENDLIST` taşır; `advance(61_000)` sonrası taşımaz; başka kanal etkilenmez |
| Bilinmeyen kanal, yanlış anahtar, `/api/adres` sonrası eski anahtar | 404 |
| `/api/durum` | `openings` yukarıdaki istekleri doğru `result` ile verir; içinde `panel.example` ve `parola` geçmez |
| `/api/sil` sonrası | `openings` boş |

- [ ] **Step 2:** `npx vitest run --project worker` → FAIL.
- [ ] **Step 3: Uygula.** Yol: `^/yayin/([xm][a-z0-9]+)\.(m3u8|ts|akis)$`. Liste yalnızca `mpv` + `ts` + `?n` yokken verilir. Açılışlar bellekte tutulur, `openings` adıyla **şifreli** `kv` kaydına yazılır (izleme geçmişi olduğu için), ilk erişimde oradan okunur. Kaydın eklenmesi `await` içermez, böylece aynı anda gelen istekler birbirini silmez. `agent` en çok 80 karakterdir. `yeniden`, aynı kanalın 60 saniye içindeki ikinci ve sonraki açılışıdır; sınır da bu kayıttan sayılır. Listenin istenmesi kaydedilmez, yalnızca parçanın (`?n=`) açılması kaydedilir; sınır dolunca `durdu` bir kez yazılır.
- [ ] **Step 4:** Aynı komut → PASS. `npm run check` → temiz.
- [ ] **Step 5:** Bu belgedeki "Kararlar" tasarımın **Yayınlar** ve **Gizlilik** bölümlerine işlenir: Stremio'ya verilen yayın adresi artık şifre taşımaz, yönlendirme yanıtı taşır.
- [ ] **Step 6: Commit** `Route playback through the gate`

### Task 4: Gerçek oynatıcıyla kesinti denemesi

**Files:** Create: `test/e2e/kopma.mjs` · Modify: `package.json` (`"kopma": "node test/e2e/kopma.mjs"`)

- [ ] **Step 1:** Betik üç şeyi başlatır: `ffmpeg` ile canlı TS üreten, tek bağlantılı, yeni bağlantı gelince eskisini kesen uydurma sağlayıcı; ona kurulu yerel Worker (`kurulum.cjs`'teki gibi); Stremio'nun `stream-lavf-o` değeriyle `mpv`. Sınamalar:
  - Doğrudan adres kesilince `mpv` `END-FILE eof` verir (hatanın kendisi; bu satır Stremio düzelince değişir).
  - Kapı adresi kesilip 8 saniye reddedilince 20 saniye içinde yeniden oynar.
  - Oynarken gelen `bytes=0-0`, `bytes=0-65535` ve `HEAD` yan istekleri sağlayıcıya hiç ulaşmaz.
  - Sağlayıcı hep reddederse en çok 6 deneme olur, sonra `END-FILE`.
- [ ] **Step 2:** `npm run kopma` → dört satır da "tamam", toplam 90 saniyenin altında. `mpv` yoksa açık bir iletiyle durur; `npm run check`e eklenmez.
- [ ] **Step 3: Commit** `Add dropped-stream test with a real player`

### Task 5: Kurulum sayfası, yayın ve gerçek cihaz denemesi

**Files:** Modify: `public/{index.html,kurulum.js,kurulum.css}`, `test/e2e/kurulum.cjs`, `docs/deneme-hesabi.md`

- [ ] **Step 1: Başarısız tarayıcı testi:** Uydurma hesap (`max_connections: "1"`) kaynak özetinde şu uyarıyı gösterir: "Bu hesap aynı anda tek yayın verir. Başka bir cihaz ya da IPTV uygulaması aynı hesabı kullanırsa buradaki yayın kesilir." Kapıya bir TV, bir mpv, bir yan istek gönderilip sayfa yenilenince **Son açılışlar** bölümünde üç satır çıkar.
- [ ] **Step 2:** `npm run e2e` → FAIL. **Step 3: Uygula.** Satır: saat, kanal, cihaz (`TV`: Tizen/SMART-TV/Samsung, `Bilgisayar`: mpv, `Stremio yan isteği`: probe, `Diğer`), sonuç (`Açıldı`, `Yeniden bağlandı`, `Geri çevrildi`, `Çok sık kesildi, bırakıldı`). Cihaz adının tamamı satırın altında küçük yazıyla durur. Kayıt boşsa bölüm gizlidir.
- [ ] **Step 4:** `npm run e2e` ve `npm run check` → PASS. **Step 5: Commit** `Show recent openings on the setup page`
- [ ] **Step 6:** Pull request açılır ve yayınlanır (izin: Global Constraints).
- [ ] **Step 7: Kullanıcı dener.** Kanaldan çıkıp yeniden girmek yeter, kurulum gerekmez.
  - Windows: Görev 1'deki adımlar. Diğer uygulama kapatılınca görüntü kendiliğinden döner.
  - TV: 5 kanal açılır, biri 20 dakika izlenir. TS açılmazsa **Son açılışlar**'daki cihaz adı kuralı düzeltmek için kullanılır.
  - TV'de kesilme görülürse kendini yenileyen liste TV'ye ikinci yayın seçeneği olarak denenir; doğrudan varsayılan yapılmaz.
  - Deneme hesabı bittiyse Windows ve TV denemesi `bizimtv-prova` ile yapılır; uzun izleme gerçek hesaba kalır.

### Task 6: claude.ai sohbetindeki sonuçlar (değerlendirildi)

Kullanıcı son yanıtı yapıştırdı. Liste, oynatıcısı kendisine ait bir Tizen uygulaması için yazılmış. BizimTV'de oynatıcı Stremio'nundur; bu yüzden maddeler dörde ayrılır.

| Durum | Maddeler |
|---|---|
| **Bu planla geliyor** | Donma/kesilme sonrası yeniden bağlanma (Windows, sabit değerlerle) · tek bağlantı koruması · tanılama ("Son açılışlar") · yayın adresinde şifre bulunmaması |
| **Zaten var** | TS/HLS yedeği (ikisi de listelenir) · kategori gizleme ve satır sırası · şimdiki/sonraki program · yetişkin kategorilerin kapalı gelmesi · ayarların bütün TV'lerde ortak olması · codec sınırını TV'nin yönetmesi |
| **Ayar olarak eklenir** (Görev 7) | Yayın biçimi sırası · program saatini kaydırma |
| **Stremio'nun kendi ayarı** | Ses ve altyazı dili (birinci, ikinci) · altyazı boyutu, rengi, arka planı |
| **Eklentiyle yapılamaz** | Buffer süreleri ve zaman aşımı · zap gecikmesi · performans profili · kumanda tuşları · açılış ekranı · PIN · görüntü oranı · HLS kalite sınırı · oynatıcının User-Agent'ı |
| **Sonraya** | Birden çok hesap ve yedek sunucu · aynı kanalın FHD/4K sürümlerini tek sayfada toplama |

**Sonuç:** Kesintiyi çözen hazır bir ayar yok. Listenin "en kritik" dediği madde (donma algılama ve yeniden bağlanma) kapının yaptığı iştir; plan değişmedi. Donma, bağlantı kesilmeden olursa kapı bunu göremez.

### Task 7: Kurulum sayfasında "Oynatma" bölümü

Görev 5 yayınlanıp denendikten sonra yapılır.

**Files:** Modify: `src/core/{types,stremio}.ts`, `src/worker/{index,profile}.ts`, `public/{index.html,kurulum.js}`; testleri

**Interfaces (Produces):**
```ts
export interface Settings { order: "hls" | "ts"; guideShiftMin: number }   // varsayılan: { order: "hls", guideShiftMin: 0 }
Profile.setSettings(input: unknown): Promise<{ ok: true } | { error: "invalid_input" }>;   // POST /api/ayarlar
Status.settings: Settings;
```

- [ ] **Step 1: Başarısız testler:** `order: "ts"` iken iki biçimli hesapta yayınlar `["TS", "HLS"]` sırasındadır. `guideShiftMin: 60` iken kanal sayfasındaki saatler bir saat ileridedir ve "Şimdi" kaydırılmış saate göre seçilir. `guideShiftMin` −720…720 dışında, 30'un katı değil ya da sayı değilse, `order` bilinmiyorsa `invalid_input` döner ve eski değer kalır. Kaynak değişince ayarlar korunur, "Her şeyi sil" sıfırlar.
- [ ] **Step 2:** `npx vitest run` → FAIL. **Step 3: Uygula.** Ayarlar şifreli `kv` kaydında `settings` adıyla durur. Sayfa kaydeder kaydetmez geçerlidir, TV'de eşitleme gerekmez. Hesap tek biçim veriyorsa biçim seçimi kapalıdır ve "Sağlayıcınız yalnızca TS veriyor" yazar.
- [ ] **Step 4:** `npm run check` ve `npm run e2e` → PASS. **Step 5: Commit** `Add playback settings`

**Uygularken alınan kararlar:**

- Saat kaydırılmışsa sağlayıcının tam rehberi (`get_simple_data_table`) okunur. Kısa rehber sağlayıcının "şimdi"sinden başladığı için, ileri kaydırınca süren program onun dışında kalırdı. Tam rehber yoksa kısa rehbere dönülür. Bedeli: o sağlayıcıda ileri kaydırınca "Şimdi" boş kalabilir. Tam rehber gerçek sağlayıcıda denenmedi.
- Bölüm yalnızca Xtream kaynağında görünür; M3U'da tek adres vardır, program bilgisi yoktur.
- Ayar yazılırken kaynak değişir ya da her şey silinirse ayar yazılmaz, sayfa yeniden denemeyi söyler.

## Sonraki iş

Film ve dizi: `docs/superpowers/specs/2026-12-26-film-dizi-design.md`. Oynatma kapıya dayandığı için bu plandan sonra gelir; onaylanınca kendi planı yazılır.
