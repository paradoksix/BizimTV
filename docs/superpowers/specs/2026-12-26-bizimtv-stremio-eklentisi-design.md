# BizimTV: Stremio için IPTV eklentisi, tasarım

Tarih: 26 Aralık 2026 · Durum: onaylandı

## Amaç

IPTV kanalları, Samsung TV'deki Stremio'nun ana sayfasında torrentlerle yan yana dursun. Tek uygulama, tek kumanda. Kaynak bir Xtream hesabı ya da M3U/M3U8 bağlantısıdır. Arayüzü Stremio çizer; biz yalnızca içeriği veririz.

**Neden eklenti:** Kendi Tizen uygulamamız ayrı bir torrent sunucusu gerektirirdi. Samsung'daki Stremio'da bu zaten var. Arayüzü değiştirmek bir hedef değil.

**Bildiğimiz:** Beş herkese açık test yayını (canlı HLS, kayıtlı HLS, http üzerinden HLS ve doğrudan TS) hedef TV'de geçici bir eklentiyle açıldı. Yayındaki eklenti de uydurma sağlayıcıyla TV'de denendi; kullanıcı prova maddelerinin hepsinin çalıştığını bildirdi (satırlar, program bilgisi, HLS, TS, arama, Keşfet, torrent, satır değiştirip eşitleme). Süre dolunca çıkan kart ve yayın rehberi TV'de denenmedi. Gerçek bir IPTV sağlayıcısı henüz denenmedi.

## Hedefler

1. Seçilen kategoriler ana sayfada birer satır olarak görünür.
2. Diğer kategoriler Keşfet bölümünde gezilir, kanallar Stremio aramasında çıkar.
3. Kanal sayfasında şu anki ve sonraki programlar yazar (Xtream).
4. Sağlayıcı ya da hesap değişince TV'de yeniden kurulum gerekmez.
5. IPTV bilgileri depoda, kayıtlarda ve Stremio'ya kaydedilen adreste görünmez.

## İlk sürümde olmayacaklar

- ~~IPTV'nin film ve dizi arşivi~~: 26 Aralık 2026'da eklendi, kuralları [ek tasarımda](2026-12-26-film-dizi-design.md).
- **Zaman çizelgeli yayın rehberi ve M3U için XMLTV.** Stremio'nun böyle bir rehberi var, ama Samsung uygulamasında göründüğü doğrulanmadı. TV'de sınanınca eklenir.
- Kayıt, geriye dönük izleme, birden çok hesap, videonun bizim üzerimizden geçmesi.

## Başarısızlık sayılacak durumlar

- IPTV şifresinin herkese açık bir yerde görünmesi. **Bu depo herkese açıktır.**
- Sağlayıcı yanıt vermeyince TV'de nedensiz boş satır kalması.
- Kanal açmak için bilgisayarın açık olmasının gerekmesi (C yoluna geçilirse liste yenileme hariç).

## Yaklaşımlar

| | Artısı | Eksisi |
|---|---|---|
| **A) Bulut (seçilen)** | Bilgisayar gerekmez, parça sayısı az | Sağlayıcı Cloudflare'i engelleyebilir |
| B) Ev bilgisayarı | Şifre evde durur | İzlerken hep açık olmalı, sabit adres için alan adı gerekir |
| **C) Karma (yedek)** | Sağlayıcı yalnızca ev bağlantısını görür | Bilgisayarda ikinci bir program |

Kullanıcı kararı: **"A, gerekirse C."**

**C'ye geçiş ölçütü.** Deneme hesabında şunlardan biri görülürse:

- Sağlayıcının adresi yalnızca sayılardan oluşuyor (Cloudflare bu adreslere istek göndermiyor).
- Aynı bilgiler evden çalışırken Cloudflare'den üç denemede de çalışmıyor.
- Liste 24 MB'tan büyük (yaklaşık 75.000 kanal).

## Kullanıcının göreceği

**TV ana sayfası**

