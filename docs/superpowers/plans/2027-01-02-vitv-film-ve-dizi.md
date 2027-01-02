# ViTV uygulaması, 3. dilim (film ve dizi) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Durum:** kullanıcı onayladı (2027-01-02), kodu yazıldı ve iki denetimden geçti (2027-01-02); TV'de denenmedi. Görevler `superpowers:executing-plans` ile tek oturumda yapılır, sonunda bağımsız denetim ve güvenlik denetimi yaptırılır.

**Goal:** ViTV'de film ve dizi bulunsun, açılsın, kaldığı yerden sürsün; ses ve altyazı seçilsin; uygulama ana sayfayla açılsın.

**Architecture:** Kopan yayını geri getiren bölüm `Broadcast`'ten `Comeback`'e ayrılır; canlı yayın ve yeni `Film` sınıfı onu birlikte kullanır. Film ve dizi listeleri `Library`'de, kalınan yer ve izlendi kayıtları `Viewer`'da, ikisi de kasada durur. Ekranlar durum çizer; AVPlay'e, ağa ve kasaya dokunmaz.

**Tech Stack:** 2. dilimdeki gibi: TypeScript 7, esbuild, Vitest 5, Playwright + Chromium 120, AVPlay. Yeni bağımlılık yok.

**Spec:** `docs/superpowers/specs/2026-12-27-vitv-design.md` ("Oynatma", "Oynatırken tuşlar", "Ekranlar ve gezinme", "Listeler", "Öğe kimliği"). Ölçümler: `docs/vitv-yol-haritasi.md` 3. bölüm D8, D9, D10, G3 ve 6. bölüm. Önceki dilim: `docs/superpowers/plans/2027-01-01-vitv-canli-tv.md`.

## Global Constraints

- Depo herkese açık: sunucu adresi, sağlayıcı adı, gerçek hesap, DUID, TV'nin adresi yazılmaz. Uydurma değerler yalnızca `panel.example`, `kullanici`, `parola`.
- Ekran, kayıt ve ölçüm yalnızca hata kodu içerir; adres, kullanıcı adı, şifre içermez.
- En düşük sürüm Tizen 9.0 (Chromium 120). "Since : 10.0" yazan API kullanılmaz. Çalışma anında dış paket yok.
- Hesap tek bağlantılıdır: film açılmadan canlı yayın, canlı yayın açılmadan film tam kapanır.
- Eklentinin davranışı ve kayıtlı verisi değişmez. `src/core` Cloudflare'i içe aktarmaz.
- Sağlayıcıdan gelen metin yalnızca `textContent` ile yazılır ve sınırlanır: ad 200, özet 2.000 karakter, oyuncu 20 kişi, tür başına 100.000 öğe.
- Zemin siyah, yazı beyaz, ikincil yazı %72; en küçük yazı 26 px, liste 30 px; ekranda tek odak. Hareket yalnızca `transform` ve `opacity`.
- Her işe yön tuşları, OK ve Geri ile ulaşılır; renkli tuşlar kısayoldur.
- 1.920×1.080 görsel aynı anda en çok bir tanedir; afiş bellekte en çok 80'dir.
- TV'ye her kurulumdan önce kullanıcıya sorulur. `main`'e alınmaz; almadan önce sorulur.
- Önce başarısız test, sonra kod. Her görev `npm run check` ve `npm run tv:e2e` ile biter.

## Kararlar

