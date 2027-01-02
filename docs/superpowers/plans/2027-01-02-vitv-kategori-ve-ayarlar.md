# ViTV uygulaması, 4. dilim 2. bölüm (kategoriler ve ayarlar) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Durum:** kullanıcı onayladı (2027-01-02). Yeni bir oturumda `superpowers:executing-plans` ile, görevler sırayla yapılır; sonunda iki bağımsız denetim vardır.

**Goal:** Herkes kendi profilinde kategorileri gizlesin, sıralasın ve yetişkin kategorilerini isterse açsın; yayın tamponu, program saati, listeyi yenileme ve Hakkında Ayarlar'a gelsin.

**Architecture:** Gizleme ve sıra, profilin yedeklenen `prefs` kaydında durur; saf bir modül (`layout.ts`) sağlayıcının listesini bu kayda göre görünen ve gizli diye ayırır. `Library` artık yalnızca yetişkinliğe değil `Layout`'a bakar; ekranlar, arama ve CH bugünkü gibi `Library`'nin görünen listesini okur. Renkli tuşlar hızlı yoldur, aynı işlerin hepsi Ayarlar > Kategoriler'de de vardır.

**Tech Stack:** 4. dilimin 1. bölümündeki gibi: TypeScript 7, esbuild, Vitest 5, Playwright + Chromium 120. Yeni bağımlılık yok. Sunucu değişmez.

**Spec:** `docs/superpowers/specs/2026-12-27-vitv-design.md` ("Ekranlar ve gezinme", "Yetişkin kategorileri", "Oynatma", "Listeler"), `docs/tizen-uygulamasi-ozellikler.md` 1. bölüm ("Canlı TV", "Renkli tuşlar", "İzleyen profili").

## Global Constraints

- Depo herkese açık: sunucu adresi, sağlayıcı adı, gerçek hesap, kişi adı, DUID, TV'nin adresi yazılmaz. Uydurma değerler yalnızca `panel.example`, `kullanici`, `parola`; profil adları "Ayşe", "Ali", "Deniz".
- Profile özel: gizlenen kategoriler, sıraları, yetişkin seçimi. Ortak: tampon, program saati.
- Yeni alanlar yalnızca `prefs` içinde, her biri kendi `at`'iyle yazılır. Üst düzeye alan eklenmez ve `VERSION` artmaz: eski sürüm tanımadığı `prefs` anahtarını korur, üst düzey alanı ise geri çevirebilir.
- Hiçbir iş aynı renkli tuşa art arda basmayı gerektirmez ve renkli tuşu olmayan kumandayla da yapılır.
- Kanal numarası sağlayıcının tam listesindeki sıradır; gizleyince ve sıralayınca değişmez.
- Ekranda tam bir odak vardır. Kullanıcının gördüğü metin Türkçedir. Hata yalnızca koduyla anılır.
- En düşük sürüm Tizen 9.0 (Chromium 120); "Since : 10.0" yazan API kullanılmaz. Çalışma anında dış paket yok. `src/worker` değişmez.
- `main`'e almadan, başka dala göndermeden ve TV'ye kurmadan önce kullanıcıya sorulur.
- Önce başarısız test, sonra kod.

## Kararlar

1. **Gizlenen kategorideki favoriler ve yarım kalanlar görünmeye devam eder** (kullanıcı onayladı, 2027-01-02). Kişi onları kendisi seçmiştir; gizlemek yalnızca listeleri sadeleştirir. Aramada, raflarda, "Yeni filmler"de, "Son izlenenler"de ve kategorinin kendisinde çıkmazlar. Yetişkin kategorisi kapalıyken hiçbir yerde çıkmaz; bu değişmez.
2. **Sıralama kategorileri sıralar, kanalları değil.** Üç kip: sağlayıcının sırası, ada göre, elle. Elle dizilen sıra, kip değişince silinmez.
3. **Sağlayıcının sonradan eklediği kategori** sırada kendinden önceki tanıdık kategorinin ardına girer ve görünür.
4. **Kırmızı tuştan sonra "Geri al"** altta 8 saniye görünür ve odak ondadır: OK geri alır, yön tuşu ya da Geri kapatır ve olağan işini yapar.
5. **Yeşil tuş** seçenek listesini açar; "yukarı taşı" ve "aşağı taşı" listeyi kapatmaz, arkadaki sıra hemen değişir.
6. **Ayarlar tek liste kalır**; satırlar bölümlere göre dizilir, bölümün adı sağdaki açıklamanın üstünde yazar.
7. **Tanılama 5. dilimdedir.** Hakkında yalnızca sürümü, TV modelini ve yazı tiplerinin lisansını yazar.

