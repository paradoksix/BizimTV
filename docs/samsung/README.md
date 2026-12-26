# Samsung Smart TV belgeleri (çevrimdışı)

`developer.samsung.com` üzerindeki 157 belgenin tam metni ve 439 görseli. İndirilme: 2026-12-26. Metinler İngilizce aslıdır, değiştirilmedi; yalnızca biçim Markdown'a çevrildi. Tek istisna, sızıntı taramasının yayın adresi sandığı yedi resmî adres: `download-api` içindeki örnek iki parçaya bölündü; `application-security` (5) ve `tizen-web-device-api-references` (1) bağlantılarında bir rakam `%38` gibi kodlandı, bağlantılar aynı yere gider. Her dosyanın başında asıl adresi (`kaynak`) yazar.

İçeriğin telif hakkı Samsung'a aittir ve bu depodaki kodun parçası değildir. Güncel sürüm için asıl adrese bak.

## Nasıl kullanılır

- Aşağıdaki tablodan konuya uyan dosyayı aç; hepsini birden okuma.
- Sözcük aramak için: `grep -rni "certificate" docs/samsung --include='*.md'`
- Test maddeleri kimlikleriyle bulunur: `grep -rn -A12 'CO-MT-01' docs/samsung`
- Görseller `gorseller/` içindedir; yalnızca ekranın görünüşü gerekince aç.

## Dizin

