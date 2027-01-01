# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- Depoyu bulup BizimTV'yi kendi Cloudflare hesabına kuran herkes. Kendi Xtream hesabı ya da M3U listesi ve Stremio'su vardır. Teknik bilgisi az kişi de sayfayı anlayabilmelidir.
- Sayfa en çok telefondan açılır; bilgisayar ikinci sıradadır.
- İlk iş: kaynağı girmek, kategorileri seçmek, eklentiyi Stremio'ya kurmak.
- Sonraki ziyaretlerin asıl nedeni: ana sayfadaki kategorileri değiştirmek ve kaynak değiştirmek.
- İkinci sayfa (`/iptv`), Samsung TV'sinde ViTV kullanan aynı kişi içindir. TV'deki QR'ı okutup telefonda açar. İlk iş: ekrandaki kodu onaylayıp IPTV hesabını TV'ye göndermek. Sonraki ziyaretler: bağlı TV'yi kaldırmak, yedeğe bakmak ya da silmek.

## Product Purpose

Kullanıcının kendi IPTV kaynağındaki kanalları, filmleri ve dizileri Samsung TV'deki Stremio'da gösterir. Kurulum sayfası bunun tek yönetim yeridir. Başarı: seçilen satırların TV ana sayfasında görünmesi ve kaynak değişince TV'de yeniden kurulum gerekmemesi. `/iptv` sayfasında başarı: TV'de hiçbir şey yazmadan hesabın TV'ye geçmesi.

## Positioning

Kendi Cloudflare hesabınızda çalışır; kategoriler Stremio ana sayfasında birer satır olur, film ve diziler Stremio'nun kendi sayfasında "IPTV" seçeneği olarak çıkar. Kanal ya da yayın sağlamaz.

## Operating Context

- İki sayfa da aynı parolayla açılır. Eklenti sayfasındaki değişiklikten sonra TV'de Addons → Sync addons'a basılır.
- Telefon elde, TV karşıda: sayfa çoğu zaman TV'nin karşısında kullanılır (çıkarım; doğrulanmadı).

## Capabilities and Constraints

- Ana sayfada 1–10 satır; satırlar işaretleme sırasıyla dizilir. Eklenti tanımı 8 KB'ı aşamaz, kalan yer gösterilir.
- Kaynakta yüzlerce kategori olabilir. Adlar sağlayıcıdan gelir; uzun olabilir, HTML içerebilir.
- En çok 10 kayıtlı kaynak. Şifre ve M3U adresi sayfaya geri gönderilmez.
- Durağan HTML, CSS ve JS; çalışma anında dış bağımlılık yok, yapım adımı yok. İçerik güvenlik ilkesi yalnızca kendi kaynağına izin verir; satır içi biçem ve betik çalışmaz.
- `/iptv` hesabı sağlayıcıda sınamaz, TV'deki hesabı göstermez ve eklentinin kaydını değiştirmez. TV'nin adı TV'den gelir ve doğrulanmaz; güven veren kanıt ad değil, TV'de görünen koddur.
- Terimler: kaynak, kategori, satır, ana sayfa, Keşfet, eşleşme, açılış. `/iptv` sayfasında: hesap, kod, bağlı TV, yedek.

## Brand Commitments

- Ad: BizimTV; TV uygulamasının ve `/iptv` sayfasının adı ViTV. Kullanıcının gördüğü bütün metinler Türkçedir.
- Kayıtlı logo ya da kurumsal renk yoktur.

## Evidence on Hand

- `mock/panel.ts`: uydurma sağlayıcı; gösterim verisi yalnızca buradan gelir.
- Gerçek sağlayıcı adı, adresi ya da yanıtı hiçbir yerde kullanılmaz. Kullanıcı yorumu, sayı ya da başarı iddiası yoktur; uydurulmaz.

## Product Principles

1. Sık yapılan iş en üstte: önce kategoriler ve kaynak, sonra gerisi.
2. Seçimin TV'deki sonucu, kaydetmeden görülür.
3. Her hata nedenini ve sonraki adımı söyler; adres ya da hesap bilgisi yazmaz.
4. Geri alınamayan işler onay ister ve diğer düğmelerden ayrı durur.
5. Hiç bilmeyen biri de ilk kurulumu yardım almadan bitirir.

## Accessibility & Inclusion

Belirlenmiş bir ölçüt yok; hedef WCAG 2.2 AA (öneri, onaylanmadı).