## Dosyalar

| Dosya | İş |
|---|---|
| `tv/src/layout.ts` (yeni) | Görünen ve gizli kategoriler, sıra, taşıma. Veri alır, veri döndürür |
| `tv/src/screens/groups.ts` (yeni) | Ayarlar > Kategoriler |
| `tv/src/screens/undo.ts` (yeni) | "… gizlendi · Geri al" şeridi |
| `tv/src/profiles.ts`, `merge.ts`, `types.ts` | Yeni kayıtlar ve denetimleri |
| `tv/src/library.ts`, `viewer.ts`, `app.ts` | Görünen listeyi `Layout`'tan alma |
| `tv/src/guide.ts`, `broadcast.ts`, `film.ts` | Program saati, tampon |
| `tv/src/screens/live.ts`, `shelves.ts`, `category.ts`, `home.ts`, `menu.ts`, `settings.ts` | Kırmızı ve yeşil tuş, boş hâller, yeni satırlar |
| `public/index.html`, `public/kurulum.js` | ViTV sayfasına bağlantı ve not |

## Review Focus

1. **Bütün kategoriler gizlenir** → ana sayfa ve menü boş kalmaz; "Bütün kategoriler gizli" ve oraya götüren düğme görünür, favoriler açılır (Görev 2, 4).
2. **Yayın arkada oynarken o kanalın kategorisi gizlenir** → yayın kesilmez, CH ve "Kanal listesi" çalışır, odak kaybolmaz (Görev 3).
3. **Sağlayıcı kategorinin adını değiştirir ya da kategoriyi kaldırır** → elle dizilen sıra bozulmaz, yeni adlı kategori yerinde görünür, eski kayıt hata vermez (Görev 1).
4. **İki TV'de ayrı kategoriler gizlenir** → birleşince ikisi de gizlidir; birinde açılan ötekinde de açılır (Görev 1).
5. **500 kategori, 20.000 kanal ve büyük arşivde gizle, geri al, taşı** → TV'de tuşa takılmaz; yalnızca değişen bölüm yeniden kurulur (Görev 2).

## Yeni oturum için notlar

- Başlarken `npm ci`. Her görev şu dördü yan yana koşularak biter (yaklaşık 35 saniye), sonra commit edilip dala gönderilir:

  ```bash
  npm run check & node tv/test/tarayici/cekirdek.cjs & E2E_PARCA=1/2 node tv/test/tarayici/uygulama.cjs & E2E_PARCA=2/2 node tv/test/tarayici/uygulama.cjs & wait
  ```

- Tek deneme: `node tv/test/tarayici/uygulama.cjs <ad>`; görüntü için `E2E_SHOTS=<klasör>`. Hazır yardımcılar: `atHome`, `toLive`, `archived`, `tab`, `setting`, `toPeople`, `addPerson`, `saved`. Yedeği gerçek sunucuyla kullanan denemeler `newTv(out, { backup: true })` ister ve sırayla koşan listeye eklenir (`chosen(restoring, …)`).
- Uydurma sağlayıcıda yetişkin kategorisi ve rafı vardır ("Gece Filmi" o raftadır); `buyuk-arsiv` 20.000 kanal ve 6.000 film, dizi verir, `arsivsiz` film vermez, `apisiz` M3U'dur.
- Görünüm değişince Chromium görüntüleri kullanıcıya gönderilir.

---

Her görevin adımları aynı sırayladır ve aşağıda yalnızca testler ile kararlar yazar: **(1)** testleri yaz, **(2)** koş, adı geçen eksik yüzünden başarısız olduğunu gör, **(3)** kodu yaz, **(4)** koş, geçtiğini gör, **(5)** dört denemeyi yan yana koş, commit, dala gönder.

### Task 1: Gizleme ve sıra