1. **Film ve dizi listesi canlı listeden sonra, arkada yüklenir.** Açılışı ve kanalları bekletmez. Her tür ayrı değerlendirilir: biri okunamazsa eskisi kalır.
2. **Filmler ve Diziler ekranının ilk rafları "İzlemeye devam et" ve "Favoriler"dir**, doluysa. Tasarım film favorisinin nerede görüneceğini söylemiyordu.
3. **Bir dizinin tek kaydı vardır:** son izlenen bölüm ve kaldığı yer. "Devam et" o bölümü, bitmişse sıradakini açar.
4. **Seçilen ses ve altyazı dili TV'de hatırlanır**, altyazı ilk açılışta kapalıdır. Profil başına dil 4. dilimde.
5. **Canlı TV'de Geri artık ana sayfaya döner ve yayını kapatır** (tasarımdaki kural). Çıkış sorusu yalnızca ana sayfada çıkar.
6. **Kırmızı tuş ses, yeşil tuş altyazı seçeneklerini açar**; canlı yayında kırmızı yalnızca birden çok ses varsa çalışır. Listelerdeki kırmızı ve yeşil 4. dilimde.
7. **Afişlerin kenarı kırpılmaz.** Logo kesen kod (`bandOf`) yalnızca kanal logoları içindir.
8. **Film için ayrı tampon ayarı yoktur:** açılış 4, kopunca 6 saniye.

## Dosyalar

| Dosya | İş |
|---|---|
| `tv/src/comeback.ts` (yeni) | Kopan yayını geri getirme kararı ve bekleyişi; `broadcast.ts`'ten ayrılır |
| `tv/src/film.ts` (yeni) | Film ve bölüm oynatma: konum, sarma, duraklatma, kopma, uyku |
| `tv/src/tracks.ts` (yeni) | Ses ve altyazı izleri, dil adları, tercih |
| `tv/src/poster-row.ts` (yeni) | Yalnızca görünen afişleri çizen yatay liste |
| `tv/src/screens/shelves.ts`, `title.ts`, `film.ts`, `home.ts` (yeni) | Raflar, ayrıntı, film oynatıcı, ana sayfa |
| `tv/src/player.ts`, `platform.ts`, `library.ts`, `viewer.ts`, `vault.ts`, `types.ts`, `pictures.ts`, `navigation.ts` | Genişler |
| `tv/src/screens/menu.ts`, `search.ts`, `controls.ts`, `tv/src/app.ts`, `app.css` | Yeni davranış |
| `mock/panel.ts` | Uzun dizi, bozuk ayrıntı, çok raflı hesap |

## Review Focus

1. **Film oynarken Ana Ekran'a basılır, TV kapatılır ya da uygulama kapanır** → kalınan yer en çok 30 saniye geridedir; dönünce film orada duraklamış açılır (Görev 3, 6).
2. **Sarma sürerken yeniden sarma, OK, Geri ya da kopma** → komutlar üst üste binmez, son istenen yere gidilir, geri çağrı hiç gelmezse ekran kilitlenmez (Görev 3).
3. **Dizinin bölümleri yeniden numaralanır ya da sağlayıcı boş ayrıntı verir** → yanlış bölüm "sıradaki" diye açılmaz, kalınan yer silinmez, ekran neden boş olduğunu yazar (Görev 2, 5).
4. **Film canlı yayın arkada sürerken açılır, ya da tersi** → aynı anda iki bağlantı kurulmaz (Görev 6, 8).
5. **Binlerce filmlik rafta hızlı gezilir** → yalnızca durulan afişler istenir, bellekte 80'i aşmaz, odak kaybolmaz (Görev 4).

---

Her görevin adımları aynı sırayladır ve aşağıda yalnızca testler ile kararlar yazar: **(1)** testleri yaz, **(2)** koş, adı geçen eksik yüzünden başarısız olduğunu gör, **(3)** kodu yaz, **(4)** koş, geçtiğini gör, **(5)** `npm run check` ve `npm run tv:e2e`, commit, dala gönder.

### Task 1: Film ve dizi listeleri

**Files:** Modify `tv/src/library.ts`, `vault.ts`, `types.ts`, `app.ts`, `tv/test/library.test.ts`, `mock/panel.ts`.

**Interfaces — Produces:**