```
Popüler – Film        [ ][ ][ ][ ]      ← Stremio'nun kendi satırları
Ulusal Kanallar       [TRT 1][Kanal B][Kanal C] …
Spor                  [Spor 1][Spor 2] …
Haber                 [Haber 1][Haber 2] …
```

Kanala basınca:

```
TRT 1 · Ulusal Kanallar
Şimdi    20:00–21:30  Ana Haber
Sonra    21:30–23:00  Yerli Dizi
Yayınlar:  ▸ HLS     ▸ TS (HLS açılmazsa)
```

**Kurulum sayfası** (önce telefon, sonra bilgisayar; Türkçe). Aşağıdaki çizim ilk akıştır; güncel görünüm ve kurallar `DESIGN.md` dosyasındadır.

```
1  Kurulum parolası   [••••••••]
2  Kaynak   (•) Xtream  ( ) M3U bağlantısı
   Sunucu [ ]  Kullanıcı [ ]  Şifre [ ]        [Bağlantıyı sına]
   ✓ Hesap etkin · bitiş 12.03.2027 · aynı anda 1 yayın
3  Kategoriler             Ana sayfada   Keşfet'te
   Ulusal Kanallar             [x]          [x]
   Spor                        [x]          [x]
   …                      Kalan yer: %62
4  [Kaydet]   [Stremio'da kur]   [Listeyi yenile]   [Bağlantıyı değiştir]   [Her şeyi sil]
```

## Davranış kuralları

**Kategoriler**
- Ana sayfada en az 1, en çok 10 satır. Ana sayfa seçimleri baştan boştur, Keşfet seçimleri baştan doludur.
- Adında yetişkin içeriği belirten kategoriler Keşfet'te de baştan kapalıdır.
- Stremio 8 KB'tan (8192 bayt) büyük eklenti tanımını kabul etmez. Sayfa kalan yeri gösterir; yer dolunca sıradaki kategoriler kapalı gelir. Sunucu da aynı sınırı denetler.
- Kategori adıyla tanınır; sağlayıcı değişince aynı adlı kategorilerin seçimi korunur, aynı adlı iki kategori birleşir.
- Satır seçimi değişince eklenti sürümü artar ve sayfa "TV'de Addons → Sync addons" der. Eşitlemenin yetip yetmediği TV'de sınanacak; yetmezse sayfa yeniden kurmayı önerir.

**Kanallar**
- Kanal kimliği sabittir ve şifre içermez: Xtream'de yayın numarası, M3U'da kategori ve kanal adından türetilen özet.
- Satır 100'er kanal yükler. Arama yalnızca açık kategorilere bakar.
- Logo, sağlayıcının verdiği adresten gelir.

**Yayınlar**
- Xtream'de sağlayıcının izin verdiği biçimler sunulur, HLS önce, TS sonra. M3U'da listedeki adres aynen verilir.
- Cihaz videoyu doğrudan sağlayıcıdan alır. Stremio'ya verilen adres ise eklentinin **yayın kapısıdır**: isteği yapan oynatıcıysa sağlayıcıya yönlendirir, Stremio'nun altyazı için yaptığı yan istekse geri çevirir. Tek bağlantılı hesapta bu istekler görüntüyü kesiyordu.
- Windows'taki Stremio kesilen canlı TS yayınına yeniden bağlanmaz. Kapı ona kendini yenileyen tek parçalı bir liste verir; kesilen yayın 5 saniyede bir yeniden denenir. Kanala her giriş ayrı bir oturumdur. Bir oturum dakikada 6 ya da 10 dakikada 15 kez açıldıysa bırakılır, böylece aynı hesabı kullanan iki uygulama birbirini sonsuza dek kesmez.
- **Yayını son açan cihaz alır.** Bilgisayar açıkken TV'de kanal açılırsa bilgisayardaki oturum çekilir, TV'ninkini kesmez. Hesabın birden çok yayın hakkı varsa hak dolana kadar kimse çekilmez.
- Kurulum sayfası son 30 açılışı gösterir: saat, kanal, cihaz, sonuç.
- **Kayıtlı kaynaklar:** Kaynak değişince eskisi seçimi ve eşleşmeleriyle saklanır (en çok 10), tek düğmeyle geri dönülür. Düzenleme formu sunucu ve kullanıcı adıyla dolu açılır; şifre ve M3U adresi sayfaya hiç gönderilmez.
- **Oynatma ayarları:** İki biçim de varsa hangisinin önce geleceği ve program saatlerinin kaydırılması (30 dakikalık adımlarla en çok 12 saat). Kaynak değişince korunur, TV'de eşitleme gerekmez.
- M3U bağlantısı Xtream biçimindeyse (`get.php?username=…`) kendiliğinden Xtream olarak denenir; olmazsa M3U olarak okunur.

