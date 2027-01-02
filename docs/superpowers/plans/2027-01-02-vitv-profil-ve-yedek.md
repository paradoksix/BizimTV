# ViTV uygulaması, 4. dilim 1. bölüm (profil ve yedek) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Durum:** kullanıcı onayladı (2027-01-02); `superpowers:executing-plans` ile tek oturumda yapılır.

**Goal:** Yeni sürüm kurulup telefondan kod onaylanınca favoriler, kalınan yerler, izlendi işaretleri, ayarlar ve profiller kendiliğinden geri gelsin; evdeki herkesin kendi profili olsun.

**Architecture:** Bütün kayıtlar, son değişenin kazandığı ve silinenin iz bıraktığı iki tür parçada durur: bir `ortak`, profil başına bir `profil-<kimlik>`. Saf bir birleştirme modülü (`merge.ts`) iki kopyayı birleştirir; `Backup` sunucuyla konuşur ve okuyup birleştirmeden hiçbir parçayı yazmaz. `Profiles` açık profili tutar, `Viewer` onun verisiyle çalışır.

**Tech Stack:** 3. dilimdeki gibi: TypeScript 7, esbuild, Vitest 5, Playwright + Chromium 120. Yeni bağımlılık yok. Sunucu yayında ve değişmez (`src/worker/tv.ts`).

**Spec:** `docs/superpowers/specs/2026-12-27-vitv-design.md` ("Yedek", "Cihazda saklama", "Ekranlar ve gezinme"), `docs/tizen-uygulamasi-ozellikler.md` 1. bölüm "İzleyen profili" ve "Yedek". Sunucu yolları: `docs/superpowers/plans/2026-12-27-vitv-sunucu.md`, "Sunucu yolları".

## Global Constraints

- Depo herkese açık: sunucu adresi, sağlayıcı adı, gerçek hesap, DUID, TV'nin adresi yazılmaz. Uydurma değerler yalnızca `panel.example`, `kullanici`, `parola`.
- **Yedeğe girmeyenler:** hesap, M3U adresi, listeler, cihaz anahtarı, IPTV şifresi. Bunu sınayan bir test vardır.
- **TV, bir parçayı bu açılışta okuyup birleştirmeden yazmaz.** Boş TV'nin dolu yedeği silmesini önleyen kural budur.
- Her parça en çok 1.048.576 bayt. Profil başına 1.000 favori, 50 son izlenen, 300 kalınan yer, 3.000 izlendi; taşınca en eskisi düşer. Silindi izi 90 gün durur.
- En çok 5 profil. Profil bir ad (en çok 20 karakter) ve renktir; şifresi yoktur.
- Sunucuya ulaşılamazsa uygulama aynen çalışır. Hata yalnızca koduyla anılır; adres, kullanıcı adı, şifre yazılmaz.
- En düşük sürüm Tizen 9.0 (Chromium 120). "Since : 10.0" yazan API kullanılmaz. Çalışma anında dış paket yok. `src/worker` ve `public/` değişmez; eklentiye dokunulmaz.
- Her işe yön tuşları, OK ve Geri ile ulaşılır. Ekranda tek odak. Kullanıcının gördüğü metin Türkçedir.
- `main`'e almadan ve TV'ye kurmadan önce kullanıcıya sorulur.
- Önce başarısız test, sonra kod. Her görev `npm run check` ve `npm run tv:e2e` ile biter.

## Kararlar