```ts
// vault.ts: Entries'e `arsiv: Archive` eklenir
// types.ts
export interface Archive { at: number; shelves: Shelves } // src/core/types.ts'teki Shelves
// library.ts
refreshArchive(): Promise<void>;
shelves(kind: Kind): Shelf[];        // yetişkin rafları yok
hiddenShelves(kind: Kind): Shelf[];
archiveProblem(kind: Kind): boolean; // son okuma başarısız, liste eskisidir
```

- [x] **Testler:** canlı liste `onChange` ile görünür, arşiv sonra gelir ve ikinci kez `onChange` çağırır; canlı liste başarısızsa arşiv yine denenir. Dizi isteği 500 verirse filmler yenilenir, diziler eskisi kalır ve `archiveProblem("series")` doğrudur. Yetişkin rafı `shelves`'te yok, `hiddenShelves`'te var. Ad 200 karaktere, tür 100.000 öğeye sınırlanır. M3U'da istek gitmez, iki tür de boştur. Hesap değişince `arsiv` kaydı silinir ve eski hesabın geç yanıtı yazılmaz.
- [x] Commit `Load the films and series behind the channels`

### Task 2: Kalınan yer, izlendi, favoriler

**Files:** Modify `tv/src/viewer.ts`, `types.ts`, `tv/test/viewer.test.ts`.

**Interfaces — Produces:**

```ts
// types.ts
export interface EpisodeRef { id: string; season: number; episode: number; ext: string } // id: dosya numarası; ext: ana sayfadan ayrıntı beklemeden oynasın
export interface Progress extends Mark { ms: number; total: number; episode?: EpisodeRef }
export interface ViewerData { favorites: Mark[]; recent: Mark[]; progress?: Progress[]; watched?: Mark[] }
// viewer.ts
export interface ListedTitle { name: string; title?: Title; kind: Kind }
bindTitles(shown: Shelf[], hidden: Shelf[]): void;
toggleTitle(title: Title): boolean;
isFavoriteTitle(title: Title): boolean;
favoriteTitles(kind: Kind): ListedTitle[];
saveProgress(title: Title, ms: number, total: number, episode?: EpisodeRef): void;
progressOf(title: Title): Progress | undefined;
get continuing(): (ListedTitle & { progress: Progress })[]; // en yenisi başta
markWatched(id: string, name: string, on: boolean): void;   // film "f12", bölüm "d7-99"
isWatched(id: string): boolean;
export function nextEpisode(episodes: Episode[], after: EpisodeRef): Episode | undefined;
```

- [x] **Testler, kalınan yer:** 60 saniyeden kısa izleme kayıt açmaz; %95'i geçen film `continuing`'den düşer ve izlendi olur; baştan açılan izlenmiş film yeniden `continuing`'e girer. En çok 300 kalınan yer, 3.000 izlendi; taşınca en eskisi düşer. Eski kayıtta (`progress` alanı yok) açılır.
- [x] **Testler, kimlik:** kanallardaki dört kural filmlerde ve dizilerde de geçer. Kanal `x12`, film `f12` ve dizi `d12` birbirine karışmaz. Rafı gizlenen film `continuing`'de ve favorilerde çıkmaz, kaydı durur.
- [x] **Testler, `nextEpisode` (Review Focus 3):** sezon sonundan sonraki sezonun ilk bölümüne geçer; bölümler karışık sırada gelse de doğru sırayı izler; son bölümde `undefined`. Kayıttaki dosya numarası listede yoksa sezon ve bölüm numarasıyla bulunur; o da yoksa `undefined` döner ve kayıt silinmez.
- [x] Commit `Remember where a film was left`

### Task 3: Film oynatma

**Files:** Create `tv/src/comeback.ts`, `film.ts`, `tracks.ts`, `tv/test/film.test.ts`, `tracks.test.ts`. Modify `tv/src/broadcast.ts`, `player.ts`, `platform.ts`, `trial.ts`, `tv/test/fake-avplay.ts`, `player.test.ts`.

**Interfaces — Produces:**