**Güncellik**
- Liste 6 saatten eskiyse TV'ye eldeki liste hemen verilir, yenisi arkada alınır. Kimse izlemiyorken sağlayıcıya istek gitmez.
- Program bilgisi, şu anki program bitene kadar saklanır. Saatler Türkiye saatidir.

**Hatalar**
- Yenileme başarısızsa son iyi liste kullanılır. Neden hesapla ilgiliyse (süre dolmuş, şifre yanlış) satırın başına bunu söyleyen kart eklenir. Sürenin dolması, saklanan bitiş tarihinden hemen anlaşılır. Diğer nedenler (yanıt yok, reddedildi) bir günden uzun sürerse aynı kart çıkar.
- Listesi okunamayan kaynak kaydedilmez; nedeni kurulum sayfasında yazar. Bu yüzden TV'de listesiz satır oluşmaz.

## Gizlilik ve güvenlik

- **Stremio'daki adres** yalnızca rastgele bir anahtar taşır. Adresi bilen kanalları izleyebilir, bu yüzden paylaşılmamalıdır. "Bağlantıyı değiştir" eskisini geçersiz kılar.
- **IPTV bilgileri ve listeler** kullanıcının Cloudflare hesabında, ayrı tutulan bir anahtarla şifrelenerek saklanır. Şifre sayfada bir daha gösterilmez.
- **Kaçınılmaz olan:** Xtream yayın adresleri kullanıcı adını ve şifreyi içerir. Stremio'nun gördüğü adreste bunlar yoktur; oynatma anındaki yönlendirme yanıtında bulunur. TV'ye giderken https ile korunur; TV'den sağlayıcıya giderken korunması sağlayıcının https desteğine bağlıdır. Bu, her IPTV uygulamasında böyledir.
- **Kurulum sayfası** parolalıdır. 15 dakikada 5 yanlış denemeden sonra giriş 15 dakika kapanır; TV'deki kanallar bundan etkilenmez.
- **Kayıtlar:** Cloudflare istek kayıtları kapalıdır, çünkü adres anahtarını yazarlar. Hata kayıtlarına adres, kullanıcı adı ya da şifre yazılmaz. Açılış kaydı izleme geçmişi sayılır, şifreli saklanır ve "Her şeyi sil" ile gider.
- **Depo:** Gerçek yanıtlar, sağlayıcı adı ve kurulum adresi girmez. Testler uydurma veri kullanır.
- **Yapay zekâ yardımcısı** gerçek bilgileri istemez, okumaz, sohbete yazdırmaz.

## Teknik kararlar (yapımcının seçimi, itiraza açık)

