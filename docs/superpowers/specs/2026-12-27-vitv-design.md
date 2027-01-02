# ViTV: tasarım

Tarih: 27 Aralık 2026 · Durum: onaylandı (27 Aralık 2026)

Kapsam listesi `docs/tizen-uygulamasi-ozellikler.md`, TV'de ölçülenler ve platform tuzakları `docs/vitv-yol-haritasi.md` içindedir. Bu belge onları yinelemez, üstlerine kurulur. **(öneri)** yazan kararları Claude verdi; kullanıcı belgeyi değişiklik istemeden onayladı.

## Amaç

Kullanıcı canlı TV, film ve diziyi Samsung TV'sinde kumandayla rahat gezilen tek bir uygulamada izlesin. Bugün aynı içeriğe Stremio'dan ulaşıyor; kopan yayın orada geri gelmiyor, ekranlar canlı TV'ye göre yapılmamış. Bu ikinci cümle Claude'un okumasıdır; kullanıcı "yanlış diyemem" dedi.

## Hedefler

1. Kopan yayın kendiliğinden geri gelir ya da neden gelmediği yazar.
2. Hesap telefondan tek onayla TV'ye geçer, TV'de bir şey yazılmaz.
3. Yeni sürüm kurulunca favoriler, profiller ve kalınan yerler geri gelir.
4. Her işe yön tuşları, OK ve Geri ile ulaşılır.
5. 20.000 kanallık listede gezinme akıcı kalır.

## İlk sürümde olmayacaklar

Kapsam belgesinin 2. ve 3. bölümleri. Mağazaya başvuru da ilk sürümden sonradır; ama sonradan pahalı olacak mağaza kurallarına (Geri tuşu, ekran koruyucu, ağ kesintisi, arka plan) baştan uyulur.

## Başarısızlık sayılacak durumlar

- Hesap bilgisinin depoda, kayıtta, ekrandaki bir hatada ya da tanılamada görünmesi.
- Yayındaki eklentinin bozulması ya da hesabının ViTV yüzünden değişmesi.
- Boş bir TV'nin dolu yedeğin üstüne yazması.
- ViTV ile başka bir cihazın aynı hesapta birbirini durmadan kesmesi.
- Kumandanın nerede olduğunun ekrandan anlaşılmaması.

## Sınırlar

- En düşük sürüm Tizen 9.0 (Chromium 120). Kullanıcının TV'si 10.0 olduğundan eski motorda çıkacak hatayı TV göstermez; arayüz testleri Chromium 120'de koşar.
- Kullanıcının hesabı tek bağlantılıdır ve yalnızca TS verir. Kapatılmamış bir yayın sonrakini engeller.
- Uygulamanın bütün kodu paketin içindedir, uzaktan kod yüklenmez. Çalışma anında dış paket yoktur.
- Depo herkese açıktır. Sunucunun adresi depoya girmez; paketlerken git'in görmediği `tv/yerel.json` dosyasından okunur.
- `main`'e giren her şey canlı eklentiyi yeniden yayına çıkarır; önce kullanıcıya sorulur.

## Yaklaşımlar

| Yol | Artısı | Eksisi |
|---|---|---|
| **1. Hazır arayüz paketi olmadan, düz TypeScript (seçilen)** | En hafifi. TV'de ölçülen tek yol: 20.000 kanalda 50 kare/sn. Eskiyecek parça yok | Odak ve uzun liste parçaları elle yazılıp sınanır; ilk ekran geç çıkar |
| 2. Hazır arayüz paketi | Ayarlar gibi ekranlar çabuk yazılır | Dışarıdan kod ve bakım getirir, uzun listeler yine elle hızlandırılır, TV'de denenmedi |
| 3. Her şeyi tek yüzeye çizmek | Hareketler en akıcı olabilir | En çok iş; yazı girişi ve her ekran baştan kurulur, taslaklardan yararlanılamaz, TV'de denenmedi |

Kullanıcı 1'i seçti (2026-12-27). Gerekçe: "performansı da çok düşürmesin".

## Yapı

```
Telefon ──parola, kod──▶ Sunucu (eklentiyle ortak Worker)
                          ├─ Profile  eklentinin kaydı, değişmez
                          └─ Tv       eşleştirme, bağlı TV'ler, yedek   (yeni)
                             ▲  │ hesap (bir kez), yedek
                             │  ▼
Samsung TV: ViTV ──listeler, yayın──▶ IPTV sağlayıcısı
```