```ts
// platform.ts: AvPlay'e pause, seekTo(ms, done, failed), getDuration, setSelectTrack(type, index);
//              AvListener'a onsubtitlechange(duration: string, text: string, type: string)
// player.ts
open(urls: string[], options?: { bufferSec?: number; from?: number }): void; // from: bu konumdan başlar
pause(): void; resume(): void;
seek(ms: number): void;                   // sürerken yenisi gelirse yalnızca sonuncusu uygulanır
get duration(): number;                   // bilinmiyorsa 0
tracks(): Track[]; select(track: Track): void;
// tracks.ts
export interface Track { type: "AUDIO" | "TEXT"; index: number; language?: string }
export const trackName: (track: Track, order: number) => string; // "Türkçe"; dil yoksa "Ses 2", "Altyazı 1"
export function preferred(tracks: Track[], language: string | undefined): Track | undefined;
export const subtitleText: (raw: string) => string; // etiketleri atar, <br> satır olur
// film.ts
export type FilmState =
  | { kind: "idle" }
  | { kind: "opening" }
  | { kind: "playing"; ms: number; total: number; paused: boolean; seeking: boolean; stalled: boolean; silent: boolean }
  | { kind: "reconnecting"; offline: boolean }
  | { kind: "stopped"; code: string; text: string }
  | { kind: "ended" };
export class Film {
  constructor(deps: { av: AvPlay; online(): boolean; probe(): Promise<boolean>; single(): boolean;
    onState(state: FilmState): void; onPlace(ms: number, total: number): void; onSubtitle(text: string): void });
  open(url: string, from: number, paused?: boolean): void;
  toggle(): void; seekBy(ms: number): void; retry(): void; close(): void; sleep(): void; wake(): void;
  tracks(): Track[]; select(track: Track | undefined): void; // undefined: altyazı kapalı
  get state(): FilmState;
}
```

- [x] **Taşıma:** `#lost`, `#await` ve bekçi `Comeback`'e geçer; `broadcast.test.ts` **değişmeden** geçer.
- [x] **Testler, konum:** `from` 0'dan büyükse hazır olunca önce `seekTo`, sonra `play`; hata ya da 10 saniyede yanıt gelmezse baştan oynar ve oynarken bir kez daha sarar. `seekTo(0)` çalışmadığı için en küçük konum 1.000 ms'dir; en büyüğü `total - 5.000`.
- [x] **Testler, sarma (Review Focus 2):** `seekBy(10_000)` üç kez art arda → son basıştan 400 ms sonra tek `seekTo`, 30 saniye ileri; bu arada `ms` hedefi gösterir, `seeking` doğrudur. Sarma sürerken gelen `toggle` ve `select` bitince uygulanır, `close()` hemen. Geri çağrı 10 saniyede gelmezse sarma bitmiş sayılır. Sarma ve duraklama sırasında donma sayılmaz.
- [x] **Testler, kopma:** son konumdan, 6 saniye tamponla ve aynı aralıklarla açılır. Bitime 30 saniyeden az kala gelen "bitti" `ended`'dir, daha erken gelen kopmadır. Duraklamışken kopan film `toggle`'a kadar açılmaz.
- [x] **Testler, uyku (Review Focus 1):** `sleep()` kapatır ve `onPlace` çağırır; `wake()` aynı yerde duraklamış açar. `onPlace` oynarken 30 saniyede bir, ayrıca duraklatınca, sarınca, kapatınca ve bitince çağrılır.
- [x] **Testler, izler:** `tur`/`tr` → "Türkçe", `eng`/`en` → "İngilizce", boş ya da bilinmeyen → sıra numarası. Ses izi hiç yoksa `silent`. Altyazı seçilmeden gelen metin iletilmez; `<i>Merhaba</i><br>dünya` → iki satır; türü `"1"` olan olay yazıyı siler.
- [x] Commit `Play films from where they were left`

### Task 4: Raflar