**Files:** Create `tv/src/layout.ts`, `tv/test/layout.test.ts`. Modify `tv/src/types.ts`, `profiles.ts`, `merge.ts`, `tv/test/profiles.test.ts`, `merge.test.ts`.

**Interfaces — Produces:**

```ts
// types.ts
export type Section = "live" | "movie" | "series";
export type SortMode = "provider" | "name" | "manual";
// TvSettings'e: adult?: boolean (profile özel); buffer?: number; shift?: number (ortak, dakika)
// layout.ts
export interface Layout {
  adult: boolean;
  /** Gizlenen kategorilerin kimlikleri; canlı, film ve dizi kimlikleri zaten ayrıdır. */
  hidden: ReadonlySet<string>;
  sort: Readonly<Record<Section, SortMode>>;
  manual: Readonly<Record<Section, readonly string[]>>;
}
interface Group { id: string; name: string; adult: boolean }
export interface Arranged<T> { shown: T[]; hidden: T[]; /** Kapalı yetişkin kategorileri; `hidden`'da yoktur. */ adult: T[] }
export function arrange<T extends Group>(groups: readonly T[], section: Section, layout: Layout): Arranged<T>;
/** Gizliler dahil bütün sıra; `id`, `by` kadar görünen komşunun ötesine geçer. `by`: -1, 1, -Infinity, Infinity */
export function placed(order: readonly string[], id: string, by: number, hidden: ReadonlySet<string>): string[];
// profiles.ts
get layout(): Layout;                                     // kayıt değişmedikçe aynı nesne
hide(ids: readonly string[], on: boolean): void;          // on: gizle
arrange(section: Section, sort: SortMode, manual?: readonly string[]): void;
```

**Kayıt:** `prefs` anahtarları `adult`, `sort-live|movie|series`, `manual-live|movie|series` ve kategori başına `hide-<kimlik>` (`true` ya da `null`). `merge.ts`'deki denetimler: `sort-*` üç değerden biri; `manual-*` en çok 5.000 metin, her biri en çok 32 karakter; `hide-*` yalnızca `true`. Öntakılı anahtarlar için `readPrefs`'e anahtarın başına göre denetim eklenir.

- [ ] **Testler, `arrange`:** varsayılanda sağlayıcının sırası ve yetişkinler `adult`'ta; `adult: true` iken yetişkin kategorisi sıradaki yerindedir ama tek tek gizlenebilir. "name" kipi Türkçe sıralar (Ç C'den, İ I'dan sonra gelir) ve rakamları sayı sayar ("Spor 2", "Spor 10"dan öncedir). "manual" kipte listede olmayan kategori Karar 3'teki yere girer; listede olup sağlayıcıda kalmayan kimlik yok sayılır (Review Focus 3).
- [ ] **Testler, `placed`:** komşusu gizliyse onu atlar; uçta değişmez; `Infinity` en sona götürür; girdi dizisi değişmez.
- [ ] **Testler, `Profiles`:** gizleme yalnızca açık profildedir; `hide` tek kayıtta topluca yazar; kip değişince elle sıra durur; `needsChoice` iken yazılmaz; `layout` kayıt değişmedikçe aynı nesnedir.
- [ ] **Testler, birleştirme (Review Focus 4):** iki kopyada gizlenen ayrı kategoriler birleşince ikisi de gizlidir; sonradan açılan geri gizlenmez. Bozuk değerler (`hide-x: "evet"`, `manual-live: [5]`, 10.000 kimlik) atılır, sağlam olanlar kalır.
- [ ] Commit `Let each profile hide and order its categories`

### Task 2: Görünen liste

**Files:** Modify `tv/src/library.ts`, `viewer.ts`, `app.ts`, `tv/test/library.test.ts`, `viewer.test.ts`, `uygulama.cjs`.

**Interfaces — Consumes:** `arrange`, `Profiles.layout`. **Produces:**

```ts
// library.ts
arrange(layout: Layout): readonly Section[]; // yeniden kurulan bölümler; değişen yoksa boş
get categories(): Category[]; get hidden(): Category[]; get adult(): Category[];
shelves(kind: Kind): Shelf[]; hiddenShelves(kind: Kind): Shelf[]; adultShelves(kind: Kind): Shelf[];
/** Sağlayıcının verdiği her şey, gizliler dahil (kapalı yetişkinler hariç), geçerli sırayla. */
groups(section: Section): { id: string; name: string; count: number; hidden: boolean; adult: boolean }[];
// viewer.ts: gizli kategorideki favori ve yarım kalan listelenir, son izlenen listelenmez; yetişkininki hiçbirinde listelenmez
bind(source: Source, shown: Category[], hidden: Category[], adult: Category[]): void;
bindTitles(shown: Shelf[], hidden: Shelf[], adult: Shelf[]): void;
```

