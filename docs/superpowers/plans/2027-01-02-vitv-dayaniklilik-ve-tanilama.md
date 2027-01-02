# ViTV uygulaması, 5. dilim (dayanıklılık ve tanılama) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Durum:** kullanıcı onayladı (2027-01-02). Görev 1–7 ve 8. görevin 1. adımı (iki bağımsız denetim) yapıldı; TV denemesi (8. görev, 2–4. adım) kullanıcının onayını bekler.

**Goal:** Bir şey ters gidince ne olduğu TV'den okunsun, uygulama boş ekranda kalmasın, günlerce açık kalınca ağırlaşmasın; ilk sürümden önce kapanması gereken küçük kusurlar kapansın.

**Architecture:** Sorunlar tek bir küçük günlükte (`journal.ts`) toplanır: yalnızca yer, kod ve saat. Oynatıcı, açık yayının teknik bilgisini süzerek verir. Tanılama ekranı bu ikisini ve isteğe bağlı program bilgisi sınamasını gösterir. İnternet kesintisi, arka plan ve yeniden bağlanma 2. ve 3. dilimde yapıldı ve TV'de denendi; burada yeniden yazılmaz, yalnızca günlüğe bağlanır.

**Tech Stack:** 4. dilimdeki gibi: TypeScript 7, esbuild, Vitest 5, Playwright + Chromium 120. Yeni bağımlılık ve yeni izin yok. Sunucu değişmez.

**Spec:** `docs/superpowers/specs/2026-12-27-vitv-design.md` ("Hata ve boş durumlar", "Başarım hedefleri", "Tamamlanmış sayılması için"), `docs/tizen-uygulamasi-ozellikler.md` 1. bölüm ("Oynatma", "Ayar olmayan kurallar"), `docs/samsung/5-uygulama-gelistirme/` içinde `avplay-api.md` ve `productinfo-api.md`.

## Global Constraints

- Depo herkese açık: sunucu adresi, sağlayıcı adı, gerçek hesap, kişi adı, DUID, TV'nin adresi yazılmaz. Uydurma değerler yalnızca `panel.example`, `kullanici`, `parola`; profil adları "Ayşe", "Ali", "Deniz".
- Tanılamada ve günlükte kanal, film, kategori ve program adı, adres, kullanıcı adı ve DUID bulunmaz. Yalnızca kod yazılır; AVPlay'in hata iletisi alınmaz.
- Günlük TV'de, kasada durur; yedeğe girmez. "Her şeyi sil" onu da siler.
- `getDuid`, `getMac`, `getIp`, `getWiFiSsid` çağrılmaz. `config.xml`'e izin eklenmez.
- Ekranda tam bir odak vardır. Kullanıcının gördüğü metin Türkçedir. Her işe yön tuşları, OK ve Geri ile ulaşılır.
- En düşük sürüm Tizen 9.0 (Chromium 120). `src/worker` değişmez. Çalışma anında dış paket yok.
- `main`'e almadan ve TV'ye kurmadan önce kullanıcıya sorulur. Kurulumdan önce sürüm artırılır (0.5.0).
- Önce başarısız test, sonra kod.

## Kararlar (kullanıcı onayladı, 2027-01-02)