| Konu | Karar |
|---|---|
| Çalışma yeri | Cloudflare Workers, ücretsiz plan. Bir profil için tek bir SQLite destekli Durable Object |
| Dil | TypeScript, Node 24, Vitest. Çalışma anında dış bağımlılık yok |
| Yapı | `core` (Xtream, M3U, katalog; Cloudflare'e bağımlı değil), `worker` (adresler, saklama), `setup` (sayfa) |
| C'ye hazırlık | `core` düz Node'da da çalışır ve listeyi tek bir "anlık görüntü" biçiminde üretir. Bilgisayar programı ilk sürümde yazılmaz |
| Kayıt aracı | Deneme hesabı için, kullanıcının Windows bilgisayarında Node ile çalışan tek komut. Bilgileri ekranda sorar, diske yazmaz; yanıtlardan sunucu adresini, kullanıcı adını ve şifreyi ayıklar. C için gereken ev sınamasını da bu araç yapar |
| Hazır kod | xTremio ve StreamVault'tan (MIT) uygun parçalar, lisans notuyla alınabilir. Test sunucusu için iptvnator'ın sahte Xtream sunucusu örnek alınır |
| Yayına alma | Cloudflare'in GitHub bağlantısı: `main` dalına giren kod yayına çıkar. Kullanıcı bunu panelden bir kez bağlar |
| Gizli değerler | `SETUP_PASSWORD` değerini kullanıcı panelden girer. `CONFIG_KEY` rastgele üretilir, hiçbir yere yazdırılmaz |

Listeler satır satır değil, kategori başına şifreli parça olarak yazılır; ücretsiz planda günde 100.000 satır yazma sınırı var.

## Ölçüm sonucu

Cloudflare belgeleri, büyük listelerin ücretsiz planda işlenip işlenemeyeceğini kesinleştirmiyordu. 26 Aralık 2026'da gerçek hesapta uydurma listelerle ölçüldü:

- 20.000 ve 80.000 kanallık Xtream ve M3U listeleri çözüldü, şifrelendi, saklandı ve arandı.
- Tek istekte 15 saniyelik işlem süresine izin verildi. Gereken süre 80.000 kanalda yaklaşık 0,3 saniye (yerel ölçüm).

**Karar:** Liste bir seferde alınır; kategoriler ve arama ondan sunulur. Ölçümde aynı anda çalışan iki yenileme birbirinin verisini bozdu; bu yüzden yenileme teklenir ve yeni liste tamamlanmadan eskisi değişmez.

## Sınama

1. **Otomatik:** Uydurma Xtream sunucusu ve M3U dosyalarıyla; bozuk yanıt, yavaş sunucu, süresi dolmuş hesap ve 20.000 kanal dahil. Stremio'nun eklenti denetleyicisi de çalışır.
2. **TV provası (hesap gerekmez):** Herkese açık yayınlarla dolu uydurma bir kaynak bağlanır. Satırlar, arama, eşitleme, hata kartı ve logolar TV'de denenir. Aynı gün yayın rehberinin görünüp görünmediğine bakılır.
3. **2 saatlik deneme hesabı:** Prova sorunsuz bitince istenir. Bilgileri kullanıcı kurulum sayfasına kendisi girer.

| Süre | Yapılacak |
|---|---|
| 0–10 dk | Cloudflare'den bağlantı ve hesap durumu. Olmuyorsa aynı sınama evden; sonuç A/C kararını verir |
| 10–25 dk | Tüm yanıtları kaydetme (canlı, film, dizi, program bilgisi). Kayıt kullanıcının bilgisayarında kalır, bilgiler ayıklanır |
| 25–75 dk | TV'de farklı kategorilerden 10 kanal, HLS ve TS, kanal değiştirme, bir kanalı 20 dk izleme |
| 75–110 dk | Düzeltme ve yeniden deneme payı |
| Bitişte | Süre dolunca TV'de nedenin görünmesi |

`get.php` bağlantısı Xtream olarak açıldığı için M3U'ya ayrı süre ayrılmaz; M3U yanıtı kayıt sırasında alınır ve sonradan testlerde kullanılır.

## Tamamlanmış sayılması için

- Gerçek hesapla seçilen satırlar TV ana sayfasında görünür, denenen 10 kanalın sağlayıcıda çalışanları açılır.
- Ana sayfa satırı, liste hazırken 2 saniyenin altında yanıt alır.
- Hesap değiştirildiğinde TV'de yeniden kurulum gerekmez.
- Depo geçmişinde ve kayıtlarda IPTV bilgisi bulunmadığı bir taramayla gösterilir.
- Geçici deneme eklentisi ve onun için açılan ağ izinleri kaldırılır.

## Yapımcıya bırakılanlar

Dosya düzeni, saklama şeması, sayfanın görsel ayrıntıları, zaman aşımı süreleri, oturum çerezinin biçimi, hata metinlerinin son hâli.