- [ ] **Testler, `Library`:** aynı `Layout` ile ikinci çağrı boş döner; film kategorisi gizlenince yalnızca `["movie"]` döner ve canlı liste aynı nesnedir (Review Focus 5). `fresh` gizli raftan film vermez. Kanal numaraları değişmez.
- [ ] **Testler, `Viewer`:** Karar 1'in dört hâli: favori, yarım kalan, son izlenen, yetişkin.
- [ ] **Uygulama:** `relayout()` açılışta, profil değişince, yedek gelince ve seçim değişince çağrılır; yalnızca dönen bölümler yeniden bağlanır.
- [ ] **Tarayıcı testi:** iki profilde ayrı kategoriler gizlidir; profil değişince canlı liste, raflar, arama ve "Yeni filmler" hemen uyar. Bütün canlı kategoriler gizliyken (Review Focus 1) ana sayfa dolu açılır, Canlı TV'de "Bütün kategoriler gizli" ve "Kategorileri aç" düğmesi görünür, Favoriler yine açılır; Filmler'de aynı yazı çıkar ve sekme menüden kaybolmaz.
- [ ] **Ölçü:** `buyuk-arsiv` ile gizleme 100 ms'yi geçmez (Chromium'da `performance.now()` ile ölçülür, deneme yazdırır).
- [ ] Commit `Show only the categories a viewer wants`

### Task 3: Kırmızı ve yeşil tuş

**Files:** Create `tv/src/screens/undo.ts`. Modify `live.ts`, `shelves.ts`, `category.ts`, `menu.ts`, `app.ts`, `app.css`, `uygulama.cjs`.

**Interfaces — Produces:**

```ts
// undo.ts
export function undoBar(): { el: HTMLElement; readonly isOpen: boolean; offer(text: string, undo: () => void): void;
  /** OK'u kullanır ve `true` döner; öteki tuşlarda kapanır, tuşu ekrana bırakır. */ press(action: Action): boolean; close(): void };
// menu.ts
export interface Hint { color: "kirmizi" | "yesil" | "sari" | "mavi"; label: string }
```

- [ ] **Davranış, kırmızı:** canlı listede odağın bulunduğu kategoriyi, Filmler ve Diziler'de seçili rafı, kategori sayfasında o kategoriyi gizler; "Favoriler", "Son izlenenler", "İzlemeye devam et" ve "Favoriler" rafında hiçbir şey yapmaz. Ardından altta "“Spor” gizlendi" ve "Geri al" (Karar 4). Odak komşu kategoriye geçer, geri alınca eski kategoriye ve kanala döner. Kategori sayfasında gizleyince raflara dönülür ve şerit orada görünür.
- [ ] **Davranış, yeşil:** seçenek listesi: "Sağlayıcının sırası", "Ada göre", elle dizildiyse "Elle", sonra "“Spor” yukarı taşı", "“Spor” aşağı taşı", "Bütün kategoriler" (Ayarlar > Kategoriler). Taşımak kipi "Elle" yapar. Favoriler seçiliyken taşıma satırları yoktur.
- [ ] Alttaki ipuçları TV'nin desteklediği tuşlarla "Gizle", "Sırala", "Favori", "Ara" yazar.
- [ ] **Tarayıcı testi:** yukarıdakiler; 8 saniye sonra şerit kendiliğinden kapanır ve odak listededir; şerit açıkken Aşağı hem kapatır hem iner. Yayın arkadayken kendi kategorisi gizlenir (Review Focus 2): yayın sürer, CH sonraki kanala geçer, oynatıcıdan liste açılınca tek odak vardır. Renkli tuşu olmayan TV'de ipucu görünmez.
- [ ] Commit `Hide and sort categories with the colour keys`

### Task 4: Ayarlar > Kategoriler

