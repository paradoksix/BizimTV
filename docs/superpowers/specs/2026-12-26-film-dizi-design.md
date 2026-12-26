# Film ve dizi: tasarım eki

Tarih: 26 Aralık 2026 · Durum: onaylandı · Ana tasarım: `2026-12-26-bizimtv-stremio-eklentisi-design.md`

Ana tasarım IPTV'nin film ve dizi arşivini ilk sürümün dışında bırakmıştı. Kullanıcı bunu istedi; bu ek o maddenin yerine geçer.

## Amaç

Kullanıcı film ve diziye tek yerden baksın. Bir içerik IPTV sağlayıcısında varsa, Stremio'daki sayfasında torrent seçeneklerinin yanında IPTV seçeneği de dursun.

## Kullanıcının göreceği

**1. Herhangi bir film ya da dizi bölümünün sayfası** (nereden açılırsa açılsın)

```
Yıldızlararası (2014)                 Torrentio   4K · 24 GB · 👤 310
                                      Torrentio   1080p · 9 GB · 👤 122
                                      BizimTV     IPTV · Yıldızlararası [TR Dublaj]
                                      BizimTV     IPTV · Yıldızlararası [Altyazılı]
```

**2. Keşfet:** "IPTV filmleri" ve "IPTV dizileri", sağlayıcının kategorileriyle süzülür. İstenen kategori ana sayfada satır olur. Listeden açılan film, 1'deki tam sayfaya gider; torrent seçenekleri de oradadır.

**3. Stremio'nun tanımadığı içerik** sağlayıcının verdiği afiş ve özetle açılır; yalnızca IPTV seçeneği bulunur.

**4. Kurulum sayfası:** Kategori listesi Canlı / Film / Dizi diye üçe ayrılır. "Eşleşen: 4.900 / 5.679" gibi bir ilerleme yazısı görünür.

## Yaklaşımlar

Sorun: Stremio filmi IMDb numarasıyla sorar (`tt0816692`), sağlayıcı ise yalnızca adını verir ("Yıldızlararası").

| Yol | Artısı | Eksisi |
|---|---|---|
| **A) Adları arka planda Stremio'nun kataloğuna (Cinemeta) sormak (önerilen)** | Hesap ve anahtar istemez, Türkçe adı tanıyor, sonuç saklandığı için film sayfası beklemez | İlk eşleştirme yaklaşık bir saat sürer |
| B) TMDB hizmeti | Daha zengin veri | Kullanıcının üye olup anahtar alması gerekir. A yetmezse yedek |
| C) Film açılınca o anda aramak | Ön hazırlık yok | Stremio yalnızca İngilizce adı verir; Türkçe adlı kayıtlar bulunamaz |

**Ölçüm:** Türkçe adı ve yılı bilinen 36 filmin 36'sı, 15 dizinin 13'ü doğru eşleşti. Bunlar bilinen yapımlardı; sağlayıcının kendi adlarıyla oran ayrıca ölçülecek.

**Boyut** (kayıt özeti): 3.606 film, 2.073 dizi, 24 film ve 11 dizi kategorisi, yaklaşık 2,9 MB. Eklentinin sınırlarının çok altında.

## Kurallar

**Eşleştirme**
- **Yanlış film göstermek, seçenek göstermemekten kötüdür.** Yılı tutan ilk sonuç ile adı ve yılı birebir tutan sonuç güçlü adaydır; tek güçlü aday alınır, birden çoksa sağlayıcının TMDB numarası seçer. Yalnız yılı ya da bir yıl farkla adı tutan sonuç, ancak numara doğrularsa kabul edilir.
- Kurallar değişince (`RULE`, `src/worker/matcher.ts`) bütün adlar arka planda bir kez yeniden sorulur; eski eşleşme, yenisi bulunana dek kalır.
- Addan yıl, dil, kalite ve "Dublaj/Altyazılı" ekleri ayıklanıp aranır. Yıl adda yoksa sağlayıcının o içerik için verdiği bilgiye bakılır (tarih ya da TMDB numarası). Yine belirsizse içerik eşleşmemiş sayılır ve 3'teki gibi açılır. Yılı yazılmamış adaşların her biri ayrı sorulur. Sağlayıcı bilgi vermezse ad eşleşmemiş sayılmaz, 6 saat sonra yeniden sorulur.
- Ücretsiz Cloudflare planı bir çalışmada en çok 50 dış isteğe izin veriyor. Bu yüzden iş 45'erlik parçalarla, ara vererek yürür. Yalnızca yeni adlar sorulur, eşleşmeyenler 30 günde bir yeniden denenir. Liste yenilenince eski eşleşmeler korunur.

