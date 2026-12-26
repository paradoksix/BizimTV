# ViTV (Tizen uygulaması): özellik listesi

Durum: kapsam kullanıcıyla konuşuldu; bekleyenler 5. bölümün sonunda. Tasarım ya da plan değildir. Hedef: Samsung U8000F, Tizen 9; sonra 2025 ve üzeri modeller.

"Var" yazanların mantığı eklentide (`src/core`) hazırdır, uygulamada yeniden kullanılabilir. Film, dizi ve program bilgisi yalnızca Xtream için hazırdır; M3U'dan yalnızca kanallar gelir.

## 1. İlk sürüm

Canlı TV, film ve dizi birlikte gelir.

**Kaynak**
- Xtream hesabı ve M3U bağlantısı (var)
- Bağlantıyı sınama, hesabın durumu, bitiş tarihi ve yayın hakkı (var)
- Bilgileri telefondan girip TV'ye kodla aktarma; kumandayla girme yedek yol olur
- Hesabı TV'den silme

**Canlı TV**
- Kategoriler, kanal listesi, arama (var)
- Kategori gizleme ve sıralama (var); yetişkin kategorileri baştan gizli (tanıma var)
- Favoriler, son izlenenler, son kanala dönme
- CH tuşlarıyla ve numarayla kanal değiştirme
- Oynatırken açılan kanal listesi ve bilgi çubuğu
- Şimdiki ve sonraki program, saat kaydırma (var)

**Film ve dizi**
- Raflar, afiş, özet, sezon ve bölümler (var)
- Kaldığı yerden devam, izlendi işareti, sonraki bölüm

**Oynatma**
- TS ve HLS; biri açılmazsa ötekine kendiliğinden geçme
- Kopunca ya da görüntü donunca yeniden bağlanma, artan aralıklarla
- Ayarlanabilir buffer (Samsung'un alt sınırı 4 saniye)
- Ses ve altyazı seçimi, dil tercihi; renkli tuşlardan da açılır
- Görüntü oranı
- TV'nin çalamadığı ses (DTS) ve H.264 4K kare hızı için uyarı
- İnternet kesilince uyarı, gelince devam
- Anlaşılır hata iletileri
- Basit tanılama ekranı: model, codec, çözünürlük, hata kodu

**Ayar olmayan, hep geçerli kurallar**
- Yeni yayından önce eskisini tam kapatma (tek bağlantılı hesaplar)
- Şifreyi kayıtlarda ve tanılamada gizleme
- Uygulama arka plana geçince yayını bırakma, dönünce yeniden açma

**İzleyen profili**
- Profile özel: favoriler, son izlenenler, izlemeye devam et, izlendi işaretleri, gizlenen kategoriler ve sıraları, ses ve altyazı dili
- Ortak: IPTV hesabı ve bağlantı, buffer ayarı, kanal ve film listesi, tanılama
- Uygulama son kullanılan profille açılır, profil ana ekrandan değiştirilir; "her açılışta sor" ayarı da bulunur
- Profil bir ad ve renkten oluşur, en çok 5 tanedir. İlki kendiliğinden oluşur; tek profil varken profil ekranı çıkmaz
- Profiller yalnızca TV'de durur, şifreleri yoktur

**Renkli tuşlar**

| Tuş | Oynatırken | Listelerde |
|---|---|---|
| Kırmızı | Ses | Kategoriyi gizle |
| Yeşil | Altyazı | Sırala |
| Sarı | Favoriye ekle ya da çıkar | Favoriye ekle ya da çıkar |
| Mavi | Görüntü oranı | Ara |

- İlk basış seçenekleri açar, aynı tuşa yeniden basmak sonrakine geçer ve hemen uygular. Kullanıcının kumandasında renkler ekrandaki menüden, yön tuşlarıyla basılıyor; menüyü kapatıp listede gezmek gerekmesin.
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
- Ayar, favori ve kalınan yeri yedekleme; yeni sürüm kurulunca veri siliniyorsa ilk sürüme alınır

## 3. Olmayacaklar

- Torrent: ayrı bir torrent sunucusu ister; Stremio bunun için kalır
- 1,25x ve 1,5x hız, donanım/yazılım çözücü seçimi, deinterlace, otomatik kare hızı, 8K ayarı
- Performans profili ve zap gecikmesi ayarı: uygulama baştan hafif yazılır, doğru gecikmeyi biz belirleriz
- Kanal ya da içerik sağlama

## 4. Başlamadan sınanacaklar

Cihaz sınırlarına ve oynatıcıya ait bilgiler kullanıcının paylaştığı bir sohbetten geldi; Samsung belgelerinden ve TV'de doğrulanmadı.

- Uygulamanın TV'ye kurulması: yapıldı, uygulama TV kapanıp açılınca duruyor (`docs/tizen-kurulum.md`)
- Üzerine yeni sürüm kurulunca kayıtlı verinin (hesap, favoriler, kaldığı yer) kalıp kalmadığı
- AVPlay'in kesintisiz TS yayınını açması ve kopmayı bildirmesi
- En düşük buffer süresi, 4K ve ses codec sınırları
- Uygulamanın sağlayıcıya TV'den doğrudan bağlanabilmesi
- Büyük arşivin TV belleğinde hızlı gezilebilmesi
- Renk menüsünün uygulamada açılması, tuşların uygulamaya ulaşması ve menünün art arda basışta açık kalması
- Film içindeki SRT altyazısının görünmesi (Samsung'un listesinde yok)

## 5. Kararlar

Kullanıcının verdikleri:

- Uygulamanın adı ViTV. Stremio eklentisinin adı BizimTV olarak kalır.
- İlk hedef kendi TV'si. Mağaza sonraya kalır.
- Eklenti geliştirmesi ayrıca sürer.
- IPTV hesabı, en azından şifresi, uygulamanın çalıştığı cihazda şifreli saklanır.
- Kurulum sitesi eklentiyle ortaktır ve aynı sunucuyu kullanır. İki ayrı sayfa olur: "eklenti kurulumu" ve "IPTV kurulumu ve ayarları".
- Uygulama sıfırdan yazılır, `src/core` yeniden kullanılır. OpenIPTV yalnızca başvuru kaynağıdır.
- Telefondan girilen hesap TV'ye kodla eşleştirilerek geçer. Sunucudaki geçici kopya, TV hesabı alınca silinir.
- Numarayla kanal değiştirme olur. Kullanıcının kendi kumandasında sayı tuşu yok, onun için öncelikli değil.
- Buffer kullanıcı tarafından ayarlanabilir.
- Favoriler ve "izlemeye devam et" olur.
- Canlı TV, film ve dizi ilk sürümde birlikte gelir.
- Ses ve altyazı seçeneklerine renkli tuşlardan erişilir; atama 1. bölümdeki tablodur. Renk menüsü TV'de denenince kullanım değişebilir.
- İzleyen profili olur; uygulama son kullanılan profille açılır. Ayrıntılar 1. bölümde.

Bekleyenler:

- Eşleştirme kaydının sunucuda en çok ne kadar duracağı (öneri: 10 dakika; TV hesabı alınca hemen silinir)

SDK, sertifika ve TV'ye ilk deneme: `docs/tizen-kurulum.md`