1. **Tanılama, Ayarlar'da "Hakkında"nın altında ayrı bir satırdır.** Gösterdikleri: ViTV sürümü, TV modeli ve yazılımı; son yayının biçimi, çözünürlüğü, görüntü ve ses türü; boş bellek; son 20 olay, kodu ve saatiyle.
2. **"Program bilgisini sına" düğmesi** en çok 5 kanalı sorar (önce favoriler, sonra son izlenenler, sonra ilk kategori) ve sonucu cümleyle yazar. Kendiliğinden çalışmaz.
3. **Beklenmeyen bir hatada** ekran boş kalmaz: "ViTV bir sorunla karşılaştı", hata kodu ve "Yeniden başlat" görünür. Uygulama çalışmayı sürdürebiliyorsa bu ekran çıkmaz, hata yalnızca günlüğe düşer.
4. **Şimdi kapanan ertelenmişler:** yeni bölümü gelen dizi "devam et"e döner; bölümleri boş gelen dizi yeniden sorulur; geçici kalkan kategori elle sıradaki yerini korur; profil seçilmeden kırmızı tuş kategori sayfasında da işlemez; öteki TV'den kapatılan yetişkin içeriğin açık ekranı kapanır; gösterilen kategorinin gizleme izi 90 gün sonra düşer; kanal listesi kaydının toplam boyu sınırlanır.
5. **Ertelenmiş kalanlar:** süresi bilinmeyen filmin izlendi sayılmaması; hiç sarılamayan dosyanın yerinin silinmesi; logoların önbellekte düz durması; görsel adreslerinin süzülmemesi; `/iptv` sayfasının küçük kusurları. Kabul aşamasında kullanıcıyı rahatsız eden olursa alınır.

## Dosyalar

| Dosya | İş |
|---|---|
| `tv/src/journal.ts` (yeni) | Son 20 olay. Kodu süzer, art arda aynısını birleştirir |
| `tv/src/screens/diagnosis.ts` (yeni) | Tanılama ekranı |
| `tv/src/screens/crash.ts` (yeni) | Beklenmeyen hata ekranı |
| `tv/src/platform.ts`, `player.ts`, `comeback.ts`, `broadcast.ts`, `film.ts` | Yazılım sürümü, bellek, yayının teknik bilgisi, sorunun bildirilmesi |
| `tv/src/guide.ts` | Program bilgisi sınaması |
| `tv/src/library.ts`, `viewer.ts`, `merge.ts`, `profiles.ts`, `app.ts`, `screens/shelves.ts`, `search.ts`, `settings.ts` | Günlüğe bağlama, ertelenmişler |

## Review Focus

1. **Hata iletisi adres taşır** (AVPlay, `fetch` ya da JavaScript hatası) → günlükte ve ekranda yalnızca izin verilen biçimde kod görünür (Görev 1, 5).
2. **Yayın günlerce dakikada bir kopar** → günlük 20 satırı aşmaz, kasa her kopuşta yazılmaz, eski farklı olaylar aynı olayın yinelenmesiyle silinmez (Görev 1).
3. **Açılışta kasa, depo ya da kayıt bozuk** → kullanıcı ne olduğunu görür ve yeniden başlatabilir; yeniden başlatma döngüye girmez (Görev 5).
4. **Sınama sürerken ekrandan çıkılır, hesap değişir ya da internet yoktur** → geç gelen sonuç başka ekrana yazılmaz, "internet yok" sağlayıcının suçu gibi gösterilmez (Görev 3).
5. **Uzun akşam:** 200 kanal geçişi, 50 film, 30 dakikalık raf gezinmesi → sayfadaki öğe, resim ve zamanlayıcı sayısı artmaz (Görev 6).

## Yeni oturum için notlar

Önceki planın "Yeni oturum için notlar" bölümü geçerlidir (`docs/superpowers/plans/2027-01-02-vitv-kategori-ve-ayarlar.md`). Ek olarak: dört denemeden çoğunu yan yana koşturma, makine dolunca süre ölçen denemeler düşer; `setting(one, "<satır>")`, `seek`, `choosing`, `groupRows`, `undoShown` yardımcıları hazırdır.

---

Her görevin adımları aynı sırayladır: **(1)** testleri yaz, **(2)** koş, adı geçen eksik yüzünden başarısız olduğunu gör, **(3)** kodu yaz, **(4)** koş, geçtiğini gör, **(5)** dört denemeyi yan yana koş, commit, dala gönder.

### Task 1: Günlük

**Files:** Create `tv/src/journal.ts`, `tv/test/journal.test.ts`. Modify `comeback.ts`, `broadcast.ts`, `film.ts`, `vault.ts` (`gunluk` kaydı), `app.ts`, `tv/test/broadcast.test.ts`, `film.test.ts`.