**Files:** Create `tv/src/poster-row.ts`, `tv/src/screens/shelves.ts`, `tv/test/poster-row.test.ts`. Modify `tv/src/pictures.ts`, `screens/menu.ts`, `app.ts`, `app.css`, `trial.ts`, `uygulama.cjs`.

**Interfaces — Produces:**

```ts
// pictures.ts — afişi kırpmadan, gösterileceği boyda çözer; kendi 80'lik deposu vardır
export async function fetchPoster(url: string, width: number, height: number): Promise<Picture>;
// poster-row.ts
export class PosterRow { constructor(host: HTMLElement, options: { draw(item: ListedTitle): HTMLElement }); set(items: ListedTitle[], focus: number): void; move(step: number): boolean; activate(on: boolean): void; get item(): ListedTitle | undefined; get index(): number }
// shelves.ts
export function shelvesScreen(deps: { kind: Kind; /* raflar, resimler, ışık, menü */ onOpen(title: Title): void }): Screen & { update(): void };
```

- [x] **Davranış ve tarayıcı testi:** menü "Canlı TV", "Filmler", "Diziler", "Ara" olur; listesi olmayan tür menüde çıkmaz (M3U). Afiş 220×330, aralık 24; seçili afiş beyaz çerçevelidir. Üstte seçili filmin adı (104 px, en çok iki satır), yılı ve rafı; ışık afişten gelir. Afişi olmayanda kutuda ad yazar.
- [x] Yukarı ve Aşağı raf değiştirir, her raf yerini hatırlar; ilk rafta Yukarı menüye çıkar. Kalınan yeri olan afişin altında ilerleme çizgisi, izlenende küçük işaret durur. Sarı favoriyi değiştirir; OK ayrıntıyı açar.
- [x] **Testler (Review Focus 5):** `buyuk-arsiv` hesabında (4.000 film) 60 basış boyunca istenen afiş yalnızca durulan yerdekilerdir; DOM'da en çok üç raf ve raf başına en çok 12 afiş bulunur; liste yenilenince odak kimliğiyle korunur.
- [x] Commit `Browse films and series by shelf`

### Task 5: Film ve dizi ayrıntısı

**Files:** Create `tv/src/screens/title.ts`. Modify `tv/src/library.ts`, `app.ts`, `app.css`, `tv/test/library.test.ts`, `uygulama.cjs`, `mock/panel.ts`.

**Interfaces — Produces:**

```ts
// library.ts — bellekte en çok 50; 20 dakika geçerli; metinler sınırlı
info(title: Title): Promise<Info & { episodes?: Episode[] }>; // hata: SourceError
// title.ts
export function titleScreen(deps: { title: Title; kind: Kind; info(): Promise<Info & { episodes?: Episode[] }>;
  onPlay(from: number, episode?: Episode): void; /* viewer, resimler, ışık */ }): Screen;
```

- [x] **Film:** geniş görsel (yoksa afişin ışığı), ad, yıl, süre, tür, özet (dört satır), oyuncular. Düğmeler: kalınan yer varsa "Devam et" ve kalan süre, "Baştan başlat"; yoksa "Oynat". "Favori", "İzlendi". Ayrıntı gelmeden de ad ve "Oynat" kullanılabilir.
- [x] **Dizi:** aynı üst bölüm; solda sezonlar, sağda bölümler (numara, ad, izlendi işareti, ilerleme). İlk odak sıradaki bölümdedir; hiç izlenmemişse ilk bölümde.
- [x] **Testler:** ayrıntı isteği hata verirse filmde "Oynat" çalışır, dizide "Bölümler okunamadı" ve "Yeniden dene" yazar; bölümü olmayan dizide "Bu dizinin bölümü yok" yazar; ikisinde de kalınan yer silinmez (Review Focus 3). Geç gelen ayrıntı başka filmin ekranında görünmez. Uydurma ad `<img src=x onerror=…>` metin olarak kalır.
- [x] Commit `Show the details of a film and a series`

### Task 6: Film oynatıcı