| Ne lazım | Dosya |
| --- | --- |
| **1. Kurulum** | |
| SDK'yı ve uzantıları kurma | [installing-tv-sdk](1-kurulum/installing-tv-sdk.md) |
| SDK'yı güncelleme | [updating-tv-sdk](1-kurulum/installing-tv-sdk/updating-tv-sdk.md) |
| SDK'yı kaldırma | [uninstalling-tv-sdk](1-kurulum/installing-tv-sdk/uninstalling-tv-sdk.md) |
| Samsung sertifikası, DUID | [creating-certificates](1-kurulum/creating-certificates.md) |
| Baştan sona ilk uygulama | [quick-start-guide](1-kurulum/quick-start-guide.md) |
| Proje oluşturma ve içe aktarma | [creating-tv-applications](1-kurulum/creating-tv-applications.md), [importing-tv-applications](1-kurulum/importing-tv-applications.md) |
| Bilgisayar gereksinimleri, Tizen Studio | [prerequisites](1-kurulum/prerequisites.md), [tizen-studio](1-kurulum/tizen-studio.md) |
| TV Extension indirme ve sürüm notları | [tv-extension-download](1-kurulum/tv-extension-download.md), [tv-extension-release-history](1-kurulum/tv-extension-release-history.md) |
| **2. SDK kullanımı** | |
| Gerçek TV: geliştirici modu, bağlanma, hata kodları | [tv-device](2-sdk-kullanimi/tv-device.md) |
| Komut satırı: derleme, paketleme, kurma, çalıştırma | [command-line-interface](2-sdk-kullanimi/command-line-interface.md) |
| Uzaktan hata ayıklama | [web-inspector](2-sdk-kullanimi/web-inspector.md), [özellikleri](2-sdk-kullanimi/web-inspector/web-inspector-features.md) |
| Simülatör | [tv-simulator](2-sdk-kullanimi/tv-simulator.md) |
| Emülatör | [tv-emulator](2-sdk-kullanimi/tv-emulator.md) |
| Emülatörün yapamadıkları | [emulator-limitations](2-sdk-kullanimi/tv-emulator/emulator-limitations.md) |
| Emülatör denetim paneli | [emulator-control-panel](2-sdk-kullanimi/tv-emulator/emulator-control-panel.md) |
| Emülatöre ayrı IP verme | [bridged-network-configuration](2-sdk-kullanimi/tv-emulator/bridged-network-configuration.md) |
| Emülatöre kurulum için sertifika kuralı | [application-install-policy](2-sdk-kullanimi/tv-emulator/application-install-policy.md) |
| 21:9 ve 32:9 ekran | [wider-screen-display](2-sdk-kullanimi/tv-emulator/wider-screen-display.md) |
| Tizen Studio arayüzü | [ide-interface-and-views](2-sdk-kullanimi/ide-interface-and-views.md), [kod yazma](2-sdk-kullanimi/ide-interface-and-views/code-editing-tools.md), [hata ayıklama](2-sdk-kullanimi/ide-interface-and-views/debugging-tools.md) |
| **3. Ek araçlar** | |
| Yapay zekâ için Tizen MCP sunucuları | [vscode-mcp-server](3-ek-araclar/vscode-mcp-server.md) |
| WITs: paketlemeden TV'de canlı yenileme | [wits](3-ek-araclar/wits.md) |
| React ve HMR ile web uygulaması | [webapp-guide](3-ek-araclar/webapp-guide.md) |
| VS Code uzantısı (Tizen Studio yerine) | [vscode-extension](3-ek-araclar/vscode-extension.md), [vscode-extension-new](3-ek-araclar/vscode-extension-new.md) |
| VS Code ile proje, sertifika, TV, emülatör, simülatör | [create-web-applications](3-ek-araclar/vscode/create-web-applications.md), [creating-certificates](3-ek-araclar/vscode/creating-certificates.md), [connecting-to-tv-device](3-ek-araclar/vscode/connecting-to-tv-device.md), [tv-emulator-overview](3-ek-araclar/vscode/tv-emulator-overview.md), [tv-simulator](3-ek-araclar/vscode/tv-simulator.md) |
| Samsung örnek uygulamaları | [general-samples](3-ek-araclar/general-samples.md), [media-samples](3-ek-araclar/media-samples.md) |
| **4. Mağaza kalite kontrolü** | |
| Genel bakış | [development-checklist](4-kalite-kontrol/development-checklist.md) |
| Zorunlu özellikler | [mandatory-features](4-kalite-kontrol/mandatory-features.md) |
| Genel testler (CO-…, 66 madde) | [common](4-kalite-kontrol/common.md) |
| Video testleri (VI-…, 24 madde) | [video](4-kalite-kontrol/video.md) |
| Hesap testleri (AC-…, 10 madde) | [account](4-kalite-kontrol/account.md) |
| Smart View testleri (SV-…, 2 madde) | [smart-view-sdk](4-kalite-kontrol/smart-view-sdk.md) |
| **Bellek ve depolama sınırları** | [hw-resource-management](4-kalite-kontrol/platform-standartlari/hw-resource-management.md) |
| Platform standartları, yayım sonrası denetim | [overview](4-kalite-kontrol/platform-standartlari/overview.md), [app-ops-management](4-kalite-kontrol/platform-standartlari/app-ops-management.md), [data-platform-integration](4-kalite-kontrol/platform-standartlari/data-platform-integration.md) |
| **5. Uygulama geliştirme** | |
| AVPlay ile oynatma: akış, durumlar, ses izi, hız | [using-avplay](5-uygulama-gelistirme/using-avplay.md) |
| AVPlay başvurusu: her yöntem, olay ve hata kodu | [avplay-api](5-uygulama-gelistirme/avplay-api.md) (uzun; `grep -n '^#'` ile bölümü bul) |
| Kumanda tuşları ve kodları | [remote-control](5-uygulama-gelistirme/remote-control.md) |
| Tuş kaydetme başvurusu | [tvinputdevice-api](5-uygulama-gelistirme/tvinputdevice-api.md) |
| Çoklu görev: arka plana geçme ve dönme | [multitasking](5-uygulama-gelistirme/multitasking.md) |
| `config.xml`: izinler, ağ erişimi, üst veri | [configuring-tv-applications](5-uygulama-gelistirme/configuring-tv-applications.md) |
| Uyarlamalı yayın (HLS, DASH), bit hızı seçimi | [adaptive-streaming](5-uygulama-gelistirme/adaptive-streaming.md) |
| Altyazı: iç, dış, iz değiştirme, eşitleme | [subtitles](5-uygulama-gelistirme/subtitles.md) |
| Ağ durumu: kopma ve geri gelme | [checking-network-status](5-uygulama-gelistirme/checking-network-status.md) |
| Ekran koruyucuyu açma ve kapatma | [setting-screensaver](5-uygulama-gelistirme/setting-screensaver.md) |
| Uygulamayı kapatma, Geri tuşu kuralı | [terminating-applications](5-uygulama-gelistirme/terminating-applications.md) |
| Network başvurusu: bağlantı türü, dinleyici, IP | [network-api](5-uygulama-gelistirme/network-api.md) (uzun; yöntem adını ara) |
| AppCommon başvurusu: ekran koruyucu, UUID | [appcommon-api](5-uygulama-gelistirme/appcommon-api.md) |
| ProductInfo başvurusu: model, yazılım sürümü, 4K panel | [productinfo-api](5-uygulama-gelistirme/productinfo-api.md) |
| Download başvurusu: TV'ye dosya indirme | [download-api](5-uygulama-gelistirme/download-api.md) |
| Dosya okuma ve yazma | [managing-file-operations](5-uygulama-gelistirme/managing-file-operations.md), [filesystem-api](5-uygulama-gelistirme/filesystem-api.md) (başvuru uzun; yöntem adını ara) |
| Dosya indirme kılavuzu, USB bellek | [downloading-data](5-uygulama-gelistirme/downloading-data.md), [handling-usb-storages](5-uygulama-gelistirme/handling-usb-storages.md) |
| Kalıcı ayar saklama (`localStorage`) | [using-web-storage](5-uygulama-gelistirme/using-web-storage.md) |
| Application başvurusu: açma, kapatma, uygulama bilgisi | [application-api](5-uygulama-gelistirme/application-api.md) |
| WebApi ve Tizen temel nesneleri, hata türleri | [webapi-api](5-uygulama-gelistirme/webapi-api.md), [tizen-api](5-uygulama-gelistirme/tizen-api.md) |
| Bellek kullanımını azaltma | [web-app-memory-optimization-guide](5-uygulama-gelistirme/web-app-memory-optimization-guide.md), [pms-api](5-uygulama-gelistirme/pms-api.md) |
| Açılışı hızlandırma, başarım, paket boyutu | [launch-time-optimization](5-uygulama-gelistirme/launch-time-optimization.md), [application-performance-improvement](5-uygulama-gelistirme/application-performance-improvement.md), [web-app-flash-storage-optimization-guide](5-uygulama-gelistirme/web-app-flash-storage-optimization-guide.md) |
| Ön yükleme, açılış videosu | [prelaunching-applications](5-uygulama-gelistirme/prelaunching-applications.md), [video-splash-screen](5-uygulama-gelistirme/video-splash-screen.md) |
| Güvenlik ve gizli bilgi saklama | [application-security](5-uygulama-gelistirme/application-security.md), [keymanager-api](5-uygulama-gelistirme/keymanager-api.md) (artık kullanılamıyor) |
| Yazı girişi ve ekran klavyesi | [keyboardime](5-uygulama-gelistirme/keyboardime.md) |
| Fare, giriş yöntemlerine genel bakış | [mouse](5-uygulama-gelistirme/mouse.md), [user-interaction](5-uygulama-gelistirme/user-interaction.md) |
| Erişilebilirlik ve sesli okuma | [accessibility](5-uygulama-gelistirme/accessibility.md), [text-to-speech](5-uygulama-gelistirme/text-to-speech.md) |
| Ses komutu | [voicecontrol-api](5-uygulama-gelistirme/voicecontrol-api.md), [voiceinteraction-api](5-uygulama-gelistirme/voiceinteraction-api.md) |
| 4K/8K yayın | [4k-8k-uhd-video](5-uygulama-gelistirme/4k-8k-uhd-video.md) |
| HTML5 `video` ve `audio` ile oynatma | [using-video-elements](5-uygulama-gelistirme/using-video-elements.md), [using-audio-elements](5-uygulama-gelistirme/using-audio-elements.md) |
| Birden çok AVPlay nesnesi, ses ve HDR bilgisi, ses düzeyi | [avplaystore-api](5-uygulama-gelistirme/avplaystore-api.md), [avinfo-api](5-uygulama-gelistirme/avinfo-api.md), [tvaudiocontrol-api](5-uygulama-gelistirme/tvaudiocontrol-api.md) |
| Ekran çözünürlüğü, 21:9 | [managing-screen-resolution](5-uygulama-gelistirme/managing-screen-resolution.md), [base_screen_resolution](5-uygulama-gelistirme/base_screen_resolution.md) |
| TV'nin yeteneklerini ve sürümünü öğrenme | [getting-device-capabilities-using-systeminfo-api](5-uygulama-gelistirme/getting-device-capabilities-using-systeminfo-api.md), [retrieving-platform-information](5-uygulama-gelistirme/retrieving-platform-information.md), [systeminfo-api](5-uygulama-gelistirme/systeminfo-api.md), [samsung-systeminfo-api](5-uygulama-gelistirme/samsung-systeminfo-api.md) |
| TV ayarları: dil, altyazı, menü | [tvinfo-api](5-uygulama-gelistirme/tvinfo-api.md), [samsung-tvinfo-api](5-uygulama-gelistirme/samsung-tvinfo-api.md) |
| Kurulum kimliği (UUID) | [uuid](5-uygulama-gelistirme/uuid.md) |
| Saat ve saat dilimi, User-Agent ve çerez | [time-api](5-uygulama-gelistirme/time-api.md), [websetting-api](5-uygulama-gelistirme/websetting-api.md) |
| Ana ekranda içerik önizlemesi | [smart-hub-preview](5-uygulama-gelistirme/smart-hub-preview.md), [implementing-public-preview](5-uygulama-gelistirme/implementing-public-preview.md), [implementing-personal-preview](5-uygulama-gelistirme/implementing-personal-preview.md), [preview-api](5-uygulama-gelistirme/preview-api.md), [widgetdata-api](5-uygulama-gelistirme/widgetdata-api.md) |
| Bütün API'lerin listesi ve TypeScript türleri | [samsung-product-api-references](5-uygulama-gelistirme/samsung-product-api-references.md), [tizen-web-device-api-references](5-uygulama-gelistirme/tizen-web-device-api-references.md), [w3chtml5-api-references](5-uygulama-gelistirme/w3chtml5-api-references.md), [tizen-typescript-api-references](5-uygulama-gelistirme/tizen-typescript-api-references.md) |
| **6. TV özellikleri** | |
| Yıllara göre Tizen, web motoru, DRM; desteklenen HLS etiketleri | [general-specifications](6-ozellikler/general-specifications.md) |
| Ses ve resim biçimleri, MSE/EME | [media-specifications](6-ozellikler/media-specifications.md) |
| **2025 (Tizen 9) video ve ses codec'leri** | [2025-tv-video-specifications](6-ozellikler/2025-tv-video-specifications.md) (uzun; model grubunun başlığını aç) |
| 2026 (Tizen 10) video ve ses codec'leri | [2026-tv-video-specifications](6-ozellikler/2026-tv-video-specifications.md) |
| 2024 (Tizen 8) ve 2023 (Tizen 7) codec'leri | [2024-tv-video-specifications](6-ozellikler/2024-tv-video-specifications.md), [2023-tv-video-specifications](6-ozellikler/2023-tv-video-specifications.md) |
| Model adından yıl ve grup bulma | [tv-model-groups](6-ozellikler/tv-model-groups.md) |
| **Web motoru sürümü; hangi JS, CSS ve web özelliği var** | [web-engine-specifications](6-ozellikler/web-engine-specifications.md) (çok uzun; özelliği `grep` ile ara) |
| **7. Sık sorulanlar** | |
| Oynatma ve yayın sorunları | [multimedia](7-sik-sorulanlar/multimedia.md), [multimedia-streaming](7-sik-sorulanlar/multimedia-streaming.md) |
| Ağ, güvenlik, izinler | [networking-and-connectivity](7-sik-sorulanlar/networking-and-connectivity.md), [security](7-sik-sorulanlar/security.md), [privileges](7-sik-sorulanlar/privileges.md) |
| TV'de sınama, kurulum ve Tizen Studio hataları | [application-testing](7-sik-sorulanlar/application-testing.md), [application-installation](7-sik-sorulanlar/application-installation.md), [tizen-studio](7-sik-sorulanlar/tizen-studio.md) |
| Veri saklama, cihaz bilgisi | [data-and-file-handling](7-sik-sorulanlar/data-and-file-handling.md), [device-information-and-firmware](7-sik-sorulanlar/device-information-and-firmware.md) |
| Kumanda ve giriş | [user-interaction](7-sik-sorulanlar/user-interaction.md) |
| Desteklenen özellikler, uzak sunucudan yüklenen uygulama | [specifications-and-feature-support](7-sik-sorulanlar/specifications-and-feature-support.md), [hosted-applications](7-sik-sorulanlar/hosted-applications.md) |
| Önizleme, üçüncü taraf ve öteki özellikler | [smart-hub-preview](7-sik-sorulanlar/smart-hub-preview.md), [third-party-features](7-sik-sorulanlar/third-party-features.md), [other-features](7-sik-sorulanlar/other-features.md) |
| **8. Tasarım** | |
| **Tasarım denetim listesi (ret nedenleri)** | [ux-checklist](8-tasarim/ux-checklist.md) |
| İlkeler, ekran düzeni, yazı boyu, odak | [design-principles](8-tasarim/design-principles.md), [apps-screen](8-tasarim/apps-screen.md) |
| Oynatıcı ekranı ve kumanda davranışı | [media-player](8-tasarim/media-player.md), [input-methods](8-tasarim/input-methods.md) |
| Yazı girişi, kayıt ekranı | [text-input](8-tasarim/text-input.md), [sign-up-ux-guide](8-tasarim/sign-up-ux-guide.md) |
| Simge ve ekran görüntüsü ölçüleri, soru-cevap | [app-icons-and-screenshots](8-tasarim/app-icons-and-screenshots.md), [smart-tv-application-design-qa](8-tasarim/smart-tv-application-design-qa.md) |
| **9. Mağazaya gönderme** | |
| **Göndermeden önce denetim listesi** | [launch-checklist](9-magaza/launch-checklist.md) |
| Sürecin tamamı | [application-publication-process](9-magaza/application-publication-process.md) |
| **ABD dışında yayımlama: ortaklık** | [becoming-partner](9-magaza/becoming-partner.md) |
| Satıcı grubu, bireysel ya da şirket hesabı | [managing-seller-group](9-magaza/managing-seller-group.md) |
| Paket yükleme, bilgileri girme, dağıtma ve beta | [registering-application](9-magaza/registering-application.md), [entering-application-information](9-magaza/entering-application-information.md), [distributing-application](9-magaza/distributing-application.md) |
| Arayüz açıklama dosyası, yaş sınırı | [application-ui-description](9-magaza/application-ui-description.md), [age-rating](9-magaza/age-rating.md) |
| Reddedilince, Samsung'a soru sorma | [resolving-defect](9-magaza/resolving-defect.md), [asking-question](9-magaza/asking-question.md), [11-qa-categories](9-magaza/11-qa-categories.md) |