**Interfaces — Produces:**

```ts
export type Where = "canli" | "film" | "liste" | "arsiv" | "program" | "yedek" | "uygulama";
export interface Happening { at: number; where: Where; code: string; /** Art arda kaç kez; 1 ise yoktur. */ times?: number }
/** /^[A-Za-z0-9_.-]{1,40}$/ değilse "BILINMIYOR". */
export function plainCode(raw: unknown): string;
export class Journal {
  constructor(saved: unknown, deps: { now(): number; save(all: Happening[]): void });
  add(where: Where, raw: unknown): void;
  /** Yeniden eskiye, en çok 20. */
  get all(): readonly Happening[];
}
// Broadcast ve Film deps'ine: onTrouble(code: string): void — her kopuşta ve durmada bir kez
```

- [ ] **Testler, `Journal`:** 25 olaydan en yeni 20'si kalır; aynı yer ve kod art arda gelirse satır artmaz, `times` ve `at` değişir; araya başkası girerse yeni satır açılır (Review Focus 2). `plainCode("http://panel.example/live/kullanici/parola/1.ts")`, `plainCode("")`, `plainCode({})` ve 41 harflik kod "BILINMIYOR" verir (Review Focus 1). Bozuk kayıt (`"x"`, `[{at:"dün"}]`, 10.000 satır) sağlam satırlarıyla okunur.
- [ ] **Testler, kayıt:** `save` ilk olayda hemen, sonra en sık 30 saniyede bir çağrılır; son değişiklik kaybolmaz.
- [ ] **Testler, `Broadcast` ve `Film`:** kopunca `onTrouble("PLAYER_ERROR_CONNECTION_FAILED")`, donunca `onTrouble("STALLED")` bir kez; internet yokken beklemenin her saniyesi olay üretmez.
- [ ] **Uygulama:** kanal listesi (`library.problem`), film ve dizi listesi, yedeğin reddi ve program isteğinin hatası da günlüğe düşer.
- [ ] Commit `Keep a short journal of what went wrong`

### Task 2: Yayının teknik bilgisi

**Files:** Modify `tv/src/player.ts`, `broadcast.ts`, `film.ts`, `platform.ts`, `tv/test/player.test.ts`, `platform.test.ts`, `fake-avplay.ts`, `sahte-tv.js`.

**Interfaces — Produces:**

```ts
// player.ts; yalnızca oynarken. Okunamayan alan bulunmaz
export interface StreamFacts { width?: number; height?: number; video?: string; audio?: string; channels?: number }
facts(): StreamFacts;              // Player, Broadcast ve Film
// platform.ts
firmware(): string;                // productinfo.getFirmware(); okunamazsa ""
freeMemoryMb(): number | undefined; // tizen.systeminfo.getAvailableMemory()
```

- [ ] **Testler:** `extra_info` `{"fourCC":"H264","Width":"1920","Height":"1080"}` → `{ width: 1920, height: 1080, video: "H264" }`; ses `{"fourCC":"AACL","channels":"2"}` → `audio: "AACL", channels: 2`. Bozuk JSON, HTML içeren `fourCC`, 12 harften uzun değer, eksi sayı ve hata fırlatan `getCurrentStreamInfo` alanı boş bırakır. Yayın kapalıyken `{}`.
- [ ] `trial.ts` içindeki `audioOf` ve `freeMemory` bunları kullanır; ikinci kopya kalmaz.
- [ ] Commit `Read the resolution and codecs of the open stream`

### Task 3: Program bilgisi sınaması

**Files:** Modify `tv/src/guide.ts`, `tv/test/guide.test.ts`.

**Interfaces — Produces:**