Yayın ve listeler sunucudan geçmez.

**Kod yeri**

- `src/core`: ortak. Chromium 120'ye uyarlanır; indirme sınırı ve istek başlıkları çağırandan gelir, eklentinin değerleri aynı kalır.
- `src/worker/tv.ts`: yeni `Tv` Durable Object. `wrangler.jsonc` içindeki `exports`'a eklenir.
- `public/iptv.html`: ikinci sayfa. `PRODUCT.md` ve `DESIGN.md` ona da uyar.
- `tv/`: uygulama. Kaynak ve testler `tv/src`, `tv/test`; Tizen projesi `tv/uygulama`, içine yalnızca derleme çıkar.

**Uygulamanın parçaları.** Her biri tek başına sınanır; ekranlar AVPlay'e, ağa ya da depoya doğrudan dokunmaz.

| Parça | İşi | Bağlandığı |
|---|---|---|
| Oynatıcı | Aç, kapat, sar, iz değiştir. Komutları sıraya koyar; en son istek kazanır | AVPlay |
| Bekçi | Kopma ve donmayı anlar, yeniden açmaya karar verir. Yalnızca olay ve saat alır, karar döndürür | — |
| Kitaplık | Listeleri yükler, arar, gizlenenleri süzer | `src/core` |
| Kasa | Cihazdaki şifreli kayıt | IndexedDB, `crypto.subtle` |
| İzleyen | Profiller, favoriler, geçmiş, kalınan yer, birleştirme | Kasa |
| Yedekçi | Değişeni sunucuya yazar, kurulumdan sonra geri alır | Sunucu, İzleyen |
| Gezinme | Tuşu odağa ve ekrana çevirir; geri yığını | — |
| Uzun liste | Yalnızca görünen satırları çizer | — |
| Görsel yükleyici | Afiş ve logoyu gösterileceği boyda çözer, seçili öğenin ışığını üretir | Ağ |
| Ekranlar | Yukarıdakileri birleştirir | — |

## Eşleştirme

1. TV rastgele 256 bitlik bir cihaz anahtarı üretir, sunucudan kod ister. Ekranda 8 karakterlik kod (karışan 0/O, 1/I/L yok) ve QR görünür. QR, kodu adresin `#` bölümünde taşır; kod sunucu kayıtlarına düşmez.
2. Kullanıcı telefonda `/iptv` sayfasını açar, eklentinin kurulum parolasıyla girer. QR'dan geldiyse kod doludur.
3. Sayfa TV'nin model adını ve kodu gösterir, "TV'nizde şu an bu kod görünüyor mu?" diye sorar; onay penceresi de kodu yineler. Kullanıcı kayıtlı hesaplardan birini ya da "Başka hesap yaz"ı seçer. Kayıtlı hesap yalnızca sunucu adı ve maskeli kullanıcı adıyla görünür, şifre hiç gösterilmez.
4. "TV'ye gönder" ayrı bir onay ister.
5. TV hesabı alır, kasaya yazar, sunucuya "aldım" der; geçici kopya o anda silinir. "Aldım" gelmezse 10 dakika sonra silinir. Yanıt yolda kaybolursa TV bu süre içinde yeniden isteyebilir.
6. TV bağlantıyı sınar, yedeği alır, ana sayfayı açar.

**Kurallar**

- Kısa kod hiçbir zaman hesabı vermez: hesabı yalnızca kodu isteyen TV, kendi anahtarıyla alır. Kodu onaylamak için kurulum parolası gerekir.
- Yanlış kod sınırı 10 dakikada 10'dur ve giriş kilidinden ayrıdır. Aynı anda en çok 5 bekleyen kod olur; doluysa TV "Birazdan yeniden deneyin" yazar.
- Sunucu cihaz anahtarının kendisini değil SHA-256 özetini saklar.
- Geçici hesap kaydı `CONFIG_KEY` ile şifreli durur, `Profile`'a dokunmaz ve `kaydet` yolunu kullanmaz.
- **Hesap telefonda ayrıca şifrelenmez (öneri).** Yol haritasındaki "sunucu yalnızca şifreli metin görsün" önerisinden vazgeçildi: kayıtlı hesap zaten bu sunucudadır, sunucu kullanıcınındır ve bağlantı HTTPS'tir. Ek katman korumayı artırmaz, elle yazılan kodda da çalışmaz.
- **Sayfa hesabı sağlayıcıda sınamaz**, yalnızca biçimine bakar. TV'nin bağlanabildiği bir sağlayıcı bulutu engelliyor olabilir.
- Yedek yol: TV'de "Kumandayla gir". Sunucuya ulaşılamasa da çalışır; yedek olmaz ve bunu yazar. Sonradan Ayarlar > Yedek'ten kod alınır; sayfada "Yalnızca yedeği bağla" seçilince TV'deki hesap değişmez.