1. **4. dilim ikiye bölünür.** Bu bölüm profil ve yedektir. Kategori gizleme ve sıralama, yetişkin kategorileri, buffer, program saati, hakkında ve eklenti sayfasına bağlantı ikinci bölümde, ayrı planla gelir. Nedeni: her kurulum veriyi sildiği için yedek önce gerekiyor.
2. **Profile özel:** favoriler, son izlenenler, kalınan yerler, izlendi işaretleri, ses ve altyazı dili, altyazı görünümü. **Ortak:** görüntü oranı, sıradaki bölümün kendiliğinden açılması ve geri sayımı, profillerin listesi, "Açılışta kim izliyor diye sor".
3. **Yeni kurulan TV** yedekte tek profil bulursa onu açar, birden çoksa "Kim izliyor?" sorar.
4. **Yedek gelene kadar ana sayfa en çok 8 saniye bekler** ("Favorileriniz ve kaldığınız yerler geliyor"); sonra yedeksiz açılır, yedek gelince ekran yenilenir.
5. **Yeni sürümün tanımadığı alanlar korunur:** birleştirme bilmediği alanı atmaz. Böylece eski sürümlü bir TV, ikinci bölümde eklenecek gizli kategorileri silmez.
6. **Kumandayla girilen hesapta** yedek Ayarlar > "Yedeği bağla" ile, telefondaki sayfada "Yalnızca yedeği bağla" seçilerek açılır. Sayfada bu seçenek bugün vardır.

## Dosyalar

| Dosya | İş |
|---|---|
| `tv/src/merge.ts` (yeni) | Parçaların biçimi, denetimi, birleştirme, 1 MB'a sığdırma. Yalnızca veri alır, veri döndürür |
| `tv/src/profiles.ts` (yeni) | Profiller, açık profil, ortak ve profile özel ayarlar; kasaya yazar |
| `tv/src/backup.ts` (yeni) | Sunucudan okuma, yazma, çakışma, zamanlama, durum |
| `tv/src/screens/profiles.ts` (yeni) | "Kim izliyor?" ve profil düzenleme |
| `tv/src/viewer.ts`, `vault.ts`, `types.ts`, `pairing.ts`, `app.ts` | Genişler |
| `tv/src/screens/menu.ts`, `settings.ts`, `home.ts`, `pairing.ts`, `tv/src/app.css` | Profil düğmesi, yeni ayar satırları, bekleme yazısı |

## Review Focus

1. **Yeni kurulan boş TV'de yedek okunamadan kanal favori yapılır** → sunucudaki dolu yedek ezilmez; okununca ikisi birleşir (Görev 3, 4).
2. **Film izlenirken TV fişten çekilir ya da Ana Ekran'a çıkılır** → yerel kayıt durur; yedeğe gitmeyen değişiklik sonraki açılışta gider (Görev 3, 4).
3. **Aynı film iki TV'de izlenir, birinde favoriden çıkarılır** → son değişen kazanır, çıkarılan favori geri gelmez (Görev 1).
4. **Yedek bozuk, başka sürümden ya da elle değiştirilmiş gelir** → uygulama açılır, tanınan kayıtlar alınır, dolu yerel kayıt boşla değişmez (Görev 1, 3).
5. **Açık profil silinir ya da film oynarken profil değiştirilir** → yarım kalan yer doğru profile yazılır, ekranda kalan eski favoriler görünmez (Görev 2, 5).

---

Her görevin adımları aynı sırayladır ve aşağıda yalnızca testler ile kararlar yazar: **(1)** testleri yaz, **(2)** koş, adı geçen eksik yüzünden başarısız olduğunu gör, **(3)** kodu yaz, **(4)** koş, geçtiğini gör, **(5)** `npm run check` ve `npm run tv:e2e`, commit, dala gönder.

### Task 1: Parçalar ve birleştirme

**Files:** Create `tv/src/merge.ts`, `tv/test/merge.test.ts`. Modify `tv/src/types.ts`, `viewer.ts`, `tv/test/viewer.test.ts`.

**Interfaces — Produces:**