```ts
export interface GuideCheck {
  asked: number;
  /** Süren programı gelen kanal. */
  current: number;
  /** Programı gelen ama süreni olmayan: saatler kaymış. */
  shifted: number;
  empty: number;
  /** İstek başarısız; kodları günlüğe de düşer. */
  failed: number;
}
/** Sırayla sorar, önbelleği kullanmaz ve değiştirmez. Hesap değişirse `undefined`. */
check(source: Source, channels: readonly Channel[]): Promise<GuideCheck | undefined>;
export function checkText(result: GuideCheck, kind: Source["kind"]): string;
```

- [ ] **Testler, `check`:** beş kanalda birer hâl (süren, kaymış, boş, 500, bozuk yanıt) sayılara doğru düşer; kısa rehber boşsa tam rehbere (`get_simple_data_table`) de bakılır; en çok 5 kanal sorulur; `clear()`'den sonra gelen yanıt `undefined` verir (Review Focus 4).
- [ ] **Testler, `checkText`:** süren varsa "Program bilgisi geliyor."; hepsi kaymışsa "Programlar geliyor ama saatleri tutmuyor. Ayarlar > Program saati'nden kaydırın."; hepsi boşsa "Sağlayıcınız sorulan 5 kanal için program bilgisi vermiyor."; hepsi başarısızsa "Program bilgisi okunamadı. Nedeni olaylarda yazar."; karışıksa süren kanal sayısı yazar; M3U'da "M3U listesinde program bilgisi yoktur."
- [ ] Commit `Check whether the provider sends programme data`

### Task 4: Tanılama ekranı

**Files:** Create `tv/src/screens/diagnosis.ts`. Modify `settings.ts`, `app.ts`, `app.css`, `tv/test/tarayici/uygulama.cjs`.

**Interfaces — Consumes:** `Journal.all`, `facts()`, `firmware()`, `freeMemoryMb()`, `Guide.check`, `checkText`. **Produces:** `diagnosisScreen(deps): Screen & { update(): void }`.

- [ ] **Satırlar:** üstte sürüm, "QE55U8000F · <yazılım>", boş bellek; "Son yayın: TS · 1920×1080 · H264 · AACL 2 kanal" (açılmadıysa "Bu açılışta yayın açılmadı"); "Program bilgisini sına" düğmesi ve sonucu; altında olaylar: "2 Ocak 20:15 · Canlı yayın · PLAYER_ERROR_CONNECTION_FAILED · 3 kez". Olay yoksa "Kayıtlı sorun yok". Uzun liste yukarı ve aşağıyla gezilir; ilk odak sınama düğmesindedir.
- [ ] **İnternet yokken** sınama istek atmaz, "İnternet bağlantısı yok" yazar (Review Focus 4). Sürerken düğme "Sınanıyor" olur, yeniden basmak ikinci istek atmaz. Çıkınca sonucu yazmaz.
- [ ] **Tarayıcı testi:** kanal açılır, koparılır, liste okunamaz; ekranda doğru satırlar, doğru sayı ve tek odak vardır. Ekranın metninde kanal adı, adres, `kullanici`, `parola` ve DUID yoktur. Uygulama yeniden açılınca olaylar durur; "Her şeyi sil"den sonra yoktur; yedeğe giden istekte günlük yoktur.
- [ ] Commit `Show a diagnosis screen in settings`

### Task 5: Beklenmeyen hata

**Files:** Create `tv/src/screens/crash.ts`. Modify `app.ts`, `tv/test/tarayici/uygulama.cjs`.

- [ ] **Davranış:** `error` ve `unhandledrejection` günlüğe yalnızca `plainCode(error.name)` ile düşer. Açılış (`main`) tamamlanamazsa ya da ekranda hiç odak kalmazsa Karar 3'teki ekran gelir; "Yeniden başlat" sayfayı yeniden yükler. Bir dakika içinde ikinci kez gelirse yanında "Kayıtları sil ve yeniden başlat" da görünür ve onay ister (Review Focus 3); sunucudaki yedeğe dokunmadığını yazar.
- [ ] **Tarayıcı testi:** açılışta hata fırlatan bir kayıtla ekran gelir, odak "Yeniden başlat"tadır, hata iletisindeki adres görünmez; yayın sürerken arkada oluşan bir hata yayını kesmez ve ekranı değiştirmez; ikinci açılışta silme seçeneği çıkar ve çalışır.
- [ ] Commit `Explain an unexpected error instead of a blank screen`