## ViTV için öne çıkanlar

**Kurulum ve imza**
- Her uygulama imzalı olmalı. Sertifikaya hedef TV'nin DUID'i eklenir. Eylül 2025'ten beri sertifika için Samsung Certificate Extension 2.0.73 ya da üstü gerekir.
- Author sertifikası yedeklenmeli: güncelleme aynı sertifikayla imzalanmazsa farklı uygulama sayılabilir. Bu depo herkese açıktır; sertifika ve parolası buraya girmez.
- TV'de geliştirici modu: Apps > App Settings > `12345`, bilgisayarın IP'si, yeniden başlatma. USB'den kurulum yok.
- `tizen run` ve `tizen uninstall` TV'de paket kimliği değil **uygulama kimliği** ister.

**Test ortamı**
- Simülatör HLS'yi sahte videoyla taklit eder. Emülatör UHD'yi ve güvenli WebSocket'i desteklemez. Yayın ve oynatma kararları gerçek TV'de sınanmalı.
- Web Inspector uygulamadan sonra açılır; açılış kayıtlarını görmek için F5 ile yeniden yükle.

**Oynatma (AVPlay)**
- `index.html` içinde `$WEBAPIS/webapis/webapis.js` yüklenmeli. Sıra: `open` → `setListener` → `setDisplayRect` → `prepareAsync` → `play`; bitince `stop` ve `close`.
- `prepare` arayüzü dondurur, `prepareAsync` kullan. `setDisplayRect` her zaman 1920x1080'e göre hesaplanır.
- Tampon yalnızca IDLE durumunda ayarlanır ve en az 4 saniyedir; "Hızlı" profil bunun altına inemez. Varsayılan: 32 MB ya da 10 saniye, zaman aşımı 20 saniye.
- Özel User-Agent `setStreamingProperty("USER_AGENT", …)` ile, yine IDLE durumunda verilir.
- **Gizlilik:** `onerrormsg` iletisi yayın adresini ve HTTP başlıklarını içerir. Xtream adresinde kullanıcı adı ve şifre bulunur; bu iletiyi olduğu gibi kaydetme ya da gösterme, yalnızca `error_code` al.
- `onresourceconflicted` Tizen 10.0 ile geldi, Tizen 9'da ona güvenme.