**`/iptv` sayfasında bulunanlar:** TV'ye hesap gönderme; bağlı TV'ler (ad, son yedek zamanı, "Kaldır"); "Yedeği sil". TV'deki hesabı göstermez ve uzaktan değiştirmez; hesap değiştirmek yeni kodla yeniden göndermektir. Oynatma ayarları yalnızca TV'dedir **(öneri)**.

Her yeni sürüm kurulumunda TV yeni bir cihaz olarak bağlanır. En çok 10 TV tutulur; yenisi gelince en uzun süredir görünmeyen düşer.

"Kaldır" TV'nin yedek yetkisini keser, TV'deki hesabı silmez; sayfa bunu yazar. TV sonraki yedekte "Bu TV sunucudan kaldırıldı" gösterir. Eklentinin "Her şeyi sil"i ViTV'nin kayıtlarına dokunmaz, iki sayfa da birbirini anar.

**Sunucu yolları.** TV: `/tv/esles` (kod iste, durumu sor, "aldım" de), `/tv/yedek/<parça>` (oku, yaz), `/tv/ayril`, `/tv/yokla` (internet yoklaması; kimlik istemez, bilgi vermez). Öteki yollarda kimlik `Authorization: Bearer <cihaz anahtarı>`; çerez kullanılmaz, bu yüzden bu yollar her kökenden isteği ve `OPTIONS`'ı kabul eder. Sayfa: `/api/tv/*`, bugünkü oturum ve aynı köken denetimiyle.

## Yedek

**Giren:** profiller, favoriler, son izlenenler, kalınan yerler, izlendi işaretleri, gizlenen kategoriler ve sıra, dil tercihleri, ortak ayarlar. **Girmeyen:** hesap, M3U adresi, listeler, cihaz anahtarı. Sunucuda `CONFIG_KEY` ile şifreli durur.

- Bir ortak parça ve profil başına bir parça vardır; her biri en çok 1 MB. Profil başına sınır: 1.000 favori, 50 son izlenen, 300 kalınan yer, 3.000 izlendi; taşınca en eskisi düşer.
- **TV yedeği bir kez okuyup birleştirmeden yazmaz.** Boş TV'nin yedeği silmesini önleyen kural budur.
- Kurulumda kendiliğinden oluşan boş profil, yedekte profil varsa atılır; yoksa her güncelleme bir profil eklerdi. Yedek gelmeden o profile bir şey eklendiyse: yedekte tek profil varsa ona katılır, birden çoksa ayrı kalır. Yedekten birden çok profil gelirse "Kim izliyor?" sorulur.
- Kurulumdan sonra ana sayfa yedeği en çok 8 saniye bekler.
- Yedek açılışta, ana sayfaya ve uygulamaya dönünce okunur; son okumadan 5 dakika geçmediyse yinelenmez. Film ya da yayın sürerken gelen değişiklik oynatma bitince uygulanır.
- Yazarken TV, bildiği sürüm numarasını gönderir. Sunucudaki daha yeniyse yazma geri çevrilir; TV okur, birleştirir, yeniden yazar.
- Birden çok TV aynı yedeği paylaşır; profiller ve favoriler ikisinde de aynı olur **(öneri)**.
- Birleştirme öğe öğedir, son değişen kazanır. Silinen öğe 90 gün "silindi" izi bırakır; yoksa öteki kopyadan geri gelirdi. Yeniden gösterilen kategorinin gizleme izi de 90 gün sonra düşer.
- Değişiklikten 30 saniye sonra toplu yazılır. Kalınan yer cihaza 30 saniyede bir, sunucuya duraklatınca, çıkınca ve 5 dakikada bir gider.
- Sunucuya ulaşılamazsa uygulama aynen çalışır, sonra yazar. Ayarlar son yedeğin zamanını gösterir.