### Task 6: Uzun kullanım

**Files:** Modify `tv/src/library.ts`, `tv/test/library.test.ts`, `tv/test/tarayici/uygulama.cjs`; sızıntı çıkarsa ilgili dosya.

- [ ] **Kanal listesi kaydı** da film kaydı gibi 10.000.000 karakterle sınırlanır: önce logolar, sonra kanallar düşer. Test: 100.000 kanal ve 2.000 harflik logo adresleriyle kayıt 11.000.000 karakteri aşmaz; 20.000 kanallık olağan liste değişmez.
- [ ] **Tarayıcı testi `longEvening` (Review Focus 5):** `buyuk-arsiv` ile 200 kanal geçişi, 50 film açıp kapatma, 20 kez profil değiştirme, raflarda 2.000 adım. Öncesi ve sonrasında, çöp toplandıktan sonra (`Performance.getMetrics`): `Nodes` en çok %20, `JSEventListeners` en çok 10, `JSHeapUsedSize` en çok 20 MB artar; açık zamanlayıcı sayısı aynıdır. Deneme bir dakikayı aşmaz ve sayıları yazdırır.
- [ ] Bulunan her sızıntı önce onu gösteren küçük bir testle düzeltilir.
- [ ] Commit `Stay light after a long evening`

### Task 7: Ertelenmişler

**Files:** Modify `viewer.ts`, `library.ts`, `merge.ts`, `app.ts`, `screens/shelves.ts`, `screens/search.ts` ve testleri.

- [ ] **Yeni bölüm:** son bölümü biten dizinin listedeki `added` anı (sağlayıcıdan saniye olarak gelir, `at` milisaniyedir) kaydın `at`'inden yeniyse dizi "devam et"e döner; OK sıradaki bölümü, yoksa ayrıntıyı açar. Yeni değilse bugünkü gibi durmaz.
- [ ] **Boş gelen dizi:** bölümü olmayan ayrıntı saklanmaz; yeniden açınca yeniden sorulur.
- [ ] **Elle sıra:** taşıma yazılırken, kayıtta olup bugünkü listede olmayan kimlikler önündeki tanıdık kimliğin ardında korunur. Test: `d c b a` sırası, `d` yokken `a` taşınınca ve `d` dönünce `d` başta kalır.
- [ ] **Kırmızı tuş:** profil seçilmemişken kategori sayfasında da işlemez; "gizlendi" yazmaz.
- [ ] **Yetişkin:** yedekten kapatılınca açık arama sonuçları silinir; ayrıntı, kategori sayfası ya da arama görünüyorsa ana sayfaya dönülür. Yetişkin açılınca ya da başka ayar değişince ekran değişmez.
- [ ] **Gizleme izi:** değeri `null` olan `hide-*` kaydı 90 gün sonra düşer; `true` olan düşmez. Birleştirme iki yönde aynı sonucu verir.
- [ ] Commit `Close the small faults left from earlier slices`

### Task 8: Denetim ve TV'de deneme

**Files:** Modify `docs/vitv-yol-haritasi.md`, `docs/superpowers/specs/2026-12-27-vitv-design.md`, `tv/uygulama/config.xml` (0.5.0).

- [ ] **Step 1: Bağımsız kod ve güvenlik denetimi** (`superpowers:requesting-code-review`). Önemli bulgular önce başarısız testle üretilip düzeltilir.
- [ ] **Step 2: TV'ye kurma, kullanıcıya sorulur** (`tvde-dene`).
- [ ] **Step 3: TV'de bakılacaklar:** "Program bilgisini sına"nın yazdığı cümle; bir akşam izledikten sonra olaylar ve boş bellek; modemi kapatıp açınca yayının dönmesi ve olayın yazılması; Ana Ekran'dan dönüş; gizlenen kategorilerin yedekten geri gelmesi (4. dilimden kalan).
- [ ] **Step 4: Sonuç** yol haritasına, 1–4. kararlar tasarım belgesine yazılır. Ardından 5. aşama (kabul): kullanıcı birkaç gün gerçek hesabıyla kullanır.

