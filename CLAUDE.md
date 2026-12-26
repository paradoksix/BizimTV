# BizimTV

Stremio için IPTV eklentisi. Xtream ya da M3U kaynağındaki canlı kanalları Samsung TV'deki Stremio'nun ana sayfasında gösterir. Cloudflare Workers üzerinde çalışır.

- Tasarım (bağlayıcı): `docs/superpowers/specs/2026-12-26-bizimtv-stremio-eklentisi-design.md`
- Plan: `docs/superpowers/plans/2026-12-26-bizimtv-stremio-eklentisi.md`
- Ürün ve görünüm: `PRODUCT.md` (kullanıcı, ilkeler), `DESIGN.md` (renk, yazı, bileşen kuralları). `public/` değişmeden önce ikisini oku.
- Samsung TV belgeleri (çevrimdışı): `docs/samsung/README.md`. Tizen SDK, AVPlay, kumanda tuşları, çoklu görev, `config.xml`, codec ve HLS desteği, altyazı, sertifika, TV'ye kurma, hata ayıklama, TV'de başarım ve bellek, web motoru desteği, arayüz tasarımı ya da mağaza koşulları ve başvurusu söz konusu olunca önce bu dizine bak, yalnızca gereken dosyayı aç.

## Kurallar

- **Bu depo herkese açık.** Gerçek sağlayıcı yanıtı, sağlayıcı adı, kurulum adresi, kullanıcı adı ya da şifre yazma. Uydurma değerler yalnızca `panel.example`, `kullanici`, `parola`.
- Kullanıcıdan IPTV bilgisi isteme. Bilgileri kurulum sayfasına yalnızca kullanıcı girer.
- Hata iletileri ve kayıtlar yalnızca hata kodu içerir, adres içermez.
- Çalışma anında dış bağımlılık yok. `src/core` Cloudflare'i içe aktarmaz.
- Kullanıcının gördüğü metinler Türkçedir.
- Önce başarısız test, sonra kod.

## Komutlar

- `npm run check`: tür denetimi, bütün testler ve sızıntı taraması. İş bitti demeden önce çalıştır.
- `npm run e2e`: kurulum sayfası gerçek tarayıcıda. `public/`, `src/worker/` ya da `mock/` değişince çalıştır.
- `npm run kopma`: kesilen canlı yayın gerçek oynatıcıyla (`mpv`, `ffmpeg` gerekir). `src/core/playback.ts` ya da yayın kapısı değişince çalıştır.
- `npx vitest run --project core`: yalnızca çekirdek testleri.