**Files:** Create `tv/src/screens/groups.ts`. Modify `settings.ts`, `app.ts`, `app.css`, `uygulama.cjs`.

**Interfaces — Consumes:** `Library.groups`, `Profiles.hide`, `Profiles.arrange`, `placed`, `optionList`. **Produces:** `groupsScreen(deps): Screen & { update(): void }`, `section` ile açılış bölümü verilebilir.

- [ ] **Satırlar:** "Bölüm" (Canlı TV, Filmler, Diziler; yalnızca sağlayıcıda olanlar); "Yetişkin kategorilerini göster"; "Sıra"; "Hepsini gizle" ve "Hepsini göster"; sonra kategoriler, sağında "42 kanal" ve gizliyse "Gizli", adı soluk.
- [ ] **Kategori satırı:** Sağ ve Sol gizler ya da gösterir. OK seçenek açar: "Gizle" ya da "Göster", "Taşı", "En başa al", "En sona al". "Taşı"da satır kalkık görünür, Yukarı ve Aşağı taşır, OK bırakır, Geri eski yerine döndürür. Sağdaki açıklama o an hangi tuşun ne yaptığını yazar.
- [ ] **Yetişkin:** açarken onay ister: "Yetişkin kategorileri gösterilsin mi?", "Profillerin şifresi yoktur; evdeki herkes açabilir. Yalnızca “Ayşe” profilinde görünür." Kapatmak onay istemez ve o anda ana sayfa, arama ve favorilerden kalkar.
- [ ] **Tarayıcı testi:** yukarıdakiler yalnızca yön tuşları, OK ve Geri ile; "Hepsini gizle"den sonra iki kategori açılır ve canlı listede yalnızca onlar görünür; yetişkin seçimi öteki profile geçmez; uygulama yeniden açılınca ve yedekten geri gelince (`restoring` gibi sırayla koşan bir deneme) gizlenenler ve elle sıra yerindedir. 500 kategoride taşırken basılı tutmak takılmaz.
- [ ] Commit `Arrange categories from settings`

### Task 5: Tampon, program saati, listeyi yenileme

**Files:** Modify `tv/src/guide.ts`, `broadcast.ts`, `film.ts`, `profiles.ts`, `merge.ts`, `screens/home.ts`, `settings.ts`, `app.ts`, `tv/test/guide.test.ts`, `broadcast.test.ts`, `film.test.ts`, `uygulama.cjs`.

**Interfaces — Produces:** `Guide`'ın `deps`'ine `shiftMin(): number`; `Broadcast` ve `Film` `deps`'ine `bufferSec(): number`. `REOPEN_BUFFER_SEC` kalkar.

- [ ] **Tampon:** "Kopmaya karşı tampon": 4, 6, 10, 15 saniye, ilk değer 6. Yalnızca yeniden bağlanırken kullanılır; ilk açılış 4 saniyedir. Açıklaması: "Kopan yayın bu kadar veri dolunca sürer. Yüksek değer yeniden kopmayı azaltır, dönüşü uzatır." Testler: kopan kanal ve film seçilen değerle açılır, ilk açılış hep 4'tür, bozuk kayıt 6 sayılır.
- [ ] **Program saati:** -12 saatten +12 saate yarım saat adımla, ilk değer 0; "Kaydırma yok", "+1 saat", "-30 dakika" gibi yazar. `src/core/xtream.ts`'deki `fetchGuide` kullanılır; kaydırma varken yanıt sınırı 2 MB olur. Değişince bellekteki program bilgisi silinir ve açık ekran yeniden sorar. Açıklaması: "Programlar yayından bir saat erken yazıyorsa +1 saat seçin." Testler: kaydırılmış saat ve şimdiki program; kaydırma sıfırken bugünkü istek (`get_short_epg`) değişmez; tam rehber okunamazsa kısa olan kaydırılır.
- [ ] **Ana sayfadaki kanalın program satırı** dakikada bir yenilenir (3. dilimden ertelenen kusur).
- [ ] **Listeyi yenile:** değeri "2 Ocak 20:15", sürerken "Yenileniyor", sorun varsa nedeni açıklamada yazar. OK kanalları, filmleri ve dizileri yeniler.
- [ ] **Ayarlar'ın düzeni (Karar 6):** Oynatma (sıradaki bölüm, geri sayım, tampon), Görünüm (altyazı görünümü, kategoriler), Yayın listesi (program saati, listeyi yenile), Kişiler ve yedek (profiller, açılışta sor, yedek), Hesap (değiştir, sil, her şeyi sil), Hakkında.
- [ ] Commit `Tune the buffer, the programme times and the lists from settings`