```ts
// types.ts
export interface Timed<T> { value: T; at: number }
export interface ProfileMark { id: string; name: string; color: ProfileColor; at: number; gone?: true }
export type ProfileColor = "red" | "orange" | "yellow" | "green" | "cyan" | "blue" | "purple" | "pink";
/** Değerler değiştikleri anla birlikte tutulur; son değişen kazanır. */
export type Prefs<T> = { [K in keyof T]?: Timed<T[K] | null> }; // null: kaldırıldı
export interface SharedPart { v: 1; profiles: ProfileMark[]; settings: Prefs<SharedSettings> }
export interface ProfilePart extends Required<ViewerData> { v: 1; prefs: Prefs<ProfileSettings> }
export type SharedSettings = Pick<TvSettings, "shape" | "auto" | "lead"> & { ask?: boolean };
export type ProfileSettings = Pick<TvSettings, "audio" | "subtitle" | "look">;
// merge.ts
export function readShared(raw: unknown): SharedPart;     // tanınmayan kayıt atılır, tanınmayan alan korunur
export function readProfile(raw: unknown): ProfilePart;
export function mergeShared(a: SharedPart, b: SharedPart, now: number): SharedPart;
export function mergeProfile(a: ProfilePart, b: ProfilePart, now: number): ProfilePart;
export function fit(part: ProfilePart, maxBytes: number): ProfilePart; // önce silindi izleri, sonra en eski izlenenler düşer
export const isEmpty: (part: ProfilePart) => boolean;
```

- [ ] **Testler, birleştirme:** kayıtların anahtarı hesap özeti ve öğe numarasıdır. İki kopyada yalnızca birinde olan kalır; ikisinde de olanın `at`'i büyük olanı kalır; silindi izi daha yeniyse öğe geri gelmez, daha eskiyse gelir; `mergeProfile(a, b)` ile `mergeProfile(b, a)` aynıdır ve kendisiyle birleşince değişmez. 90 günü geçen iz düşer. Sınırlar birleşmeden sonra da geçerlidir. Ayarda son değişen kazanır, `null` eskisini siler.
- [ ] **Testler, okuma (Review Focus 4):** `undefined`, `"x"`, `{v: 2}`, alanı eksik kayıt, `at`'i gelecekte (şimdiden 1 gün sonrası) olan kayıt, 5.000 karakterlik ad. Hiçbiri hata vermez; geçerli kayıtlar alınır, gelecekteki `at` şimdiye çekilir, ad 200 karakterde kesilir. `{v: 1, hidden: [...]}` içindeki tanınmayan `hidden` birleştirmeden sonra da durur.
- [ ] **Testler, `fit`:** 1.000 favori, 300 kalınan yer, 3.000 izlendi, hepsinin adı 200 karakter ve birer o kadar silindi izi olan profil 1.048.576 bayta sığar; favori ve kalınan yerlerden hiçbiri düşmez.
- [ ] **`Viewer.remove`:** son izlenenlerden çıkarılan da silindi izi bırakır; yoksa yedekten geri gelirdi.
- [ ] Commit `Merge two copies of what a viewer watched`

### Task 2: Profiller

**Files:** Create `tv/src/profiles.ts`, `tv/test/profiles.test.ts`. Modify `tv/src/vault.ts`, `viewer.ts`, `app.ts`.

**Interfaces — Produces:**