**Yayın biçimi ve codec (2025, Tizen 9)**
- Önce `tv-model-groups` ile TV'nin grubunu bul, sonra codec tablosunda o grubun başlığına bak; sınırlar gruba göre değişir.
- Hedef TV U8000F, `25TV_BASIC1` grubunda: H.264 4K'da 30, FHD'de 60 kare/sn; HEVC 4K'da 60 kare/sn; ikisi de en çok 50 Mbps. `U8000F_X22` ise `25TV_BASIC3` grubundadır ve sınırları farklıdır; kesin model kodunu TV'den doğrula.
- TS içinde H.264, HEVC, MPEG-2 ve AV1 bütün 2025 gruplarında var. HEVC yalnızca MKV, MP4 ve TS kaplarında çalışır.
- Ses: AAC, HE-AAC, AC3, DD+ ve MP3 var. **DTS yok**: DTS'li yayında başka ses izi seçilmeli. MP2 tabloda adıyla geçmiyor; TV'de sına.
- MSE FHD ile sınırlıdır. 4K yayın için AVPlay kullan.
- HLS v10 desteklenir ama `EXT-X-START`, `EXT-X-GAP`, `EXT-X-DEFINE` ve `EXT-X-INDEPENDENT-SEGMENTS` desteklenmez.
- Kesintisiz geçiş yalnızca çözünürlük ve bit hızı değişince güvencelidir; kare hızı değişirse değil.
- Canlıda geri sarma, sunucunun tuttuğu parçalarla sınırlıdır. Başlangıç kalitesi `ADAPTIVE_INFO` ile (`STARTBITRATE`) IDLE durumunda seçilir.

