# ViTV (Tizen uygulaması): özellik listesi

Durum: taslak, kullanıcı onayı bekliyor. Tasarım ya da plan değildir. Hedef: Samsung U8000F, Tizen 9; sonra 2025 ve üzeri modeller.

"Var" yazanların mantığı eklentide (`src/core`) hazırdır, uygulamada yeniden kullanılabilir. Film, dizi ve program bilgisi yalnızca Xtream için hazırdır; M3U'dan yalnızca kanallar gelir.

## 1. İlk sürüm

**Kaynak**
- Xtream hesabı ve M3U bağlantısı (var)
- Bağlantıyı sınama, hesabın durumu, bitiş tarihi ve yayın hakkı (var)
- Bilgileri telefondan girme; kumandayla girme yedek yol olur

**Canlı TV**
- Kategoriler, kanal listesi, arama (var)
- Kategori gizleme ve sıralama (var)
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
- Buffer profili: Hızlı, Dengeli, Kararlı
- Ses ve altyazı seçimi, dil tercihi
- Görüntü oranı
- Anlaşılır hata iletileri

**Ayar olmayan, hep geçerli kurallar**
- Yeni yayından önce eskisini tam kapatma (tek bağlantılı hesaplar)
- Şifreyi kayıtlarda ve tanılamada gizleme
- Uygulama arka plana geçince yayını bırakma, dönünce yeniden açma

## 2. Sonraki sürümler

- Tam yayın akışı (kanal × saat çizelgesi)
- Birden çok hesap, yedek sunucu adresi
- Geçmiş yayını izleme (sağlayıcı arşiv veriyorsa)
- Ebeveyn PIN'i, yetişkin kategorileri kilitleme
- Kanal başına biçim, ses ve görüntü oranı
- Altyazı boyutu, rengi ve gecikmesi
- Açılışta son kanal, favoriler ya da ana sayfa
- Renkli tuşlara görev atama
- Tanılama ekranı: model, codec, çözünürlük, hata kodu
- 4K H.264 uyarısı ve FHD önerisi
- HLS kalite sınırı, özel User-Agent, zap gecikmesi
- Performans profili (zayıf modeller)
- Ayar ve favorileri yedekleme

## 3. Olmayacaklar

- Torrent: ayrı bir torrent sunucusu ister; Stremio bunun için kalır
- 1,25x ve 1,5x hız, donanım/yazılım çözücü seçimi, deinterlace, otomatik kare hızı, 8K ayarı
- Kanal ya da içerik sağlama

## 4. Başlamadan sınanacaklar

Cihaz sınırlarına ve oynatıcıya ait bilgiler kullanıcının paylaştığı bir sohbetten geldi; Samsung belgelerinden ve TV'de doğrulanmadı.

- Uygulamanın TV'ye kurulması: yapıldı, uygulama TV kapanıp açılınca duruyor (`docs/tizen-kurulum.md`)
- Üzerine yeni sürüm kurulunca kayıtlı verinin (hesap, favoriler, kaldığı yer) kalıp kalmadığı
- AVPlay'in kesintisiz TS yayınını açması ve kopmayı bildirmesi
- En düşük buffer süresi, 4K ve ses codec sınırları
- Uygulamanın sağlayıcıya TV'den doğrudan bağlanabilmesi
- Büyük arşivin TV belleğinde hızlı gezilebilmesi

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
- İzleyen profili olur. Ayrıntısı konuşulmadı; kullanıcı, sırası gelince hatırlatılmasını istedi.

Bekleyenler:

- İzleyen profilinin ayrıntıları (hatırlat)
- Eşleştirme kaydının sunucuda en çok ne kadar duracağı
- 1. ve 2. bölümdeki özelliklerin son hâli; kullanıcıyla birlikte gözden geçiriliyor

SDK, sertifika ve TV'ye ilk deneme: `docs/tizen-kurulum.md`