**Files:** Create `tv/src/screens/film.ts`. Modify `tv/src/screens/controls.ts`, `player.ts`, `tv/src/navigation.ts`, `app.ts`, `vault.ts`, `app.css`, `sahte-tv.js`, `uygulama.cjs`.

**Interfaces — Produces:** `ayarlar` kaydına `audio?: string; subtitle?: string` (dil kodu; `subtitle` yoksa kapalı). `Action`'a `"red" | "green"`, `KEYS`'e `ColorF0Red`, `ColorF1Green`.

- [x] **Davranış ve tarayıcı testi** (tasarımdaki "Oynatırken tuşlar", film sütunu): OK duraklatır ve oynatır; Sol ve Sağ 10 saniye sarar, denetimler açılır; Yukarı ve Aşağı denetimleri açar. İlk odak ilerleme çizgisidir, orada OK yine duraklatır. Duraklamışken denetimler kapanmaz. Geri önce denetimleri kapatır, sonra ayrıntıya döner ve filmi kapatır.
- [x] Denetimler: ad (bölümde "2. sezon 5. bölüm"), geçen ve kalan süre, ilerleme çizgisi; "Ses", "Altyazı", "Görüntü", bölümde "Sonraki bölüm". Kırmızı ses, yeşil altyazı, mavi görüntü seçeneklerini açar. Tek ses varsa "Ses", altyazı yoksa "Altyazı" düğmesi görünmez. Uzun liste kaydırılır. Seçim hemen uygulanır, dili kasaya yazılır ve sonraki filmde kendiliğinden seçilir.
- [x] Altyazı altta ortada, 44 px, koyu gölgeli; denetimler açıkken üste kayar. Ekran koruyucu oynarken kapalı, duraklayınca açıktır. Canlı yayında birden çok ses varsa denetimlere "Ses" eklenir.
- [x] **Testler (Review Focus 1, 4):** canlı yayın arkadayken film açılınca TV'ye giden komut sırası `stop`, `close`, `open`'dır ve canlı yayın geri gelmez; film sürerken gizlenme olayı, sonra dönüş → aynı yerde duraklamış; uygulama yeniden açılınca "Devam et" doğru süreyi gösterir. Çalınamayan seste "TV bu yayının sesini çalamıyor."
- [x] Commit `Control a film with the remote`

### Task 7: Sonraki bölüm

**Files:** Modify `tv/src/screens/film.ts`, `title.ts`, `app.ts`, `app.css`, `uygulama.cjs`.

- [x] **Davranış ve tarayıcı testi:** bölüm bitince izlendi olur, "Sıradaki: 6. bölüm" ve 8'den geri sayım çıkar; OK hemen açar, Geri vazgeçirir ve ayrıntıya döner. Sayım sürerken Ana Ekran'a çıkılırsa bölüm açılmaz. Son bölümde ve filmde bitince ayrıntıya dönülür. "Sonraki bölüm" düğmesi beklemeden geçer, izlenen bölümün yerini kaydeder. Seçilen ses ve altyazı dili sonraki bölümde de geçerlidir.
- [x] Commit `Go on with the next episode`

### Task 8: Ana sayfa ve gezinme

**Files:** Create `tv/src/screens/home.ts`. Modify `tv/src/screens/menu.ts`, `live.ts`, `app.ts`, `app.css`, `tv/test/navigation.test.ts`, `uygulama.cjs`.

