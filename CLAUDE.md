# BizimTV ve ViTV

Bu depoda iki ürün var, sunucuları ve `src/core` ortak:

- **BizimTV:** Stremio eklentisi, yayında.
- **ViTV:** ayrı Samsung TV (Tizen) uygulaması, `tv/` içinde geliştiriliyor. ViTV işine başlarken önce `docs/vitv-yol-haritasi.md` dosyasını oku; sıra, kurallar ve kalınan yer orada. Kapsam ve kararlar: `docs/tizen-uygulamasi-ozellikler.md`. TV'ye kurma: `tvde-dene` becerisi.

## BizimTV (eklenti)

Stremio için IPTV eklentisi. Xtream ya da M3U kaynağındaki canlı kanalları Samsung TV'deki Stremio'nun ana sayfasında gösterir. Cloudflare Workers üzerinde çalışır.

- Tasarım (yalnızca eklenti için bağlayıcı, ViTV'yi kapsamaz): `docs/superpowers/specs/2026-12-26-bizimtv-stremio-eklentisi-design.md`
- Plan: `docs/superpowers/plans/2026-12-26-bizimtv-stremio-eklentisi.md`
- Ürün ve görünüm: `PRODUCT.md` (kullanıcı, ilkeler), `DESIGN.md` (renk, yazı, bileşen kuralları). `public/` değişmeden önce ikisini oku. ViTV'nin TV ekranlarını kapsamazlar.

## Samsung TV belgeleri

- Samsung TV belgeleri (çevrimdışı): `docs/samsung/README.md`. Tizen SDK, AVPlay, kumanda tuşları, çoklu görev, `config.xml`, codec ve HLS desteği, altyazı, sertifika, TV'ye kurma, hata ayıklama, TV'de başarım ve bellek, web motoru desteği, arayüz tasarımı ya da mağaza koşulları ve başvurusu söz konusu olunca önce bu dizine bak, yalnızca gereken dosyayı aç.

## Kurallar

- **Bu depo herkese açık.** Gerçek sağlayıcı yanıtı, sağlayıcı adı, kurulum adresi, kullanıcı adı ya da şifre yazma. Uydurma değerler yalnızca `panel.example`, `kullanici`, `parola`.
- Sertifika, sertifika parolası, DUID, TV'nin seri numarası ve IP adresi de yazılmaz. Sızıntı taraması bunları tanımaz, kendin bak.
- `main` dalına giren her şey canlı eklentiyi yeniden yayına çıkarır. `main`'e almadan önce her seferinde kullanıcının onayını al.
- TV'ye bir şey kurmadan ya da TV'de bir şey açmadan önce kullanıcıya sor; izleyen olabilir.
- Tizen'de proje açma, paketleme ve imzalama `tizen-*` becerileriyle yapılır; platform kuralı, sınır ve mağaza koşulu için Samsung belgelerine bakılır. İkisi çelişirse tahmin etme, kullanıcıya söyle.
- ViTV'nin en düşük sürümü Tizen 9.0'dır (Chromium 120). Samsung API'sinde "Since : 10.0" yazanı kullanma. Kullanıcının TV'si 10.0 olduğu için TV denemesi bunu yakalamaz.
- Kullanıcıdan IPTV bilgisi isteme. Bilgileri kurulum sayfasına ya da ViTV'ye yalnızca kullanıcı girer.
- Hata iletileri ve kayıtlar yalnızca hata kodu içerir, adres içermez.
- Çalışma anında dış bağımlılık yok. `src/core` Cloudflare'i içe aktarmaz.
- Kullanıcının gördüğü metinler Türkçedir.
- Önce başarısız test, sonra kod.

## Komutlar

- `npm run check`: tür denetimi, bütün testler ve sızıntı taraması. İş bitti demeden önce çalıştır.
- `npm run e2e`: kurulum sayfası ve `/iptv` gerçek tarayıcıda. `public/`, `src/worker/` ya da `mock/` değişince çalıştır.
- `npm run kopma`: kesilen canlı yayın gerçek oynatıcıyla (`mpv`, `ffmpeg` gerekir). `src/core/playback.ts` ya da yayın kapısı değişince çalıştır.
- `npm run tv:e2e`: ViTV, Chromium 120'de ve taklit TV ile, yalnızca kumanda tuşlarıyla. `tv/` ya da `src/core` değişince çalıştır.
- `npm run tv:derle`: ViTV'yi `tv/uygulama/` içine derler; `tv/yerel.json` ister (`-- --deneme` ölçümleri ekler).
- `npx vitest run --project core`: yalnızca çekirdek testleri (`tv`: ViTV'nin mantığı).