**Altyazı**
- Dış altyazı yalnızca TV'ye indirilmiş dosyadan açılır: `tizen.DownloadRequest` → `setExternalSubtitlePath`, `prepareAsync` öncesinde.
- Belgedeki iz listeleme örneği hatalı: döngüde `totalTrackInfo[i]` olmalı, `[i]` unutulmuş.

**Ağ ve ekran koruyucu**
- Ağ için `addNetworkStateChangeListener` ve `http://developer.samsung.com/privilege/network.public` izni. Dinleyici ağ geçidini izler; internetin ya da sağlayıcının çalıştığını göstermez.
- Ekran koruyucu: oynatma başlayınca `SCREEN_SAVER_OFF`, duraklayınca ya da durunca `SCREEN_SAVER_ON`. Yayımlanmak için ikisi de gerekir.

**Cihaz bilgisi ve indirme**
- Model için `getRealModel` (tam ad) ve `getModel`; 4K panel için `isUdPanelSupported`; yazılım sürümü için `getFirmware`. Hepsi `http://developer.samsung.com/privilege/productinfo` izni ister.
- **Gizlilik:** `getDuid`, `getUuid`, `getMac`, `getIp` ve `getWiFiSsid` cihazı ya da evi tanıtır. Tanılama ekranında ve kayıtlarda gösterme.
- İndirme `http://tizen.org/privilege/download` izni ister. Hedef verilmezse dosya "Downloads" klasörüne iner; altyazı için `wgt-private-tmp` ver.

