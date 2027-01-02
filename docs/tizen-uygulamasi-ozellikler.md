# ViTV (Tizen uygulaması): özellik listesi

Durum: kapsam kullanıcıyla kararlaştırıldı. Bu belge **neyin** yapılacağını söyler; sıra, denemeler ve çalışma düzeni `docs/vitv-yol-haritasi.md` içindedir. Hedef: kullanıcının Samsung U8000F'i, sonra 2025 ve üzeri modeller. En düşük sürüm Tizen 9.0; kullanıcının TV'si kendini 10.0 bildiriyor.

Kararların iki türü var: 5. bölüm kullanıcının açıkça söylediğidir ve bağlayıcıdır. "(öneri)" yazanlar gözden geçirmede eklendi; tasarım onayında kullanıcıya gösterilir. Kalan maddeleri kullanıcı görüp itiraz etmedi.

"Var" yazanların mantığı eklentide (`src/core`) hazırdır; TV'ye uyarlanacak yerleri yol haritasının 5. bölümündedir. Film, dizi ve program bilgisi yalnızca Xtream için hazırdır; M3U'dan yalnızca kanallar gelir.

## 1. İlk sürüm

Canlı TV, film ve dizi birlikte gelir.

**Kaynak**
- Xtream hesabı ve M3U bağlantısı (var)
- Bağlantıyı sınama, hesabın durumu, bitiş tarihi ve yayın hakkı (var)
- Bilgileri telefondan girip TV'ye kodla aktarma; kumandayla girme yedek yol olur
- Hesabı TV'den silme
- Hesap yokken eşleştirme ekranı açılır; süresi dolmuş ya da ulaşılamayan hesapta son iyi liste nedeniyle birlikte görünür. Hesabı silmek ve değiştirmek onay ister (öneri)