```ts
// vault.ts: Entries'e `ortak: SharedPart`, `profiller: Record<string, ProfilePart>`, `acik: string` eklenir;
//           `izleyen` ve `ayarlar` yalnızca okunur, ilk profile taşınınca silinir
// viewer.ts
load(data: ViewerData): void; // başka profilin kayıtlarına geçer; bağlı liste kalır
// profiles.ts
export class Profiles {
  constructor(saved: { shared?: SharedPart; parts?: Record<string, ProfilePart>; active?: string; viewer?: ViewerData; settings?: TvSettings },
    deps: { now(): number; newId(): string; save(change: { shared?: SharedPart; parts?: Record<string, ProfilePart>; active?: string }): void; onChange(): void });
  get list(): ProfileMark[];           // silinmişler yok, eklenme sırasıyla
  get active(): ProfileMark;
  get settings(): TvSettings;          // ortak ve açık profilin ayarları birlikte
  get part(): ProfilePart;
  setting(change: Partial<TvSettings>): void; // alanı kendi yerine yazar
  keep(data: ViewerData): void;        // açık profilin kayıtları
  add(name: string, color: ProfileColor): ProfileMark | undefined; // 5'ten sonra undefined
  edit(id: string, name: string, color: ProfileColor): void;
  remove(id: string): boolean;         // son profil silinemez; açık profil silinince ilkine geçilir
  open(id: string): void;
  /** Sunucudan gelen parçaları birleştirir; birleşmiş hâli döndürür. */
  absorb(shared: SharedPart | undefined, parts: Record<string, ProfilePart>): void;
  get parts(): { shared: SharedPart; profiles: Record<string, ProfilePart> };
}
```

- [ ] **Testler, kuruluş:** kayıt yokken adı "Profil 1" olan tek profil kendiliğinden oluşur. 3. dilimin `izleyen` ve `ayarlar` kayıtları ilk profile geçer, hiçbir favori kaybolmaz.
- [ ] **Testler, ayırma (Review Focus 5):** bir profilin favorisi ötekinde görünmez; `setting({ audio })` yalnızca açık profili, `setting({ lead })` hepsini değiştirir. Açık profil silinince ilk profile geçilir ve silinenin verisi kasadan kalkar. Son profil silinemez. Altıncı profil eklenmez. Ad boşsa "Profil N" olur, 20 karakterde kesilir.
- [ ] **Testler, `absorb`:** kendiliğinden oluşan ve boş profil, gelen ortak parçada profil varsa atılır; içinde kayıt varsa kalır. Gelen tek profilse açılır; birden çoksa `active` seçilmemiş sayılır ve ekran sorar. Silinmiş profil geri gelmez.
- [ ] Commit `Keep each viewer's records apart`

### Task 3: Yedekçi

**Files:** Create `tv/src/backup.ts`, `tv/test/backup.test.ts`.

**Interfaces — Produces:**

```ts
export type BackupState =
  | { kind: "off" }                       // TV bağlı değil
  | { kind: "reading" }
  | { kind: "ok"; at?: number }           // at: sunucudaki son yazım
  | { kind: "waiting" }                   // ulaşılamıyor, yeniden denenecek
  | { kind: "removed" }                   // 401: "Bu TV sunucudan kaldırıldı"
  | { kind: "refused"; code: string };    // 413, cok_parca, 500
export class Backup {
  constructor(deps: { server: string; deviceKey: string; fetch: Fetch; now(): number;
    local(): { shared: SharedPart; profiles: Record<string, ProfilePart> };
    onRemote(shared: SharedPart | undefined, parts: Record<string, ProfilePart>): void; onState(state: BackupState): void });
  /** Okur, birleştirir, fark varsa yazar. Bitince ya da `waitMs` dolunca çözülür. */
  start(waitMs?: number): Promise<void>;
  /** `progress`: yalnızca kalınan yer değişti. */
  changed(progress?: boolean): void;
  flush(): void;
  stop(): void;
  get state(): BackupState;
}
```

