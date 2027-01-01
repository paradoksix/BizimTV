# ViTV uygulaması, 2. dilim (canlı TV) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Durum:** onaylandı; 1–10. görevlerin kodu yazıldı ve sınandı (2027-01-01), TV'de denenmedi (11. görev, 2–4. adımlar). Kullanıcı görevlerin `superpowers:executing-plans` ile tek oturumda yapılmasını, sonunda bağımsız denetim yaptırılmasını istedi.

**Goal:** ViTV'de günlük canlı TV izlenebilsin: kopan yayın kendiliğinden dönsün; kanallar CH ile, favorilerden, son izlenenlerden ve aramayla bulunsun; ne oynadığı görünsün.

**Architecture:** Yayını yöneten kod `app.ts`'ten `Broadcast` sınıfına ayrılır; kararı, yalnızca olay ve saat alan `Watchdog` verir. Favoriler ve son izlenenler `Viewer`'da, kasada durur. Ekranlar bunların durumunu çizer; AVPlay'e, ağa ve kasaya dokunmaz.

**Tech Stack:** 1. dilimdeki gibi: TypeScript 7, esbuild, Vitest 5, Playwright + Chromium 120, AVPlay. Yeni bağımlılık yok.

**Spec:** `docs/superpowers/specs/2026-12-27-vitv-design.md` ("Oynatırken tuşlar", "Yeniden bağlanma", "Listeler", "Ekranlar ve gezinme", "Hata ve boş durumlar"). Ölçümler ve tuzaklar: `docs/vitv-yol-haritasi.md` 3. ve 6. bölüm. Önceki dilim: `docs/superpowers/plans/2027-01-01-vitv-iskelet.md`.

## Global Constraints

- Depo herkese açık: sunucu adresi, sağlayıcı adı, gerçek hesap, DUID, TV'nin adresi yazılmaz. Uydurma değerler yalnızca `panel.example`, `kullanici`, `parola`.
- Ekran, kayıt ve ölçüm yalnızca hata kodu içerir; adres, kullanıcı adı, şifre içermez.
- En düşük sürüm Tizen 9.0 (Chromium 120). "Since : 10.0" yazan API kullanılmaz. Çalışma anında dış paket yok.
- Hesap tek bağlantılıdır: yeni yayın açılmadan eskisi tam kapanır, vazgeçilen yayın sonradan açılmaz.
- Eklentinin davranışı ve kayıtlı verisi değişmez. `src/core` Cloudflare'i içe aktarmaz.
- Sağlayıcıdan gelen ad yalnızca `textContent` ile yazılır. Kullanıcının gördüğü metinler Türkçedir.
- Zemin siyah, yazı beyaz, ikincil yazı %72; en küçük yazı 26 px, liste 30 px; ekranda tek odak. Hareket yalnızca `transform` ve `opacity`.
- Her işe yön tuşları, OK ve Geri ile ulaşılır; CH, sayı ve renkli tuşlar kısayoldur. Desteklenmeyen tuş hiçbir şey yapmaz.
- TV'ye her kurulumdan önce kullanıcıya sorulur. `main`'e alınmaz; almadan önce sorulur.
- Önce başarısız test, sonra kod. Her görev `npm run check` ve `npm run tv:e2e` ile biter.

## Kararlar