**Öğe kimliği.** Kayıt; hesap özeti, öğe numarası, ad ve kategoriyi birlikte tutar. Hesap özeti sunucu ve kullanıcı adından üretilir, şifre girmez. Liste yüklenince sırayla bakılır: aynı hesap ve numara, ad da tutuyorsa odur; tutmuyorsa aynı ad ve kategoride tek öğe varsa ona bağlanır; o da yoksa ve hesap aynıysa numara geçerlidir (ad değişmiştir). Hiçbiri olmazsa kayıt silinmez, soluk durur ve "Listede yok" yazar.

## Cihazda saklama

- Kasa, dışarı verilemeyen bir AES-GCM anahtarıyla şifrelenir ve hesabı, son iyi listeyi, cihaz anahtarını ve izleyen kayıtlarını tutar. `localStorage` kullanılmaz.
- Kasa açılamazsa (anahtar silinmiş, kayıt bozuk) uygulama eşleştirme ekranını nedeniyle açar.
- Bu, meraklı bakışa ve kayıtlara sızmaya karşıdır; TV'nin deposunu ele geçirene karşı kesin koruma değildir.
- "Hesabı sil" onay ister; hesabı ve listeyi siler, izleyen kayıtları kalır. "Her şeyi sil" TV'de her şeyi siler, sunucudaki yedeğe dokunmadığını yazar.

## Listeler

- Açılışta son iyi liste hemen gösterilir, arkada yenisi okunur; odak yerinden oynamadan değişir. Uygulama açık kaldıkça 12 saatte bir ve Ayarlar'dan yenilenir.
- Yenileme başarısızsa eski liste kalır, nedeni küçük bir satırda yazar. Canlı, film ve dizi ayrı değerlendirilir; biri okunamazsa ötekiler yenilenir.
- Xtream yanıt vermezse eklentinin yaptığı gibi M3U'ya düşülmez: kanal numaraları değişir, favoriler boşa düşerdi.
- Kasaya yazılan kanal listesi de, film ve dizi listeleri gibi yaklaşık 10 milyon karakterle sınırlıdır: önce logolar, sonra sondaki kanallar düşer. O açılışta kanalların hepsi görünür.
- M3U kaynağında yalnızca kanallar vardır; Filmler ve Diziler menüde görünmez.
- Kanal numarası, sağlayıcının tam listesindeki sıradır; kategori gizlenince değişmez **(öneri)**.
- Logo ve afişler aynı anda en çok 4 indirmeyle, kaydırma durunca yüklenir; gösterileceği boyda çözülür, en çok 80'i bellekte kalır.

## Ekranlar ve gezinme

Görünüm kuralları yol haritasının 4. bölümündedir; ekranların taslakları kullanıcının Claude hesabındaki "ViTV ekran taslakları" sayfasındadır. Üst menü: Ana sayfa, Canlı TV, Filmler, Diziler, Ara; sağda saat, yuvarlak Ayarlar düğmesi (çark) ve profil (kullanıcı, 2027-01-02).