- [ ] **Testler, kural (Review Focus 1):** okuma başarısızken `changed()` ve `flush()` hiçbir `PUT` göndermez; okuma başarılı olunca birleşmiş parça bir kez yazılır. Bir parçanın okunması ötekini yazmaya izin vermez. Yerel kopya sunucudakiyle aynıysa `PUT` gitmez.
- [ ] **Testler, zamanlama:** değişiklikten 30 saniye sonra tek istek; bu arada gelen değişiklikler aynı istektedir. Yalnızca kalınan yer değiştiyse 5 dakika. `flush()` beklemez. Yalnızca değişen parça yazılır.
- [ ] **Testler, çakışma:** 409'da okur, birleştirir, yeni numarayla yeniden yazar; art arda 3 çakışmadan sonra bir dakika bekler. Bu sırada yapılan yerel değişiklik kaybolmaz.
- [ ] **Testler, sorunlar (Review Focus 2, 4):** ağ yoksa 1, 2, 5, sonra 15 dakika arayla dener, gelince yazar. 401'de durur ve `removed` olur; `start()` yeniden bağlanınca sürer. 413'te `fit` daha küçük sınırla bir kez daha dener. `veri: null` gelen parça boş sayılır ve yerel kopya yazılır. Silinen profilin parçası `veri: null` ile silinir.
- [ ] **Testler, gizlilik:** gönderilen hiçbir gövdede `parola`, `kullanici`, `panel.example` ve cihaz anahtarı geçmez. Anahtar yalnızca `Authorization` başlığındadır.
- [ ] Commit `Back up and restore through the server`

### Task 4: Kurulumdan sonra geri gelme

**Files:** Modify `tv/src/app.ts`, `pairing.ts`, `screens/home.ts`, `tv/test/tarayici/uygulama.cjs`.

- [ ] **Davranış:** hesap telefondan alınıp "aldım" denince yedek okunur; ana sayfa en çok 8 saniye "Favorileriniz ve kaldığınız yerler geliyor" yazar. Açılışta `linked` ise yedek arkada okunur, ana sayfa beklemez. Duraklatınca, filmden ve kanaldan çıkınca, profil değişince ve Ana Ekran'a çıkınca `flush()` çağrılır. Uygulamadan çıkış en çok 1 saniye yazmayı bekler.
- [ ] **Tarayıcı testi, asıl iş:** birinci TV'de film yarıda bırakılır, kanal favori olur, altyazı görünümü değişir. Kaydı olmayan ikinci bir TV aynı sunucudan, telefonda yalnızca kod onaylanarak açılır: ana sayfada "Devam et" aynı yerden, "Favori kanallar" dolu, altyazı görünümü aynı.
- [ ] **Tarayıcı testi (Review Focus 1, 2):** ikinci TV'de `/tv/yedek/*` engellenir, kanal favori yapılır, engel kalkar → iki TV'nin favorileri birlikte durur, sunucudaki eski favori kaybolmaz. Ana Ekran'a çıkınca 30 saniye beklemeden istek gider.
- [ ] **Tarayıcı testi:** sunucu hiç yanıt vermezse ana sayfa 8 saniyede açılır ve her şey çalışır; telefondan "Kaldır" denince uygulama çalışmayı sürdürür, Ayarlar "Bu TV sunucudan kaldırıldı" yazar.
- [ ] Commit `Bring everything back after a new install`

### Task 5: Profil ekranları

**Files:** Create `tv/src/screens/profiles.ts`. Modify `tv/src/screens/menu.ts`, `app.ts`, `app.css`, `uygulama.cjs`.

