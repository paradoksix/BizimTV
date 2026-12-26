# BizimTV Tizen uygulaması: özellik listesi

Durum: taslak, kullanıcı onayı bekliyor. Tasarım ya da plan değildir. Hedef: Samsung U8000F, Tizen 9; sonra 2025 ve üzeri modeller.

"Var" yazanların mantığı eklentide (`src/core`) hazırdır, uygulamada yeniden kullanılabilir.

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

- Uygulamanın TV'ye kurulması: geliştirici modu, Samsung sertifikası, sertifikanın süresi
- AVPlay'in kesintisiz TS yayınını açması ve kopmayı bildirmesi
- En düşük buffer süresi, 4K ve ses codec sınırları
- Uygulamanın sağlayıcıya TV'den doğrudan bağlanabilmesi
- Büyük arşivin TV belleğinde hızlı gezilebilmesi

## 5. Karar bekleyenler

- Sıfırdan mı yazılacak, var olan açık kaynak bir uygulamadan mı türetilecek (lisansı da denetlenerek)
- Hesap bilgisi yalnızca TV'de mi duracak, eklentinin bulut kaydı mı kullanılacak
- Eklenti uygulamayla birlikte sürecek mi
- Samsung TV mağazasında yayınlama: kullanıcı istiyor. İlk sürüm yalnızca kendi TV'sine mi kurulacak, yoksa doğrudan mağazaya mı hazırlanacak; Samsung'un IPTV uygulamaları için koşulları önce denetlenmeli