**Arka plan ve dönüş**
- `visibilitychange` olayında gizlenirken `suspend`, dönerken `restoreAsync`. Olay uygulama kapanırken de gelir.
- Canlı yayında `restore`/`restoreAsync` için `resumeTime` 0, `bPrepare` true verilmemeli. Belgenin kendi örnekleri 0 geçiyor; kural metnine uy ve TV'de sına.
- Gizliyken JavaScript durur: süre hesabına güvenme, dönüşte ağı yeniden denetle.

**Kumanda**
- Ok tuşları, Enter ve Back kendiliğinden gelir. CH, sayı, renk ve medya tuşları kaydedilmeli; `registerKeyBatch` açılışı hızlandırır.
- `http://tizen.org/privilege/tv.inputdevice` izni gerekir. Akıllı kumandada Back'e uzun basmak Exit'tir.

**`config.xml`**
- Dış ağ varsayılan olarak kapalıdır, erişim açıkça tanımlanmalı.
- `prelaunch.support` varsayılanı true. `prelaunching-applications` ise ön yüklemenin 2019'dan beri desteklenmediğini söylüyor. Yine de yayını yalnızca uygulama görünürken aç; tek bağlantılı hesapta bağlantı boşa harcanmaz.

**Mağazaya kabul için baştan tasarlanacaklar**
- İlk sayfa en çok 10 saniyede açılmalı, hedef 5 saniye.
- Ağ kopunca bildirim çıkmalı, ağ gelince uygulama toparlanmalı (CO-CN-01, CO-CN-02).
- Çoklu görev zorunlu: arka plandan dönünce oynatma sürmeli ya da önceki sayfa görünmeli (CO-MT-01, CO-MT-03).
- Geri tuşu: açılır pencereyi kapatır, önceki sayfaya döner, ana sayfada uygulamadan çıkar (CO-US-05). `terminating-applications` ise ana sayfada önce kendi yaptığın bir çıkış onayı penceresi ister. İki belge çelişiyor; tasarımda karar ver, onay penceresi kılavuzun açık kuralıdır.
- Video oynarken ekran koruyucu çıkmamalı.
- Uygulama silinince hesap bilgisi dahil bütün veriler silinmeli (CO-PR-01).
- Kullanılan izinler `config.xml` içinde bildirilmeli.

