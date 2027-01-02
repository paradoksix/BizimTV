# BizimTV

Kendi Xtream ya da M3U kaynağınızdaki canlı kanalları, Xtream'de film ve dizileri de, Stremio'da gösteren eklenti. Samsung TV (Tizen 9) düşünülerek hazırlandı.

- Seçtiğiniz kategoriler ana sayfada birer satır olur, diğerleri Keşfet'te durur.
- Kanallar Stremio aramasında çıkar. Xtream'de şu anki ve sonraki program yazar.
- Bir film ya da dizi bölümü sağlayıcınızda varsa Stremio'daki sayfasında, öteki eklentilerin yanında IPTV seçeneği çıkar.
- Yayın biçiminin sırası (HLS ya da TS) ve program saatlerinin kaydırılması kurulum sayfasından ayarlanır.
- Sağlayıcı değişince TV'de yeniden kurulum gerekmez.

Kanal ya da yayın sağlamaz; yalnızca sizin erişiminiz olan kaynağı gösterir.

## Nasıl çalışır?

Eklenti kendi Cloudflare hesabınızda, ücretsiz planda çalışır. IPTV bilgileriniz ve kanal listesi orada şifrelenmiş durur. TV videoyu doğrudan sağlayıcıdan alır. Açık kategorilerdeki film ve dizi adları, Stremio'nun kataloğunda (Cinemeta) aranır; hesap bilgisi, izledikleriniz ve yetişkin kategorilerdeki adlar gönderilmez. Ayrıntılar [tasarım belgesinde](docs/superpowers/specs/2026-12-26-bizimtv-stremio-eklentisi-design.md).

## Kendi hesabınıza kurma

1. Cloudflare panelinde Workers & Pages → Create application → GitHub ile bu depoyu bağlayın. Yapım komutu `npm run check`, yayın komutu `npx wrangler deploy`.
2. Worker'ın Settings → Variables and Secrets bölümüne iki gizli değer (Secret) ekleyin. Build altındaki benzer adlı bölüm yalnızca derleme içindir; oraya yazılanlar eklentiye ulaşmaz.
   - `SETUP_PASSWORD`: kurulum sayfasının parolası, en az 8 karakter
   - `CONFIG_KEY`: 32 rastgele baytın base64 yazımı. Değişirse kayıtlı bilgiler açılmaz, yeniden kurmanız gerekir.
3. Worker'ın adresini açın, parolayla girin, kaynağınızı ve kategorilerinizi seçin.
4. Sayfadaki **Stremio'da kur** düğmesiyle ekleyin, TV'de Addons → Sync addons'a basın.

Eklenti adresini bilen herkes kanallarınızı izleyebilir; paylaşmayın.

## Geliştirme

Node 24 gerekir.

```bash
npm ci
npm run check
```

`npm run check` tür denetimini, bütün testleri ve sızıntı taramasını çalıştırır. `npm run e2e` kurulum sayfasını ve ViTV'nin `/iptv` sayfasını gerçek tarayıcıda dener; makinede Playwright kurulu olmalıdır. `npm run tv:e2e` ViTV'yi (TV uygulaması, `tv/`) Chromium 120'de ve taklit TV ile dener. `npm run kopma` kesilen yayını gerçek oynatıcıyla dener; `mpv` ve `ffmpeg` gerekir.

`mock/panel.ts` uydurma bir IPTV sağlayıcısıdır. `node mock/serve.ts` ile yerelde çalışır.