**Seçenekler**
- Aynı film birden çok kez varsa her biri ayrı seçenektir, açıklamada sağlayıcının verdiği ad yazar.
- Dizi bölümü sezon ve bölüm numarasıyla bulunur. Bölüm listesi, dizi ilk açıldığında sağlayıcıdan alınır ve 6 saat saklanır. Sağlayıcıda olmayan bölümde seçenek çıkmaz.
- Kapalı kategorideki içerik ne listede ne seçeneklerde görünür. Yetişkin kategoriler kapalı gelir.

**Satırlar:** Ana sayfa sınırı canlı, film ve dizi toplamı 10 olarak kalır. Yeni kategoriler Keşfet'te açık, ana sayfada kapalı gelir. 8 KB sınırı üçü için ortaktır.

**Oynatma:** Yayın kapısından geçer (`2026-12-26-yayin-kapisi.md`), her oynatıcı doğrudan dosyaya yönlendirilir. Stremio'nun altyazı için yaptığı yan istekler, hesap tek bağlantılıysa geri çevrilir, değilse geçer. Tek bağlantılı hesapta film izlenirken başka cihazda canlı yayın açılamaz.

**Gizlilik:** Cinemeta'ya yalnızca film ve dizi adları gider; hesap bilgisi, izlenenler ve eklenti adresi gitmez. İstekler Cloudflare'den çıkar.

**Gömülü altyazı:** TV'de Samsung oynatıcısının bildirmediği altyazıyı (ASS) Stremio, dosyaya ikinci bir istekle okur. Tek yayınlı hesapta bu istek geri çevrildiği için kurulum sayfasında kapalı gelen bir ayar isteğe izin verir. Görüntüyü kesip kesmediği TV'de sınanacak.

**Hata:** Cinemeta yanıt vermezse eşleştirme sonra sürer. IPTV seçeneği bulunamazsa boş liste döner, Torrentio etkilenmez.

## Kapsam dışı

M3U kaynağındaki film ve diziler (yalnızca Xtream), indirme, sağlayıcı puanları, birden çok hesap.

## Tamamlanmış sayılması için

- Kütüphanede olduğu bilinen 10 filmin ve 3 dizi bölümünün Stremio sayfasında BizimTV seçeneği çıkar ve TV'de oynar (gerçek hesapla).
- Rastgele 30 eşleşmede yanlış film yoktur.
- Film sayfasında BizimTV yanıtı, eşleştirme hazırken 1 saniyenin altındadır.
- Canlı kanallar eskisi gibi çalışır.

**Deneme sonucu (2026-12-26):** Kullanıcı, TV denemesinin bütün adımlarının çalıştığını bildirdi. Hangi adımların gerçek hesapla yapıldığı yazılmadı; 10 film, 3 bölüm ve 30 eşleşme ölçütü gerçek hesapta ayrıca doğrulanmalıdır.

## Kullanıcıdan gereken

Sağlayıcının film adlarını nasıl yazdığı (yıl var mı, dil eki nasıl). Bilgisayardaki `kayit` klasöründen birkaç satır yeter; deneme hesabının açık olması gerekmez.

## Yapımcıya bırakılanlar

Saklama düzeni, ayıklama kalıpları, parça aralığı, afiş kaynağı, sayfanın görsel ayrıntıları.