## Bu dilimde bitti sayılması için

- Program bilgisinin neden gelmediği TV'den tek düğmeyle öğrenilir.
- Bir sorun olduğunda kullanıcı ekrandaki kodu okuyabilir; kodda ve ekranda hesap bilgisi yoktur.
- Uygulama hiçbir durumda odaksız ya da boş bir ekranda kalmaz.
- Uzun kullanım denemesi sınırların içindedir.
- 1–4. dilimin ve eklentinin testleri bozulmaz.

## Uygularken verilen kararlar

| Karar | Neden | Yanlışsa |
|---|---|---|
| Kodda noktaya izin yok | "panel.example" ve IP adresi de kod sayılırdı | Noktalı bir kod "BILINMIYOR" yazar |
| 20 satır dolunca önce yinelenen olayın eskisi düşer | Dönüşümlü iki hata, eski farklı olayları silmesin | Yinelenenlerin eski saatleri görünmez |
| Film ve dizi listesinin kodu "film_okunamadi", "dizi_okunamadi", "film_dizi_okunamadi" | Ortak çekirdek nedenini vermiyor, eklentiye dokunulmadı | Nedeni ayrıntılı yazmaz |
| Kısa rehber boşsa tam rehbere de bakılır | Yoksa sınama "geliyor" derken ekranda program görünmezdi | Programı olmayan kanal için 10 dakikada bir ek istek |
| Sınamaya "program_bicimi", "bugünü kapsamıyor", "Sınanacak kanal yok", "Sınama yarım kaldı" ve karışık sonuç cümlesi eklendi | "Sağlayıcı vermiyor" ya da "saati kaydırın" yanlış yönlendirirdi | Cümle fazla ayrıntılı gelir |
| Hiçbir kanal okunamadıysa ViTV'nin sunucusu da yoklanır | İnternet yokken sağlayıcı suçlanmasın | — |
| Yeniden başlatma anı `sessionStorage`'da durur, yalnızca saattir | Çöken uygulamada kasaya güvenilmez | Uygulama kapatılıp açılırsa silme seçeneği bir yeniden başlatma daha ister |
| Açılış 20 saniyede bitmezse hata ekranı; TV'nin uygulamayı durdurduğu süre sayılmaz | Yanıt vermeyen depoda boş ekranda kalınırdı | Çok yavaş açılışta gereksiz çıkar |
| Odak kaybolunca önce ana sayfaya dönülür, hata ekranı son çaredir | Denetim, sağlam ekranlarda da çıktığını gösterdi | Kullanıcı kendini bir kez ana sayfada bulur |
| Kanal listesinin sınırı yalnızca kayda uygulanır | Büyük listede kanal kaybolmasın | Çok büyük listede, yenilenene kadar sondaki kanallar eksik görünür |
| Yenilenen ama yeni bölümü olmayan dizi, sayfası açılınca "devam et"ten yine çıkar | Sağlayıcı tarihi sık değiştirirse raf biten dizilerle dolmasın | Kullanıcı diziyi raflarda arar |
| Yetişkinler kapanınca arama alanındaki yazı da silinir | Boş sonuçla "Bulunamadı" yazardı | Yazı yeniden yazılır |
| Okunamayan tek kayıt silinmez, yenisi üstüne yazılır | Hata geçici olabilir | — |

**Denetimlerden ertelenen:** görüntü ve ses türünde noktaya izin var ("mp4a.40.2" gibi kodlar için); değer TV'nin kendi çözücüsünden gelir. Hata ekranında Geri bir şey yapmaz, Ana Ekran tuşu çalışır.