**Mağaza: karar vermeden önce bil**
- **Ülke:** sıradan satıcı (Public Seller) yalnızca ABD'de yayımlayabilir. Türkiye dahil öteki ülkeler için Samsung Content Manager'ın onayladığı ortaklık (Partner Seller) gerekir. `becoming-partner`
- Bireysel hesap açılabilir, sicil numarası istenmez; şirket hesabında zorunludur.
- Kodunu uzak sunucudan yükleyen uygulama (hosted) kural olarak kabul edilmez. Arayüz ve kod WGT paketinin içinde olmalı.
- `keymanager`, `systemmanager` ve `websetting` izinleri `launch-checklist`e göre artık kullanılamıyor; başvuru sayfaları hâlâ yayında. Bunlara dayanan tasarım yapma.
- İnceleme için model grubu başına en az bir deneme hesabı istenir. IPTV hesabı gerektiren uygulamada bunun nasıl karşılanacağı baştan düşünülmeli; gerçek hesap bu depoya yazılmaz.
- Kişisel bilgi toplanıyorsa gizlilik politikası adresi gerekir. AB'de yayımlamak için erişilebilirlik (EAA) beyanı istenir.
- 4 ekran görüntüsü, 1920x1080 ve 512x423 simge, PPTX arayüz açıklaması istenir.