**Canlı TV**
- Kategoriler, kanal listesi, arama (var)
- Kategori gizleme ve sıralama (yeni yazılır; eklentideki seçim Stremio'nun sınırlarına göredir ve büyük listede kategori düşürür); yetişkin kategorileri baştan gizli (tanıma var)
- Gizli kategorinin içeriği aramada, son izlenenlerde ve CH ile geçişte çıkmaz; favoriler ve yarım kalanlar görünmeye devam eder, yetişkin kategorisininkiler görünmez (kullanıcı, 2027-01-02). Gizlenenler Ayarlar'dan açılır
- Favoriler, son izlenenler, son kanala dönme
- CH tuşlarıyla ve numarayla kanal değiştirme
- Oynatırken açılan kanal listesi ve bilgi çubuğu
- Şimdiki ve sonraki program, saat kaydırma (var)

**Film ve dizi**
- Raflar, afiş, özet, sezon ve bölümler (var)
- Kaldığı yerden devam, izlendi işareti, sonraki bölüm

**Oynatma**
- TS ve HLS; yalnızca sağlayıcının verdikleri denenir. İlk açılışta biri açılmazsa ötekine geçer, kopmada biçim değiştirmez (öneri)
- Kopunca ya da görüntü donunca yeniden bağlanma, artan aralıklarla ve bir sınıra kadar; sonra durup nedenini ve "Yeniden dene"yi gösterir (öneri). Sınır olmazsa tek bağlantılı hesapta ViTV ile Stremio birbirini sürekli keser
- Ayarlanabilir buffer (Samsung'un alt sınırı 4 saniye)
- Ses ve altyazı seçimi, dil tercihi; renkli tuşlardan da açılır
- Görüntü oranı
- TV'nin çalamadığı ses (DTS) ve H.264 4K kare hızı için uyarı (sınırlar Samsung'un 2025 codec tablosundan, TV'de D9 ile sınanır)
- İnternet kesilince uyarı, gelince devam
- Anlaşılır hata iletileri
- Basit tanılama ekranı: model, codec, çözünürlük, hata kodu

**Ayar olmayan, hep geçerli kurallar**
- Yeni yayından önce eskisini tam kapatma (tek bağlantılı hesaplar)
- Sunucu adresini, kullanıcı adını, şifreyi ve M3U bağlantısını kayıtlarda ve tanılamada göstermeme; AVPlay hata iletisi olduğu gibi yazılmaz (öneri; kullanıcı şifre için söyledi)
- Uygulama arka plana geçince yayını bırakma, dönünce yeniden açma
- Samsung'un istediği üç davranış (öneri):
  - Video oynarken ekran koruyucu kapanır, durunca açılır
  - Ana ekranda Geri tuşu çıkış onayı sorar, öteki ekranlarda bir geri gider
  - Oynatıcının ekranda, yön tuşları ve Ok ile kullanılan denetimleri olur

**İzleyen profili**
- Profile özel: favoriler, son izlenenler, izlemeye devam et, izlendi işaretleri, gizlenen kategoriler ve sıraları, ses ve altyazı dili
- Ortak: IPTV hesabı ve bağlantı, buffer ayarı, kanal ve film listesi, tanılama
- Uygulama son kullanılan profille açılır, profil ana ekrandan değiştirilir; "her açılışta sor" ayarı da bulunur
- Profil bir ad ve renkten oluşur, en çok 5 tanedir. İlki kendiliğinden oluşur; tek profil varken profil ekranı çıkmaz
- Profiller TV'de durur ve sunucuya yedeklenir, şifreleri yoktur

**Yedek**
- Favoriler, profiller, kalınan yerler ve ayarlar kullanıcının kendi Cloudflare hesabındaki sunucuya yedeklenir. TV'ye yeni sürüm kurmak kayıtlı veriyi siliyor (D2); güncellemeden sonra telefondan kod onaylanınca yedek geri gelir
- IPTV şifresi yedeğe girmez

**Renkli tuşlar**

| Tuş | Oynatırken | Listelerde |
|---|---|---|
| Kırmızı | Ses | Kategoriyi gizle |
| Yeşil | Altyazı | Sırala |
| Sarı | Favoriye ekle ya da çıkar | Favoriye ekle ya da çıkar |
| Mavi | Görüntü oranı | Ara |

- Ses, altyazı, görüntü oranı ve sıralamada renkli tuş seçenek listesini açar; listede yön tuşları ve Ok ile gezilir. Hiçbir iş aynı renkli tuşa art arda basmayı gerektirmez: kullanıcının kumandasında renkler ekrandaki menüden basılıyor ve menü her basışta kapanıyor (yol haritası, D5).
- Favori tek basışta değişir. Kategoriyi gizle bir kez çalışır ve "Geri al" gösterir. Ara, arama ekranını açar. Oynatırken açılan kanal listesinde "Listelerde" sütunu geçerlidir (öneri).
- Tuşların görevi ekranda renkleriyle yazar.
- Hepsine renkli tuş olmadan, yön tuşları ve Ok ile de ulaşılır (`docs/samsung/8-tasarim/input-methods.md`).

## 2. Sonraki sürümler

- Tam yayın akışı (kanal × saat çizelgesi)
- Birden çok hesap, yedek sunucu adresi
- Geçmiş yayını izleme (sağlayıcı arşiv veriyorsa)
- Ebeveyn PIN'i, yetişkin kategorileri PIN'le açma, çocuk profili (PIN olmadan koruma sağlamaz)
- Kanal başına biçim, ses ve görüntü oranı
- Altyazı boyutu, rengi ve gecikmesi
- Açılışta son kanal, favoriler ya da ana sayfa
- HLS kalite sınırı, özel User-Agent

## 3. Olmayacaklar

- Torrent: ayrı bir torrent sunucusu ister; Stremio bunun için kalır
- 1,25x ve 1,5x hız, donanım/yazılım çözücü seçimi, deinterlace, otomatik kare hızı, 8K ayarı
- Performans profili ve zap gecikmesi ayarı: uygulama baştan hafif yazılır, doğru gecikmeyi biz belirleriz
- Kanal ya da içerik sağlama

## 4. Sınanacaklar

Denemeler, nasıl yapılacakları ve sonuçları: `docs/vitv-yol-haritasi.md`, 3. bölüm.

## 5. Kararlar

Kullanıcının verdikleri:

- Uygulamanın adı ViTV. Stremio eklentisinin adı BizimTV olarak kalır.
- İlk hedef kendi TV'si. Mağaza sonraya kalır.
- Eklenti geliştirmesi ayrıca sürer.
- IPTV hesabı, en azından şifresi, uygulamanın çalıştığı cihazda şifreli saklanır.
- Kurulum sitesi eklentiyle ortaktır ve aynı sunucuyu kullanır. İki ayrı sayfa olur: "eklenti kurulumu" ve "IPTV kurulumu ve ayarları". Amaç verimlilik, maliyetin artmaması.
- Uygulama sıfırdan yazılır, `src/core` yeniden kullanılır. OpenIPTV (MIT) yalnızca başvuru kaynağıdır.
- Telefondan girilen hesap TV'ye kodla eşleştirilerek geçer. Sunucudaki geçici kopya, TV hesabı alınca hemen, almazsa 10 dakika sonra silinir.
- Eklentide kayıtlı hesap yeniden yazılmadan, kurulum sayfasından onaylanarak ViTV'ye gönderilebilir (2026-12-27).
- Aynı hesap iki cihazda açılırsa yayın son açanda kalır; ViTV sınırlı sayıda dener ve durur (2026-12-27).
- Yetişkin kategorileri baştan gizlidir; PIN gelmeden de Ayarlar'dan onayla, yalnızca açan profil için açılabilir (2026-12-27).
- Numarayla kanal değiştirme olur. Kullanıcının kendi kumandasında sayı tuşu yok, onun için öncelikli değil.
- Buffer kullanıcı tarafından ayarlanabilir.
- Favoriler ve "izlemeye devam et" olur.
- Canlı TV, film ve dizi ilk sürümde birlikte gelir.
- Ses ve altyazı seçeneklerine renkli tuşlardan erişilir; atama 1. bölümdeki tablodur. Renk menüsü TV'de denendi (D5); art arda basış isteyen iş verilmez.
- Favoriler, profiller ve izleme geçmişi kullanıcının kendi sunucusuna yedeklenir (2026-12-27). Bu, "profiller yalnızca TV'de durur" kararının yerini alır.
- Görünüm Apple cihazlarının tasarım anlayışına yakın olur. İlk iki taslaktan A ("Sade") temel alınır, daha şık olur, başarımı çok düşürmez; buna göre çizilen beş ekran onaylandı (2026-12-27).
- İzleyen profili olur; uygulama son kullanılan profille açılır. Ayrıntılar 1. bölümde.

SDK, sertifika ve TV'ye ilk deneme: `docs/tizen-kurulum.md`