| Ekran | İçindekiler |
|---|---|
| Ana sayfa | Tam ekran son izlenen ve "Devam et"; altında izlemeye devam et, favori kanallar, son kanallar, yeni filmler. Geçmiş yoksa yeni eklenen bir film görünür |
| Canlı TV | Solda Favoriler, Son izlenenler ve kategoriler; ortada kanallar; sağ altta program. Oynayan kanal varsa arkada sürer |
| Filmler, Diziler | Kategori başına bir raf; ışık ve üst bilgi seçili afişi izler. Rafta son 20 film durur, sonundaki "Devamını gör" kategorinin kendi sayfasını açar (kullanıcı, 2027-01-02) |
| Film ayrıntısı | Büyük görsel, özet, tür, oyuncular; "Oynat" ya da "Devam et" ve "Baştan başlat", "Favori" |
| Dizi ayrıntısı | Aynı üst bölüm; solda sezonlar, sağda bölümler, izlenenler işaretli. İlk odak sıradaki bölümdedir |
| Ara | Üstte yazı alanı (TV'nin klavyesi), altta Kanallar, Filmler, Diziler |
| Oynatıcı | Onaylanan taslak. Kanal listesi solda yayının üstünde açılır |
| Profiller | Ad ve renk; en çok 5. Tek profil varken açılışta çıkmaz |
| Ayarlar | Tek liste; satırlar bölümlere göre dizilir, bölümün adı sağdaki açıklamanın üstünde yazar: Oynatma (sıradaki bölüm, geri sayım, tampon), Görünüm (altyazı, kategoriler), Yayın listesi (program saati, listeyi yenile), Kişiler ve yedek, Hesap, Hakkında (sürüm, TV modeli, yazı tipi lisansı; altında Tanılama) (kullanıcı, 2027-01-02) |
| Tanılama | Ayarlar'da "Hakkında"nın altında ayrı bir satırdır. Üstte ViTV sürümü, TV modeli ve yazılımı, boş bellek, son yayın; ortada "Program bilgisini sına"; altta son 20 olay (kullanıcı, 2027-01-02) |
| Beklenmeyen hata | "ViTV bir sorunla karşılaştı", hata kodu, "Yeniden başlat". Yeniden başlayınca bir dakika içinde yine çıkarsa "Kayıtları sil ve yeniden başlat" da görünür ve onay ister (kullanıcı, 2027-01-02) |
| Kategoriler | Ayarlar'dan ve yeşil tuşun listesinden açılır. Bölüm, yetişkin kategorileri, sıra, "Hepsini gizle" ve "Hepsini göster" (ikisi de geri alınabilir), sonra kategoriler. Sağ ve Sol gizler ya da gösterir; OK "Taşı", "En başa al", "En sona al" seçeneklerini açar |
| Eşleştirme | Kod, QR, üç kısa adım, "Kumandayla gir" |

**Canlı TV sekmesine girmek yayın başlatmaz (öneri).** Tek bağlantılı hesapta yalnızca gezinmek başka cihazdaki yayını keserdi. Yayın OK ile açılır.

**Geri:** açık pencereyi kapatır; oynatıcıdan listeye döner ve yayın arkada sürer; canlı TV'den ana sayfaya dönünce yayın kapanır; ana sayfada çıkış onayı sorar. Her ekran odağını hatırlar.

**Oynatırken tuşlar**

| Tuş | Canlı | Film ve bölüm |
|---|---|---|
| OK | Denetimleri açar | Duraklatır, oynatır |
| Yukarı, Aşağı | Denetimleri açar | Denetimleri açar |
| Sol, Sağ | Kanal listesi; önceki kanala dönüş | 10 saniye sarar; art arda basış tek sarmada birleşir, basılı tutunca giderek hızlanır. Duraklamış film sarılınca sürer |
| CH yukarı, aşağı | Sonraki, önceki kanal | — |
| CH'ye basma | Kanal listesi | — |
| Sayılar | Kanal numarası; 1,5 saniye sonra açılır | "Zamana git": yazılan dakika ve saniyeye gider; denetimlerde düğmesi de vardır |
| Geri | Denetimleri kapatır, sonra listeye döner | Denetimleri kapatır, sonra ayrıntıya döner |

Denetimler açıkken OK seçili düğmeyi kullanır; film denetimlerinde ilk odak ilerleme çizgisidir, orada OK yine duraklatır. Denetimler 5 saniyede kapanır. Yukarı/Aşağı ile kanal değişmez: Samsung kılavuzu bu tuşları denetimlere ayırıyor, kanal için CH var **(öneri)**. "Önceki kanal" denetimlerde de düğme olarak bulunur.

- CH, o an gezilen listede (kategori, favoriler) ilerler ve uçta başa döner. Art arda basışta ad ve numara hemen değişir, yayın son basıştan 0,35 saniye sonra açılır.
- Renkli tuşlar kapsam belgesindeki tablodur. Hepsi Ayarlar > Kategoriler'den de yapılır.
- **Gizle (kırmızı):** odaktaki kategori kalkar, odak komşusuna geçer. Altta "“Spor” gizlendi · Geri al" 8 saniye durur ve odak ondadır: OK geri alır; yön tuşu ya da Geri şeridi kapatır ve olağan işini yapar (kullanıcı, 2027-01-02).
- **Sırala (yeşil):** sağlayıcının sırası, ada göre, elle dizildiyse elle; seçili kategoriyi yukarı ya da aşağı taşı; bütün kategoriler. Taşırken liste açık kalır. Kategoriler sıralanır, kanallar değil; elle dizilen sıra, kip değişince silinmez. Sağlayıcının sonradan eklediği ya da adını değiştirdiği kategori, sırada kendinden önceki tanıdık kategorinin ardına girer ve görünür (kullanıcı, 2027-01-02). Sağlayıcının bir süre göndermediği kategori, o sırada başkası taşınsa da dönünce yerini bulur.
- Bütün kategoriler gizliyse Canlı TV, Filmler ve Diziler bunu yazar ve "Kategorileri aç" düğmesi gösterir; sekmeler ve favoriler kalır.
- Listelerde odak uçta durur, başa dönmez. Uzun listede kaydırma göstergesi vardır.
- Desteklenmeyen tuş hiçbir şey yapmaz. Tuşlar tek tek ve yalnızca TV destekliyorsa kaydedilir.

**Yetişkin kategorileri:** Ayarlar > Kategoriler'de "Yetişkin kategorilerini göster". Açarken, profillerin şifresi olmadığı ve evdeki herkesin açabileceği yazılır. Yalnızca o profilde geçerlidir. Kapalı yetişkin kategorisindeki öğe ana sayfada, aramada, favorilerde, son izlenenlerde ve CH ile geçişte çıkmaz. Öteki TV'den kapatılınca açık ayrıntı, kategori sayfası ve arama da kapanır, ana sayfaya dönülür. Kullanıcının gizlediği öteki kategorilerde favoriler ve yarım kalanlar görünmeye devam eder; listelerde, aramada, son izlenenlerde ve yeni filmlerde çıkmazlar (kullanıcı, 2027-01-02).

## Oynatma

- Yeni yayın açılmadan eskisi tam kapanır.
- Biçim: sağlayıcı HLS veriyorsa önce HLS, yoksa TS. İlk açılışta açılmazsa öteki denenir ve tutan biçim hesapla birlikte hatırlanır. Kopmada biçim değişmez.
- Açılış tamponu 4 saniyedir. Ayarlar'daki "Kopmaya karşı tampon" (4, 6, 10, 15 saniye; ilk değer 6) yeniden bağlanırken kullanılır **(öneri)**. Yükseğinin dönüşü uzattığı yanında yazar.
- Ses ve altyazı dili profilin tercihine göre seçilir; altyazıyı uygulama çizer. Bir filmde seçilen ses ve altyazı o filmin kalınan yeriyle saklanır ve "Devam et"te geri gelir; kapatılan altyazı da kapalı kalır. Altyazının görünümü kullanıcınındır: boyut, yazı tipi, kalınlık, renk, opaklık, kenar ve rengi, zemin rengi ve opaklığı, konum, satırların hizası, satır ve harf aralığı; altyazı listesinden ve Ayarlar'dan, filmdeki gerçek boyunda denenerek değişir (kullanıcı, 2027-01-02). Renk, 32 renklik bir tablodan seçilir. Konum dört yöne ok tuşlarıyla ayarlanır; yönü ve yüzdesi o sırada ekranda yazar. Bu pencerelerde OK bitirir, Geri eskisine döndürür.
- Altyazının yazı tipleri pakettedir: en bilinenlerden dağıtımı serbest olanlar (`tv/yazi-tipleri.mjs`). Arial, Helvetica, Verdana ve Netflix Sans'ın lisansı dağıtmaya izin vermez; yerlerinde eş ya da benzer serbest yazı tipleri vardır. Lisanslar `yazi/LISANS.txt` ile pakete girer.
- Film 60 saniyeden sonra "devam et"e girer, %95'te izlenmiş sayılır. Son bölümü biten dizi listeden çıkar; sağlayıcı onu sonradan yenilerse döner, yeni bölümü yoksa açılıp bakılınca yine çıkar. Bölümün bitmesine ayarlanan süre kala (ilk değer 10 saniye) sıradaki bölüm sağ altta saydam bir kartta görünür ve sayım başlar; bölüm bitince açılır. OK beklemeden açar, Geri kartı kapatır ve bölümden sonra sıradaki açılmaz. Süre ve kendiliğinden açılması Ayarlar'dadır (kullanıcı, 2027-01-02).
- Video oynarken ekran koruyucu kapalıdır; duraklayınca, durunca ve hatada açılır.
- Arka plana geçince canlı yayın kapanır, dönünce baştan açılır. Film de kapanır, dönünce kaldığı yerden kendiliğinden sürer; çıkmadan duraklatılmışsa duraklamış açılır (kullanıcı, 2027-01-02).

**Yeniden bağlanma**

Kopma sayılanlar: hata olayı, canlı yayında "bitti" olayı, oynatma süresinin 8 saniye ilerlememesi. "Yükleniyor" yalnızca süre 1,5 saniye durunca görünür.

| Durum | Ne yapar | Sonra |
|---|---|---|
| Yayın koptu | Hemen, sonra 2, 5, 10, 20 saniye arayla açar | Hepsi başarısızsa durur: "Kanal açılmıyor", hata kodu, "Yeniden dene" |
| Açılan yayın 30 saniye dolmadan yine kesildi | Art arda en çok 2 kez geri açar | Üçüncüde durur: "Hesap başka bir cihazda açılmış olabilir", "Yeniden dene" |
| İnternet yok | Deneme saymaz, "İnternet bağlantısı yok" yazar | Bağlantı gelince açar |
| Uzayan sorun | 10 dakikada 15 açılış | Durur, ilk satırdaki iletiyi gösterir |

- Yayın 60 saniye kesintisiz sürünce ilk iki satırın sayaçları sıfırlanır. Öteki cihaz bağlantıyı bundan geç geri alırsa iki cihaz sırayla birbirini kesebilir; kullanıcı bunu kabul etti (2027-01-02).
- "İnternet yok" kararı: ağ geçidi yoksa kesindir. Geçit var ama sağlayıcı yanıt vermiyorsa ViTV'nin sunucusu yoklanır; ona da ulaşılamıyorsa internet yok sayılır ve 15 saniyede bir bakılır. Kumandayla girilmiş, sunucusuz kurulumda da yoklama çalışır.
- Hesap tek bağlantılıysa ilk satırdaki ileti de başka cihaz olasılığını anar.
- Film kopunca aynı kurallar geçerlidir ve kaldığı yerden sürer.

## Hata ve boş durumlar

Her ileti ne olduğunu ve ne yapılacağını söyler; adres, kullanıcı adı ve sağlayıcı adı içermez. AVPlay'den yalnızca hata kodu alınır.

| Durum | Ekranda |
|---|---|
| Hesap yok | Eşleştirme |
| Şifre yanlış, süre dolmuş, hesap kapalı | Son iyi liste, üstte nedeni ve "Hesabı değiştir" |
| Sağlayıcıya ulaşılamıyor, liste var | Eski liste, "Liste şu saatten kalma" |
| Sağlayıcıya ulaşılamıyor, liste yok | Neden, "Yeniden dene", "Hesabı değiştir" |
| `InvalidAccessError` | "Bu yayın açılamadı. Bağlantı sorunu ya da TV'nin desteklemediği bir görüntü olabilir" |
| Görüntü var, ses izi yok | "TV bu yayının sesini çalamıyor" |
| Bütün kategoriler gizli | "Bütün kategoriler gizli", "Kategorileri aç" |
| Program bilgisi yok | Satır boş kalır, "bilgi yok" yazılmaz |
| Favori yok | "Bir kanalda sarı tuşa basın ya da denetimlerden Favori'yi seçin" |
| Arama sonucu yok | "Bulunamadı"; gizli kategorilerde aranmadığı yazar |

**Tanılama ve olaylar** (kullanıcı, 2027-01-02)

- Ters giden her iş günlüğe yeri, kodu ve saatiyle düşer: canlı yayın, film, yayın listesi, film ve dizi listesi, program bilgisi, yedek, uygulama. Kanal adı, adres, kullanıcı adı ve DUID yoktur; kod yalnızca harf, rakam ve çizgiden oluşur, tanınmayan biçim "BILINMIYOR" olur.
- En çok 20 satır durur. Art arda aynı olay tek satırda sayılır; yer gerekince önce yinelenen olayların eskisi düşer. Kasada durur, yedeğe girmez, "Her şeyi sil" onu da siler.
- "Program bilgisini sına" kendiliğinden çalışmaz. En çok 5 kanalı sorar: önce favoriler, sonra son izlenenler, sonra ilk kategori. Sonucu bir cümleyle yazar: geliyor, saatleri tutmuyor, bugünü kapsamıyor, sağlayıcı vermiyor ya da okunamadı. İnternet yoksa sağlayıcı suçlanmaz.
- ViTV kısa rehberi (`get_short_epg`) ister; o boşsa tam rehbere (`get_simple_data_table`) de bakar.

**Beklenmeyen hata.** Yakalanmamış hata yalnızca günlüğe düşer, uygulama sürer. Ekranda 2 saniye hiç odak kalmazsa önce ana sayfaya dönülür. O da olmazsa, açılış tamamlanamazsa ya da 20 saniyede bitmezse yayın kapanır ve hata ekranı gelir. "Kayıtları sil" sunucudaki yedeğe dokunmaz; silme bitmeden yeniden başlanmaz, başarısız olursa yazar. "Her şeyi sil" için de böyledir.

Kasadaki tek bir kayıt okunamazsa yalnızca o kayıp sayılır, ötekilerle sürülür. Depo hiç açılamazsa eşleştirme ekranı nedeniyle açılır.

## Başarım hedefleri

- Kayıtlı listeyle ana sayfa 5 saniyede açılır; Samsung'un sınırı 10.
- Tuşa basınca odak 100 ms içinde yer değiştirir. Listeler en az 45 kare/sn.
- Yalnızca görünen satırlar ve bir ekran fazlası çizilir. Hareket yalnızca `transform` ve `opacity`.
- 1.920×1.080 görsel aynı anda en çok bir tanedir.
- Paket 5 MB altında. Bellek hedefi 120 MB; uygulamanın kendi kullanımı TV'den okunamadığı için TV'nin boş belleğindeki düşüşe bakılır.

İlk dilimde TV'de ölçülecek ve geri dönüşü hazır olanlar:

| Belirsiz | Tutmazsa |
|---|---|
| Işığın hareketi akıcı mı | Işık yer değiştirmez, yalnızca renk değişir |
| 30 px liste yazısı uzaktan okunuyor mu | 34–38 px, satır sayısı azalır |
| Afişi `fetch` ile alıp küçük çözmek hızlı mı | Afiş düz `<img>` ile yüklenir, ışık kategorinin sabit renginden gelir |

## Sınama

- Çekirdek ve TV mantığı: vitest. Bekçi sahte saatle; yukarıdaki her satır bir testtir. Birleştirme, öğe kimliği, gezinme, uzun liste ve QR ayrı ayrı sınanır.
- Sunucu: eşleştirmenin bütün yolu, süre dolması, yanlış kod sınırı, başka cihaz anahtarıyla hesap alınamaması, sürüm çakışması ve **eşleştirme önce ve sonra `Profile` durumunun birebir aynı olması**.
- Arayüz: Chromium 120'de, sahte AVPlay ve uydurma sağlayıcıyla, yalnızca klavyeyle. Her ekranda tam bir odak olduğu denetlenir.
- `npm run check` `tv/`'yi de kapsar. Sızıntı taramasına özel ağ adresi, DUID ve sertifika parolası kalıpları eklenir. Kayda ve tanılamaya bilgi sızmadığını sınayan bir test olur.
- Her dilim TV'de denenir. TV'ye her kurulumdan önce kullanıcıya sorulur.

## Yapım sırası

**1. parça, sunucu ve sayfa:** `Tv` kaydı, `/tv/*`, `/iptv`. Uydurma hesapla sınanır, sonra kullanıcının onayıyla yayına alınır.

**2. parça, uygulama:** yol haritasındaki beş dilim. Yedek 4. dilimde profillerle birlikte gelir; yeniden bağlanma 2. dilimdedir.

## Tamamlanmış sayılması için

- Yeni kurulan ViTV'ye telefondan hesap gönderilir; TV'de hiçbir şey yazılmadan bir kanal açılır.
- Üstüne yeni sürüm kurulur; kod onaylanınca favoriler ve kalınan yerler geri gelir.
- 20 dakikalık canlı yayında her kopma kendiliğinden düzelir.
- Aynı hesap telefonda açılınca ViTV en çok iki kez dener ve durur.
- İnternet kesilip gelince yayın kendisi döner.
- Renkli tuş kullanmadan her işe ulaşılır.
- Stremio eklentisi eskisi gibi çalışır.
- Kullanıcı birkaç gün gerçek hesabıyla kullanır ve bulunan sorunlar kapanır.

## Yapımcıya bırakılanlar

Dosyaların iç bölünmesi, kayıtların tam alan adları, QR üretecinin yazımı, odak geometrisinin yöntemi, hareket süreleri, ikincil metinlerin son yazımı ve taslaklarda görünmeyen aralıklar.