### Task 6: Hakkında

**Files:** Modify `tv/derle.mjs`, `tv/yazi-tipleri.mjs`, `tv/src/globals.d.ts`, `screens/settings.ts`, `tv/uygulama/config.xml`, `tv/test/build.test.ts`, `uygulama.cjs`.

- [ ] `derle.mjs`, `config.xml`'deki sürümü `VERSION` olarak, yazı tiplerinin adlarını lisanslarına göre `FONT_LICENSES` olarak koda verir. Sürüm `0.4.0` olur ve bundan sonra TV'ye her kurulumda artar.
- [ ] "Hakkında" OK ile açılır: "ViTV 0.4.0", TV modeli, "Yazı tipleri" ve lisanslarının adı (SIL Open Font License 1.1, Bitstream Vera), "Lisans metinleri uygulamanın paketindedir." Geri kapatır. Testler: sürüm `config.xml`'dekiyle aynıdır, paketteki her yazı tipinin adı geçer, ekranda adres ve hesap bilgisi yoktur.
- [ ] Commit `Show the version and the font licences`

### Task 7: Eklenti sayfasından ViTV'ye yol

**Files:** Modify `public/index.html`, `public/kurulum.js`, `test/e2e/kurulum.cjs`. Önce `PRODUCT.md` ve `DESIGN.md` okunur.

- [ ] "Bakım" bölümünde bağlantı: "Samsung TV uygulaması ViTV’nin sayfası" → `/iptv`. "Her şeyi sil" onayına ek cümle: "ViTV’deki hesap ve yedek silinmez; onlar ViTV sayfasındadır." Telefon boyunda görüntüsü kullanıcıya gösterilir.
- [ ] `npm run e2e` geçer. **Yayına almak ayrı iştir ve kullanıcıya sorulur:** `tv/` `main`'de olmadığı için, PR 22'deki gibi `main`'den açılan ayrı bir dala yalnızca bu değişiklik alınır; dal ve PR de ancak onayla açılır.
- [ ] Commit `Point from the add-on page to ViTV`

### Task 8: Denetim ve TV'de deneme

**Files:** Modify `docs/vitv-yol-haritasi.md`, `docs/superpowers/specs/2026-12-27-vitv-design.md`.

- [ ] **Step 1: Bağımsız kod ve güvenlik denetimi** (`superpowers:requesting-code-review`). Önemli bulgular önce başarısız testle üretilip düzeltilir; dört deneme ve `npm run e2e` yeniden geçer.
- [ ] **Step 2: TV'ye kurma, kullanıcıya sorulur** (`tvde-dene`). Önce Ayarlar > Yedek'te tarih ve saat görünmelidir; kurulumdan sonra telefondan kod onaylanınca kayıtlar geri gelir. Windows'ta paketler değiştiyse `npm ci` gerekir.
- [ ] **Step 3: TV'de bakılacaklar:** gerçek listede gizleme ve taşımanın hızı; "Geri al"; renkli tuş menüsü kapanınca odağın yeri; sırayla iki profil; yetişkin seçimi; program saatinin gerçek yayına uyması; 15 saniyelik tamponla kopmadan dönüş süresi; sonraki kurulumda gizlenenlerin yedekten gelmesi.
- [ ] **Step 4: Sonuç** yol haritasına, 1–6. kararlar tasarım belgesine yazılır; 5. dilimin (dayanıklılık ve tanılama) planına geçilir.

## Bu bölümde bitti sayılması için

- Her profil kendi kategorilerini gizler, sıralar; yeni kurulumdan sonra yedekten geri gelir.
- Gizlemek tek tuştur ve tek tuşla geri alınır; aynı işler renkli tuş olmadan da yapılır.
- Yetişkin kategorileri onay verilmeden hiçbir ekranda görünmez.
- Tampon ve program saati değişikliği uygulama yeniden açılmadan geçerlidir.
- 1–3. dilimin, profil ve yedeğin davranışı ve eklentinin testleri bozulmaz.