**Başarım ve bellek**
- Toplam bellek sınırı UHD modelde 380 MB, FHD'de 300 MB. Paket için 5 MB, veri için 20 MB önerilir. Tizen Studio ile kurulan deneme uygulaması için sık sorulanlar 120 MB diyor; TV'de ölç.
- `pms-api` ile bellek ölçme Tizen 10 ister, Tizen 9'da yok.
- 100'den uzun listelerde yalnızca ekrandaki öğeleri DOM'da tut. Binlerce kanal için bu şart. Logoları gösterileceği boyda yükle: 1920x1080 tek görsel bellekte 8 MB tutar.
- Tizen 9'un web motoru Chromium 120'dir (Tizen 8: 108, Tizen 7: 94).

**Güvenlik ve saklama**
- Belge, şifre gibi bilgilerin düz metin olarak `localStorage` içinde durmamasını ister. Sık sorulanlar ise giriş bilgisinin orada tutulabileceğini söylüyor. Xtream bilgisinin nasıl saklanacağı tasarımda kararlaştırılmalı.
- `localStorage` güncellemede korunur, uygulama silinince silinir. Tizen Studio ile yeniden kurunca da silinir.
- Belgeye göre desteklenen en yüksek sürüm TLS 1.2. UDP, RTP ve RTMP yayın desteklenmez.

**Oynatıcı ekranı ve oynatma ipuçları**
- Denetimler ekranda olmalı, 5 saniye dokunulmayınca kaybolmalı. Denetimler gizliyken Ok ya da Yukarı/Aşağı onları açar, Sol/Sağ 10 saniye atlar. Canlı yayında Yukarı/Aşağı ile kanal değiştirmek bu kılavuzdan ayrılır; tasarımda bilerek karar ver.
- Aynı anda tek odak olmalı, hata iletisi nedenini ve çözümünü söylemeli, uzun listede kaydırma göstergesi bulunmalı.
- `video` öğesi ile AVPlay aynı anda oynayamaz. Birden çok ses izi varsa `setSelectTrack` oynatma sırasında çağrılmalı, yoksa ses gelmeyebilir.
- `seekTo(0)` çalışmaz; başa dönmek için 1000 ms ver. Canlı yayının süresi `GET_LIVE_DURATION` ile alınır.
- TV açılınca ağ hemen gelmez: uygulama dönünce önce ağı denetle, sonra oynat.
- Sık sorulanlara göre Tizen Studio ile kurulan deneme uygulaması TV kapanınca silinir. TV'de sına.

**Dikkat**
- `webapp-guide` örnekleri Tizen 8.0 içindir; hedefimiz Tizen 9.
- `multitasking` model tablosu Tizen 8.0'da (2024) bitiyor, Tizen 9 yazmıyor; TV'de sına.
- Belgeler birbiriyle çelişebilir ve bazıları eski modeller için yazılmıştır. Çelişkide `launch-checklist`, `mandatory-features` ve 2025 tablolarına öncelik ver, sonucu TV'de sına.
- Smart Hub önizlemesi için belge 2016–2021 modellerini sayıyor; Tizen 9'da çalıştığını varsayma.
- Bilerek alınmayanlar: .NET, NaCl ve WebAssembly, otel ve tabela ekranları, eski platform, 2022 ve öncesinin codec tabloları, HbbTV, oyun kolu ve dokunma, resim içinde resim, ödeme, reklam, DRM soruları, Smart View SDK, SSO, UMD ve Action Framework. Belgelerdeki bağlantıları Samsung sitesine gider.