1. **İlk açılışta bir yedek deneme.** Tasarım yalnızca *kopan* yayını yeniden açıyor. Tek bağlantılı hesapta sağlayıcı, az önce kapanan kanalı birkaç saniye daha açık sayabilir ve yeni kanalı geri çevirebilir. Bu yüzden hiç açılmayan kanal 2 saniye sonra bir kez daha denenir, sonra neden yazılır.
2. **Sol tuş ya da CH'ye basma listeyi yayının üstünde açar; oradan Geri yayına döner.** Listeye oynatıcıdan Geri ile gelindiyse Geri bugünkü gibi çıkışı sorar. Yoksa listeye göz atan biri çıkış sorusuyla karşılaşırdı.
3. **Program bilgisi yalnızca odaktaki kanal için istenir.** Taslakta her satırın altında program adı var. Görünen sekiz kanal için istek göndermek tek hesapla sağlayıcıyı yorar; 2. dilimde satır tek satırdır, program sağ altta görünür.
4. **Kanal 15 saniye oynayınca son izlenenlere girer.** Geçerken uğranan kanallar listeyi doldurmaz.
5. **Arama bu dilimde yalnızca kanallarda arar** ve sonuçları kanal listesi biçiminde gösterir. Taslaktaki kutular film ve diziyle 3. dilimde gelir.
6. **Çalışan renkli tuşlar:** sarı (favori) ve mavi (listede ara, oynatırken görüntü). Kırmızı ve yeşil 3. ve 4. dilimde; ekranda yalnızca çalışanlar yazar.
7. **Tek bir izleyen vardır.** Kayıt biçimi 4. dilimdeki profilleri ve yedeği taşıyacak biçimdedir (değişme zamanı, silindi izi); profil ekranı o zaman gelir.
8. **Yeniden bağlanma tamponu 6 saniyedir**, açılış 4 saniye kalır (TV'de ölçüldü). Tampon ayarı 4. dilimde.
9. **Hızlı kaydırırken ışık çizilmeye devam eder**; ölçüm hedefin üstünde.

## Dosyalar

| Dosya | İş |
|---|---|
| `tv/src/watchdog.ts` (yeni) | Yeniden açma kararı; yalnızca olay ve saat |
| `tv/src/broadcast.ts` (yeni) | Yayın: açma, kopma, bekleme, uyku ve uyanma, önceki kanal |
| `tv/src/zap.ts` (yeni) | CH ve sayı tuşlarıyla kanal seçme |
| `tv/src/viewer.ts` (yeni) | Favoriler, son izlenenler, öğe kimliği |
| `tv/src/guide.ts` (yeni) | Program bilgisi, bellekte |
| `tv/src/screens/search.ts`, `tv/src/screens/menu.ts` (yeni) | Arama; iki ekranın ortak üst menüsü |
| `tv/src/player.ts`, `platform.ts`, `navigation.ts`, `messages.ts`, `pictures.ts`, `vault.ts`, `library.ts` | Genişler |
| `tv/src/screens/live.ts`, `player.ts`, `tv/src/app.ts`, `app.css` | Yeni davranış |
| `src/core/search.ts` (yeni) | `search` `stremio.ts`'ten buraya taşınır |

## Review Focus

1. **Aynı hesap telefonda açılır** → ViTV en çok iki kez geri açar, sonra durur ve nedenini yazar; iki cihaz birbirini durmadan kesmez (Görev 1, 2).
2. **Yeniden bağlanma beklenirken Geri'ye ya da Ana Ekran'a basılır** → bekleyen deneme sonradan yayını açmaz (Görev 2).
3. **Yayın listenin arkasında kopar ve döner** → liste ve odak yerinden oynamaz, oynatıcı kendiliğinden öne geçmez (Görev 2).
4. **CH'ye hızlı ve uzun basılır** → yalnızca son kanal açılır; arada hiçbir bağlantı açılmaz (Görev 3).
5. **Favori kanal listeden kalkar, adı ya da numarası değişir, gizli kategoriye geçer** → yanlış kanal açılmaz, kayıt silinmez (Görev 4).

---

Her görevin adımları aynı sırayladır ve aşağıda yalnızca testler ile kararlar yazar: **(1)** testleri yaz, **(2)** koş, adı geçen eksik yüzünden başarısız olduğunu gör, **(3)** kodu yaz, **(4)** koş, geçtiğini gör, **(5)** `npm run check` ve `npm run tv:e2e`, commit, dala gönder.

### Task 1: Bekçi

**Files:** Create `tv/src/watchdog.ts`, `tv/test/watchdog.test.ts`.

**Interfaces — Produces:**

```ts
export type Verdict =
  | { kind: "retry"; afterMs: number }
  | { kind: "wait" }                                   // internet yok: deneme sayılmaz
  | { kind: "stop"; reason: "closed" | "taken" };      // açılmıyor | başka cihaz
export class Watchdog {
  constructor(now: () => number);
  reset(): void;                    // kullanıcı kanal seçti ya da "Yeniden dene" dedi
  opening(): void;                  // bir açılış başladı
  playing(): void;                  // yayın oynamaya başladı
  failed(offline: boolean): Verdict; // açılmadı, koptu ya da dondu
}
```

- [x] **Testler** (sahte saat; tasarımdaki tablonun her satırı):
  - Oynayan yayın kopunca sırayla 0, 2, 5, 10, 20 saniye; altıncıda `closed`.
  - Açılıp 30 saniye dolmadan kesilen yayın iki kez geri açılır, üçüncüde `taken`. 30 saniyeyi geçip kesilen yayın bu sayıma girmez.
  - 60 saniye kesintisiz oynayınca iki sayaç da sıfırlanır; 59 saniyede sıfırlanmaz.
  - `failed(true)` → `wait`; ardından `failed(false)` sayaçları kaldığı yerden sürdürür.
  - 10 dakikada 15 açılıştan sonra `closed`; en eskisi 10 dakikayı aşınca yeniden izin verir.
  - Hiç oynamamış yayın: ilk `failed` → 2 saniye, ikincisi `closed` (Karar 1). `reset()` her şeyi baştan başlatır.
- [x] Commit `Decide when a lost stream is reopened`

### Task 2: Yayın

**Files:** Create `tv/src/broadcast.ts`, `tv/test/broadcast.test.ts`. Modify `tv/src/player.ts`, `messages.ts`, `app.ts`, `screens/player.ts`, `screens/live.ts`, `tv/test/player.test.ts`, `tv/test/tarayici/uygulama.cjs`, `sahte-tv.js`, `tv/src/trial.ts`.

**Interfaces — Consumes:** `Watchdog` (Görev 1). **Produces:**

```ts
// player.ts
open(urls: string[], bufferSec?: number): void;       // ilk değer 4
constructor(av: AvPlay, onState: (state: PlayerState) => void, onProgress?: (ms: number) => void);
// broadcast.ts
export type BroadcastState =
  | { kind: "idle" }
  | { kind: "opening"; channel: Channel }
  | { kind: "playing"; channel: Channel; silent: boolean; stalled: boolean } // stalled: süre 1,5 sn'dir ilerlemiyor
  | { kind: "reconnecting"; channel: Channel; offline: boolean }
  | { kind: "stopped"; channel: Channel; code: string; text: string };
export class Broadcast {
  constructor(deps: {
    av: AvPlay;
    online(): boolean;                 // ağ geçidi
    probe(): Promise<boolean>;         // ViTV'nin sunucusu yanıt veriyor mu
    urls(channel: Channel): { url: string; format?: Format }[];
    single(): boolean;
    onState(state: BroadcastState): void;
    onFormat(format: Format): void;
    onWatched(channel: Channel): void; // 15 saniye oynadı
  });
  open(channel: Channel): void;
  retry(): void;
  close(): void;
  sleep(): void;  // Ana Ekran
  wake(): void;
  get state(): BroadcastState;
  get previous(): Channel | undefined; // bundan önce oynayan kanal
}
```

- [x] **Testler, `broadcast.test.ts`** (`FakeAvPlay`, sahte saat):
  - Kopunca hemen aynı biçimle, 6 saniye tamponla açar; açılmazsa bekçinin aralıklarıyla sürer. Süre 8 saniye ilerlemezse kopmuş sayılır; 1,5 saniyede `stalled`, ilerleyince kalkar.
  - Canlı yayında "bitti" olayı kopmadır.
  - İkinci kopuştan başlayarak önce `online()`, sonra `probe()` sorulur. Ağ geçidi yoksa ya da `probe` `false` ise `offline: true`; geçit her saniye, sunucu 15 saniyede bir yoklanır; gelince açılır ve bu süre deneme sayılmaz. İlk kopuşta yoklama beklenmez.
  - `taken`: metin "Hesap başka bir cihazda açılmış olabilir."; `closed`: "Kanal açılmıyor.", hesap tek bağlantılıysa sonuna öteki cümle. Hiç oynamamış yayında bugünkü `playerText` metni kalır. `code` her zaman son hatanın kodudur.
  - **Beklerken** `close()`, `open(başkası)` ya da `sleep()`: eski deneme bir daha hiçbir şey açmaz (Review Focus 2). Geç gelen `probe` yanıtı da açmaz.
  - `sleep()` sonrası `wake()`: oynuyor, açılıyor ya da yeniden bağlanıyorsa baştan açar; `stopped` ise neden durur. Ağ yoksa `reconnecting, offline`.
  - `previous`: A, B açılınca A; B yeniden açılınca değişmez. Oynamadan vazgeçilen kanal `previous` olmaz.
  - `onWatched` bir açılışta bir kez, 15 saniye oynayınca.
- [x] **Ekran:** `reconnecting` → ortada "Yeniden bağlanıyor", internet yoksa "İnternet bağlantısı yok, gelince açılacak"; `stalled` → "Yükleniyor". Kopan yayında son görüntü değil kanalın ışığı görünür. Yayın listenin arkasındaysa aynı metin listenin durum satırında yazar, düğmesi "Yeniden dene"dir; oynatıcı öne geçmez (Review Focus 3). Ekran koruyucu `opening`, `playing` ve kısa süren `reconnecting` sırasında kapalıdır; internet beklenirken ve durunca açılır, sabit yazı ekranda iz bırakmasın.
- [x] **Tarayıcı testi:** `cut()` sonrası yayın kendisi döner ve liste arkasındayken odak değişmez; art arda üç erken kopmada durur, neden ve "Yeniden dene" görünür; internet kesilip gelince döner; beklerken Geri ve Ana Ekran. 1. dilimin yayın testleri yeni davranışa göre güncellenir.
- [x] **Taşıma:** `app.ts`'teki `player`, `play`, `current`, `waking`, `resume`, `lost` ve `visibilitychange` işi `Broadcast`'e geçer. `/tv/yokla` isteği `cache: "no-store"` ve 5 saniye süreyle `app.ts`'tedir.
- [x] Commit `Bring a lost stream back by itself`

### Task 3: CH ve sayı tuşları

**Files:** Create `tv/src/zap.ts`, `tv/test/zap.test.ts`. Modify `tv/src/platform.ts`, `navigation.ts`, `app.ts`, `screens/player.ts`, `tv/test/navigation.test.ts`, `sahte-tv.js`, `uygulama.cjs`.

**Interfaces — Produces:**

```ts
// platform.ts
/** İstenen tuşlardan TV'nin desteklediklerini tek tek kaydeder; kod → ad. */
keys(wanted: readonly string[]): ReadonlyMap<number, string>;
// navigation.ts
export type Action = "up" | "down" | "left" | "right" | "ok" | "back"
  | "next" | "previous" | "list" | "yellow" | "blue" | `digit${number}`;
export const KEYS: readonly string[]; // ChannelUp, ChannelDown, Guide, ColorF2Yellow, ColorF3Blue, 0–9
export const actionOf: (keyCode: number, names: ReadonlyMap<number, string>) => Action | undefined;
// zap.ts
export class Zap {
  constructor(deps: { list(): readonly Channel[]; all(): readonly Channel[]; current(): Channel | undefined;
    onPreview(view: { no: string; name?: string } | undefined): void; onOpen(channel: Channel): void });
  step(by: 1 | -1): void;
  digit(value: number): void;
  cancel(): void;
}
```

- [x] **Testler:** `keys`: desteklenmeyen ad istenmez, biri hata verirse ötekiler yine kaydedilir, `getSupportedKeys` hata verirse boş döner. `ChannelUp` → `next`, `Guide` → `list`; CH'ye basmanın `Guide` gönderdiği TV'de ölçüldü (D6).
- [x] **Testler, `Zap`:** art arda 10 `step` → her basışta `onPreview`, son basıştan 350 ms sonra bir kez `onOpen` ve yalnızca son kanal (Review Focus 4); uçta başa döner; oynayan kanal listede yoksa ilk basış ilk kanalı seçer; liste boşsa hiçbir şey olmaz. Sayılar: `4`, `1` → 1,5 saniye sonra 41; olmayan numara → `onPreview({ no, name: "Bu numarada kanal yok" })`, 2 saniye sonra kalkar, yayın değişmez; en çok 5 hane. `cancel()` bekleyeni bırakır. Geri `cancel` çağırır.
- [x] **Davranış:** yalnızca oynatıcıda çalışır; `next` ve `previous` o an açık kategoride ilerler (favorilerdeyse favorilerde). Önizleme açılma ekranının alt satırıdır: 148 px numara ve ad. CH listede bir sayfa (8 satır) kaydırır.
- [x] Commit `Change channels with the remote`

### Task 4: Favoriler ve son izlenenler

**Files:** Create `tv/src/viewer.ts`, `tv/test/viewer.test.ts`. Modify `tv/src/vault.ts`, `types.ts`, `library.ts`.

**Interfaces — Produces:**

```ts
// types.ts
export interface Mark { account: string; id: string; name: string; category: string; at: number; gone?: true } // category: kategorinin kimliği
export interface ViewerData { favorites: Mark[]; recent: Mark[] }
// vault.ts: Entries'e `izleyen: ViewerData` eklenir
// library.ts
get hidden(): Category[]; // yetişkin kategorileri
// viewer.ts
export const accountTag: (source: Source) => string; // sunucu ve kullanıcı adının özeti; M3U'da sorgusuz adresin
export interface Listed { name: string; channel?: Channel } // kanal yoksa "Listede yok"
export class Viewer {
  constructor(data: ViewerData | undefined, deps: { now(): number; save(data: ViewerData): void; onChange(): void });
  bind(source: Source, shown: Category[], hidden: Category[]): void;
  toggle(channel: Channel): boolean;      // yeni durum
  isFavorite(channel: Channel): boolean;
  watched(channel: Channel): void;
  get favorites(): Listed[];              // eklenme sırasıyla
  get recent(): Listed[];                 // en yenisi başta, yinelenmez
}
```

- [x] **Testler, öğe kimliği** (tasarımdaki sıra, Review Focus 5): aynı hesap ve numara, ad da aynı → o kanal; numara başka kanala verilmiş, aynı ad ve kategoride tek kanal var → o; aynı adda iki kanal → numara; ad değişmiş, numara aynı → numaralı kanal; hiçbiri → `channel` yok, kayıt durur; hesap değişmiş → numaraya bakılmaz, yalnızca ad ve kategori. Gizli kategorideki favori listede hiç çıkmaz ama kaydı kalır.
- [x] **Testler, kayıt:** ikinci `toggle` kaydı `gone: true` yapar, 90 gün sonra düşer; geri eklenince `gone` kalkar. En çok 1.000 favori, 50 son izlenen; taşınca en eskisi düşer. `save` verisinde şifre, kullanıcı adı ve sunucu adresi yoktur.
- [x] Commit `Remember favourites and recent channels`

### Task 5: Canlı TV ekranı

**Files:** Create `tv/src/screens/menu.ts`. Modify `tv/src/screens/live.ts`, `tv/src/app.ts`, `app.css`, `uygulama.cjs`.

**Interfaces — Consumes:** `Viewer`, `BroadcastState`. **Produces:**

```ts
// menu.ts — üst satır: menü ve saat; durum düğmeleri de bu satırdadır
export function menu(items: { label: string; current?: boolean; run(): void }[]): { el: HTMLElement; press(action: Action): boolean; activate(on: boolean): void; tick(): void };
// live.ts
export interface LiveScreen extends Screen { update(): void; status(): void; reveal(channel: Channel): void; readonly channels: readonly Channel[] }
```

- [x] **Davranış ve tarayıcı testi:**
  - Kategori sütununun başında "Favoriler" ve "Son izlenenler" durur. Uygulama açılınca favori varsa Favoriler, yoksa ilk sağlayıcı kategorisi seçilidir.
  - Favori yoksa sağda "Bir kanalda sarı tuşa basın ya da denetimlerden Favori'yi seçin" yazar, kanal sütununa geçilmez. Listede olmayan favori soluktur ve "Listede yok" yazar; OK bir şey açmaz.
  - Sarı tuş odaktaki kanalı ekler ya da çıkarır; satırda küçük bir yıldız görünür. Favoriler açıkken çıkarılan kanalın yerine komşusu odaklanır, son favori çıkarılınca odak kategoriye döner.
  - Oynayan kanalın satırında küçük bir işaret durur.
  - Listenin ilk satırında yukarı → üst satır: "Canlı TV", "Ara" ve varsa "Yeniden dene", "Hesabı değiştir". Aşağı listeye döner.
  - Altta çalışan renkli tuşların adı yazar: sarı "Favori", mavi "Ara" (Karar 6); yalnızca TV bu tuşları destekliyorsa.
  - `reveal(channel)`: kanalın kategorisini açar, odağı ona getirir. Liste Sol ya da CH ile açıldıysa Geri oynatıcıya döner (Karar 2).
  - Liste yenilenince "Favoriler"deki odak da kimliğiyle korunur; her adımda tek odak.
- [x] Commit `Show favourites and recent channels in the list`

### Task 6: Oynatıcı denetimleri

**Files:** Modify `tv/src/screens/player.ts`, `tv/src/player.ts`, `vault.ts`, `app.ts`, `app.css`, `player.test.ts`, `uygulama.cjs`.

**Interfaces — Produces:**

```ts
// player.ts
export type Shape = "auto" | "fit" | "fill"; // AUTO_ASPECT_RATIO, LETTER_BOX, FULL_SCREEN
shape(shape: Shape): void;                    // oynarken hemen, sonraki yayınlarda da
// vault.ts: Entries'e `ayarlar: { shape?: Shape }` eklenir
```

- [x] **Davranış ve tarayıcı testi** (tasarımdaki "Oynatırken tuşlar" tablosu, canlı sütunu):
  - OK, Yukarı ve Aşağı denetimleri açar; 5 saniye dokunulmazsa kapanır, tuş süreyi yeniler. Geri önce denetimleri kapatır, sonra listeye döner.
  - Denetimler: "Kanallar", "Önceki kanal", "Favori" (dolu ya da boş yıldız), "Görüntü" ve o anki değeri. Üstünde logo, numara ve ad; program varsa adı, saatleri, ilerlemesi ve sonraki (Görev 7). Sağ üstte saat. Ölçüler taslaktan: kenar 96, alt 56, başlık 104 px, düğme 72 px.
  - Denetimler kapalıyken Sol ya da CH'ye basma listeyi oynayan kanalda açar, Sağ önceki kanala döner; önceki yoksa bir şey olmaz. Denetimler açıkken Sol ve Sağ düğmeler arasında gezer.
  - Sarı favoriyi değiştirir ve kısa bir onay yazar: "Favorilere eklendi" ya da "Favorilerden çıkarıldı". Mavi ve "Görüntü" seçenek listesini açar: "Otomatik", "Sığdır", "Doldur"; seçim hemen uygulanır ve kasaya yazılır.
  - Denetimler yalnızca yayın oynarken açılır; `stopped` ekranının düğmeleri değişmez.
- [x] Commit `Add the player controls`

### Task 7: Program bilgisi

**Files:** Create `tv/src/guide.ts`, `tv/test/guide.test.ts`. Modify `screens/live.ts`, `screens/player.ts`, `app.ts`, `app.css`, `uygulama.cjs`.

**Interfaces — Produces:**

```ts
export class Guide {
  constructor(deps: { fetch: Fetch; now(): number });
  of(source: Source, channel: Channel): Promise<Programme[]>; // süren ve sonrakiler; M3U'da ve hatada boş
  clear(): void; // hesap değişti
}
```

- [x] **Testler:** aynı kanal süren program bitene kadar yeniden istenmez, bitince istenir; boş yanıt 10 dakika hatırlanır; en çok 200 kanal tutulur, aynı anda en çok 2 istek; hata boş liste verir ve 1 dakika sonra yeniden denenir; M3U'da istek gitmez.
- [x] **Ekran:** listede odak 300 ms durunca sağ altta program adı (64 px), saatleri, ilerleme çizgisi ve sonraki program; bilgi yoksa alan boş kalır, "bilgi yok" yazılmaz. Geç gelen yanıt başka kanalın altında görünmez. Oynatıcı denetimlerinde ve açılma ekranında aynı bilgi ("46 dk kaldı, sonra …"). İlerleme dakikada bir yenilenir.
- [x] Commit `Show what is on`

### Task 8: Arama

**Files:** Create `src/core/search.ts`, `tv/src/screens/search.ts`, `test/core/search.test.ts`. Modify `src/core/stremio.ts` (içe aktarır), `tv/src/app.ts`, `app.css`, `uygulama.cjs`.

**Interfaces — Produces:**

```ts
// src/core/search.ts — stremio.ts'ten olduğu gibi taşınır
export function search<T>(items: T[], nameOf: (item: T) => string, query: string): T[];
// screens/search.ts
export function searchScreen(deps: { channels(): { channel: Channel; category: string }[]; onOpen(channel: Channel): void; /* menü, resimler */ }): Screen;
```

- [x] **Testler:** taşıma öncesi ve sonrası `test/core/stremio.test.ts` değişmeden geçer. `simsek`, `ŞİMŞEK` ve `şimşek spor` aynı kanalı bulur; adı sorguyla başlayan önce gelir.
- [x] **Davranış ve tarayıcı testi:** "Ara" ya da mavi tuş ekranı açar, yazı alanı ve TV klavyesi hemen açılır. Yazdıkça (200 ms duraklayınca) sonuç gelir; en çok 200 kanal: numara, logo, ad ve kategorisi. Klavyede Bitti ilk sonuca, sonuç yoksa yazı alanına odaklanır. Sonuç yoksa "Bulunamadı. Gizli kategorilerde aranmadı." OK kanalı açar; CH kanalın kendi kategorisinde ilerler. Geri listeye döner; yeniden açılınca son yazılan durur. Yetişkin kategorisindeki kanal çıkmaz. 20.000 kanalda sonuç 300 ms içinde gelir (Chromium 120'de ölçülür).
- [x] Commit `Search the channels`

### Task 9: Logolar

**Files:** Modify `tv/src/pictures.ts`, `screens/logo.ts`, `screens/live.ts`, `app.css`, `pictures.test.ts`, `uygulama.cjs`.

**Interfaces — Produces:**

```ts
export interface Picture { bitmap: ImageBitmap; back?: string } // back: kartın düz zemin rengi
/** Dört köşesi aynı renkte ya da saydam olan resmin içeriği; böyle değilse resmin tamamı. */
export function contentBox(pixels: Uint8ClampedArray, width: number, height: number): { x: number; y: number; width: number; height: number; back?: string };
export const initials: (name: string) => string;
```

- [x] **Testler, `contentBox`:** ortasında küçük şekil olan beyaz dikey kart → şeklin kutusu, kenarında %6 pay, `back` beyaz; saydam kenar → `back` yok; köşeleri farklı fotoğraf → tamamı; tek renk resim → tamamı; zemin renginden az sapan sıkıştırma izleri (kanal başına 12) zemin sayılır.
- [x] **Testler, `initials`:** `TRT 1` → `TRT`, `HD KARADENİZ` → `KAR`, `A HABER` → `A H`, `24 TV` → `24`, `<b>` → harf kalmazsa ilk karakter; büyük harfe çevirme Türkçedir (`izmir tv` → `İZM`).
- [x] **Davranış:** kutu `back` varsa onun rengini alır. Logosu olmayan ya da açılamayan kanalın kutusunda baş harfler görünür. Kırpılan logo da büyütülmez; açılma ekranında en çok 460×260.
- [x] Commit `Make the channel logos readable`

### Task 10: 1. dilimden kalanlar

**Files:** Modify `tv/uygulama/index.html`, `tv/derle.mjs`, `tools/tara.mjs`, `src/core/m3u.ts`, ilgili testler.

- [x] `index.html`'e denetimde denenen içerik güvenlik ilkesi (yol haritasında yazılı); `--deneme` derlemesi `img-src http: https:` ekler. Tarayıcı testi bütün akışın ihlalsiz çalıştığını ve satır içi betiğin engellendiğini denetler.
- [x] `src/core/m3u.ts`: 8.192 karakterden uzun `#EXTINF` satırı ilk 8.192 karakteriyle okunur; 1 MB'lık tek satır 1 saniyede biter. Kısa satırların sonucu aynıdır.
- [x] `tara.mjs`: tırnaklı `--password`, tek tırnaklı `password='…'`, `Bearer <43 karakter>`, `"sunucu": "https://…"` (`.example` ve `localhost` dışında), iki nokta üst üste olmadan `DUID …`. `derle.mjs`: `localhost` yalnızca `http` ve `https` ile.
- [x] Commit `Close the gaps left from the first slice`

### Task 11: Denetim ve TV'de deneme

**Files:** Modify `docs/vitv-yol-haritasi.md`, `CLAUDE.md` gerekiyorsa.

- [ ] **Step 1: Bağımsız denetim** (`superpowers:requesting-code-review`) ve `security-review`. Bulgular düzeltilir; `npm run check`, `npm run e2e`, `npm run tv:e2e` yeniden geçer.
- [ ] **Step 2: TV'ye kurma, kullanıcıya sorulur** (`tvde-dene`). Üstüne kurmak kayıtlı hesabı siler, kod yeniden onaylanır. Boş "ViTV" ve "ViTV Deneme"nin TV'den kaldırılması ve `bizimtv-prova`'nın Cloudflare'den silinmesi ayrı ayrı sorulur; ikisi de onaylanırsa `tv-deneme/`, `mock/prova.ts`, `mock/yayin.ts`, `wrangler.prova.jsonc` ve testi depodan çıkar.
- [ ] **Step 3: TV'de bakılacaklar:**
  - Uygulama güvenlik ilkesiyle açılıyor. Açılmazsa ilke çıkarılır ve yeniden kurulur.
  - Eski çözünürlüklü bir kanalın görüntüsü artık doğru oranda; "Görüntü"deki üç seçenek farklı görünüyor.
  - Ana Ekran'a çıkıp dönünce yayın açılıyor.
  - Modemin interneti kesilip verilince yayın kendisi dönüyor.
  - Aynı hesap telefonda açılınca ViTV en çok iki kez deniyor, sonra nedenini yazıyor.
  - CH ile hızlı geçiş, CH'ye basma, sarı ve mavi tuş, arama ve TV klavyesi çalışıyor.
  - 20 dakika izlenir: kopma, kesik ses ya da takılma oldu mu, kendisi düzeldi mi?
- [ ] **Step 4: Sonuç** yol haritasına yazılır, 3. dilimin planına geçilir. `main`'e alma ayrıca sorulur.

## Bu dilimde bitti sayılması için

- 20 dakikalık canlı yayında her kopma kendiliğinden düzeliyor ya da nedeni yazıyor.
- Aynı hesap başka cihazda açılınca ViTV en çok iki kez deneyip duruyor.
- İnternet kesilip gelince yayın kendisi dönüyor.
- Favoriler ve son izlenenler uygulama kapanıp açılınca duruyor.
- CH, sayı ve renkli tuş kullanmadan her işe ulaşılıyor.
- Eklentinin testleri değişmeden geçiyor.