- [ ] **Davranış ve tarayıcı testi, "Kim izliyor?":** profiller büyük renkli dairelerde, adın ilk harfi ve altında adı; sonda "Profil ekle" (5 profilde yoktur). OK profili açar ve ana sayfaya döner. Aşağı "Düzenle"ye iner: ad (TV'nin klavyesi), sekiz renk, "Sil" (onay ister: "Bu profilin favorileri ve kaldığı yerler silinir"). Son profilde "Sil" yoktur.
- [ ] Üst menünün sağında, saatin yanında profil düğmesi durur; sekmelerden Sağ ile ulaşılır. Açılışta profil sorulması: yalnızca birden çok profil varsa ve "Açılışta kim izliyor diye sor" açıksa ya da yeni kurulan TV'de hangi profilin açılacağı belli değilse. Geri, seçim zorunlu değilse önceki ekrana döner.
- [ ] **Testler (Review Focus 5):** profil değişince film ve yayın kapanır, kalınan yer eski profile yazılır; ana sayfa, canlı TV'nin favorileri, raflardaki işaretler ve altyazı görünümü hemen yeni profilindir. Açık profil silinince ekran odaksız kalmaz. Uydurma ad `<img src=x onerror=…>` metin olarak kalır.
- [ ] Commit `Let everyone in the house have a profile`

### Task 6: Ayarlar'da yedek ve hesap

**Files:** Modify `tv/src/screens/settings.ts`, `screens/pairing.ts`, `tv/src/pairing.ts`, `app.ts`, `app.css`, `uygulama.cjs`.

- [ ] **Yeni satırlar:** "Profiller"; birden çok profil varsa "Açılışta kim izliyor diye sor"; "Yedek" (değeri "2 Ocak 20:15", "Bekliyor", "Bağlı değil" ya da "Kaldırıldı"); "Hesabı değiştir"; "Hesabı sil"; "Her şeyi sil".
- [ ] **Yedek:** bağlıysa OK hemen yedekler ve sonucu yazar. Bağlı değilse ya da kaldırıldıysa kod ekranını açar: "Telefondaki sayfada 'Yalnızca yedeği bağla'yı seçin". Yedek bağlanınca hesap değişmez, yedek okunur.
- [ ] **Silme, ikisi de onay ister.** "Hesabı sil": "TV'deki IPTV hesabı ve kanal listesi silinir. Favoriler ve profiller kalır."; sonra kod ekranı açılır. "Her şeyi sil": "TV'deki hesap, profiller ve bütün kayıtlar silinir. Sunucudaki yedek silinmez; onu telefondaki sayfadan silebilirsiniz."; önce `POST /tv/ayril` denenir, yanıt beklenmeden kasa boşaltılır, kod ekranı açılır.
- [ ] **Testler:** hesap silinip aynı hesap yeniden gönderilince favoriler yerindedir. "Her şeyi sil"den sonra IndexedDB'de yalnızca yeni cihaz anahtarı ve şifreleme anahtarı vardır, süren işlerden hiçbiri sonradan kayıt yazmaz; kod yeniden onaylanınca yedek geri gelir. Onayda Geri hiçbir şeyi silmez.
- [ ] Commit `Manage the backup and the account from settings`

### Task 7: Denetim ve TV'de deneme

**Files:** Modify `docs/vitv-yol-haritasi.md`.

- [ ] **Step 1: Bağımsız denetim** (`superpowers:requesting-code-review`) ve güvenlik denetimi. Önemli bulgular önce başarısız testle üretilip düzeltilir; `npm run check`, `npm run e2e`, `npm run tv:e2e` yeniden geçer.
- [ ] **Step 2: TV'ye kurma, kullanıcıya sorulur** (`tvde-dene`). Bu kurulum son kez siler: TV'deki sürümde yedek yoktur.
- [ ] **Step 3: TV'de bakılacaklar:** favori ve yarım film oluşturulur, Ayarlar'da yedeğin saati görülür; aynı sürüm **ikinci kez** kurulur, kod onaylanınca hepsi geri gelir; Ana Ekran'a çıkarken giden son yazma yetişiyor mu; profil değiştirme; 3. dilimden bekleyen altyazı görünümü ve sarma hızı.
- [ ] **Step 4: Sonuç** yol haritasına yazılır; 4. dilimin ikinci bölümünün planına geçilir.

## Bu bölümde bitti sayılması için

- Üstüne yeni sürüm kurulur; telefondan kod onaylanınca favoriler, kalınan yerler, ayarlar ve profiller geri gelir.
- Boş bir TV dolu yedeğin üstüne yazamaz.
- Her profilin favorileri ve kaldığı yerler ayrıdır.
- Hesap sorun yokken de değiştirilebilir ve silinebilir.
- 2. ve 3. dilimin davranışı ve eklentinin testleri bozulmaz.
