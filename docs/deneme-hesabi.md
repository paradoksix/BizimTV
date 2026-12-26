# TV provası ve 2 saatlik deneme hesabı

Bu belge sırayla uygulanır. Deneme hesabı, prova sorunsuz bitmeden istenmez.

**Kural:** IPTV bilgilerini yalnızca siz girersiniz: kurulum sayfasına ve kendi bilgisayarınızdaki kayıt aracına. Sohbete, depoya ya da ekran görüntüsüne koymayın.

## 1. Prova (hesap gerekmez)

Kurulum sayfasına uydurma sağlayıcının adresi, `kullanici` ve `parola` girilir. TV'de:

- [ ] Seçilen kategoriler ana sayfada birer satır, işaretleme sırasıyla
- [ ] Keşfet → TV kanalları → Tüm kanallar → "Çocuk & Aile" açılıyor
- [ ] "simsek" araması ŞİMŞEK SPOR HD'yi buluyor
- [ ] TRT 1 sayfasında şimdiki ve sonraki program yazıyor, saatler doğru
- [ ] TRT 1 HLS ile, Deneme Kanalı TS ile açılıyor
- [ ] Logolar görünüyor, logosuz kanal da düzgün duruyor
- [ ] Kurulum sayfasında satırlar değiştirilip "Sync addons" yapılınca TV'deki satırlar değişiyor
- [ ] Kaynak `suresi-dolmus` hesabına çevrilmek istenince sayfa "Hesabın süresi dolmuş" diyor ve eski kanallar duruyor
- [ ] Kaynak `on-dakika` hesabına çevrilince (şifre `parola`) TV'deki satırın başında "Hesabın süresi dolmuş" kartı çıkıp kayboluyor. Bu hesap her saatin 0–10, 20–30 ve 40–50. dakikalarında etkindir; o aralıkta kaydedin, aralık bitince TV'de satırı yeniden açın. Bittiğinde `kullanici` hesabına dönün
- [ ] Bir torrent, ayrı sunucu olmadan oynuyor

## 2. Hesabı istemeden önce

- [ ] Windows bilgisayarda Node kurulu: `node --version` 20 ya da üstü
- [ ] `tools/kayit.mjs` dosyası bilgisayara indirildi
- [ ] TV'de Stremio açık, eklenti kurulu
- [ ] Önünüzde kesintisiz 2 saat var

## 3. Deneme hesabı

| Süre | Yapılacak | Tamam sayılır |
|---|---|---|
| 0–10 dk | Bilgileri kurulum sayfasına girin, **Bağlantıyı sına**'ya basın | "Hesap etkin" ve kategori sayısı görünür |
| 10–25 dk | Bilgisayarda `node kayit.mjs` | `kayit/ozet.json` oluşur; sohbete yalnızca bu dosya yapıştırılır |
| 25–75 dk | Kategorileri seçip kaydedin, TV'de "Sync addons". Farklı kategorilerden 10 kanal: HLS, TS, kanal değiştirme. Bir kanalı 20 dakika kesmeden izleyin | Sağlayıcıda çalışan kanallar açılır, izleme kopmaz |
| 75–110 dk | Bulunan sorunların düzeltilip yeniden denenmesi | |
| Süre dolunca | TV'de bir satırı yeniden açın | Satırın başında "Hesabın süresi dolmuş" yazar |

M3U bağlantısı için ayrı süre gerekmez: sağlayıcının `get.php` bağlantısı zaten Xtream olarak açılır, M3U yanıtını da kayıt aracı alır.

Hesap tek yayın veriyorsa deneme boyunca başka uygulamada açmayın. Kesilen ya da açılmayan kanalda kurulum sayfasının **Son açılışlar** bölümüne bakın: hangi cihazın ne zaman bağlandığını gösterir.

Her sorun için not alın: kanalın türü (HD, 4K, radyo…), HLS mi TS mi, ekrandaki hata yazısı.

## 4. Karar: bulut mu, karma mı?

Kurulum sayfasındaki **Bağlantıyı sına** çalışmazsa kayıt aracının sonucuna bakılır:

| Kurulum sayfası | Bilgisayardaki kayıt | Karar |
|---|---|---|
| Çalışıyor | — | Bulutta kalınır (A) |
| "Adres yalnızca sayılardan oluşuyor" | Çalışıyor | Karma yola geçilir (C) |
| "Reddetti" ya da "yanıt vermiyor", üç denemede de | Çalışıyor | Karma yola geçilir (C) |
| "Liste çok büyük" | Çalışıyor | Karma yola geçilir (C) |
| Çalışmıyor | Çalışmıyor | Bilgiler ya da hesap hatalıdır; sağlayıcıya sorulur |

## 5. Bitince

- [ ] Kurulum sayfasında **Her şeyi sil**; gerçek hesap alınınca yeniden kurulur
- [ ] Bilgisayardaki `kayit` klasörü, testler ondan üretildikten sonra silinir
- [ ] `node tools/tara.mjs --gecmis` temiz