- [x] **Davranış ve tarayıcı testi:** uygulama ana sayfayla açılır. Üstte en son izlenen film, bölüm ya da kanal tam ekran ve "Devam et" (kanalda "İzle"); geçmiş yoksa yeni eklenen bir film. Altında doluysa "İzlemeye devam et", "Favori kanallar", "Son kanallar", "Yeni filmler". Hiçbiri yoksa (M3U, yeni hesap) "Kanallara göz at" düğmesi; ekran odaksız kalmaz.
- [x] Menü: "Ana sayfa", "Canlı TV", "Filmler", "Diziler", "Ara". Canlı TV'den Geri ana sayfaya döner ve yayını kapatır; Filmler ve Diziler'den de Geri ana sayfaya döner; ana sayfada Geri çıkışı sorar. Yayının üstünde açılan listede Geri yine yayına döner. "İzlemeye devam et"ten OK doğrudan oynatır, Geri ana sayfaya döner.
- [x] Ana sayfaya girmek ve gezinmek yayın başlatmaz. Kayıtlı listeyle ilk çizim Chromium 120'de 1 saniyenin altındadır. Sorun satırı ("Yeniden dene", "Hesabı değiştir") ana sayfada da çıkar.
- [x] **Testler (Review Focus 4):** ana sayfadaki favori kanaldan açılan yayın sürerken Filmler'e geçilip film açılır: aynı anda tek bağlantı. 1. ve 2. dilimin tarayıcı testleri yeni açılış ekranına göre güncellenir, denetledikleri davranış değişmez.
- [x] Commit `Open the app with a home page`

### Task 9: Film ve dizide arama

**Files:** Modify `tv/src/screens/search.ts`, `app.ts`, `app.css`, `uygulama.cjs`.

- [x] **Davranış ve tarayıcı testi:** sonuçlar "Kanallar" (liste), "Filmler" ve "Diziler" (afiş rafı) bölümlerinde gelir; boş bölüm çıkmaz. Aşağı bölümler arasında geçer. Film ve dizide OK ayrıntıyı açar, Geri sonuçlara döner. Gizli raflar aranmaz. 20.000 kanal, 4.000 film ve 2.000 dizide sonuç yazma beklemesi dışında 300 ms'den kısadır.
- [x] Commit `Search films and series too`

### Task 10: Denetim ve TV'de deneme

**Files:** Modify `docs/vitv-yol-haritasi.md`.

- [x] **Step 1: Bağımsız denetim** (`superpowers:requesting-code-review`) ve güvenlik denetimi. Bulgular düzeltilir; `npm run check`, `npm run e2e`, `npm run tv:e2e` yeniden geçer.
- [ ] **Step 2: TV'ye kurma, kullanıcıya sorulur** (`tvde-dene`). Kurulum hesabı, favorileri ve kalınan yerleri siler.
- [ ] **Step 3: TV'de bakılacaklar:**
  - Afişler geliyor, raflarda gezinme akıcı, yazı ve çerçeve uzaktan seçiliyor.
  - MKV film açılıyor; "Devam et" doğru yerden başlıyor ve kaç saniye sürüyor (G3: yaklaşık 6).
  - Sol ve Sağ art arda basınca tek sarma oluyor.
  - Ses ve altyazı değişiyor, Türkçe harfler doğru, altyazı boyu okunuyor.
  - Bölüm bitince sıradaki açılıyor.
  - Film oynarken Ana Ekran'a çıkıp dönünce aynı yerde duraklamış.
  - Film oynarken internet kesilip gelince kaldığı yerden sürüyor.
  - Ana sayfa açılışta dolu geliyor; canlı TV'den Geri yayını kapatıyor.
- [ ] **Step 4: Sonuç** yol haritasına yazılır. `bizimtv-prova`, "ViTV Deneme" ve `tv-deneme/` artık gerekmiyorsa kaldırılması ayrıca sorulur. 4. dilimin planına geçilir.

## Bu dilimde bitti sayılması için

- Film ve bölüm açılıyor, kapatılıp açılınca kaldığı yerden sürüyor.
- Ses ve altyazı seçiliyor ve hatırlanıyor.
- Bölüm bitince sıradaki geliyor.
- Uygulama ana sayfayla açılıyor; her işe renkli tuş olmadan ulaşılıyor.
- Film ve canlı yayın aynı anda bağlantı kurmuyor.
- 2. dilimin canlı TV davranışı ve eklentinin testleri bozulmuyor.
