# Samsung Smart TV belgeleri (çevrimdışı)

`developer.samsung.com` üzerindeki 47 belgenin tam metni ve 156 görseli. İndirilme: 2026-12-26. Metinler İngilizce aslıdır, değiştirilmedi; yalnızca biçim Markdown'a çevrildi. Tek istisna: `download-api` içindeki bir örnek adres, sızıntı taramasına takılmasın diye iki parçaya bölündü. Her dosyanın başında asıl adresi (`kaynak`) yazar.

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
| **4. Mağaza kalite kontrolü** | |
| Genel bakış | [development-checklist](4-kalite-kontrol/development-checklist.md) |
| Zorunlu özellikler | [mandatory-features](4-kalite-kontrol/mandatory-features.md) |
| Genel testler (CO-…, 66 madde) | [common](4-kalite-kontrol/common.md) |
| Video testleri (VI-…, 24 madde) | [video](4-kalite-kontrol/video.md) |
| Hesap testleri (AC-…, 10 madde) | [account](4-kalite-kontrol/account.md) |
| Smart View testleri (SV-…, 2 madde) | [smart-view-sdk](4-kalite-kontrol/smart-view-sdk.md) |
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
| **6. TV özellikleri** | |
| Yıllara göre Tizen, web motoru, DRM; desteklenen HLS etiketleri | [general-specifications](6-ozellikler/general-specifications.md) |
| Ses ve resim biçimleri, MSE/EME | [media-specifications](6-ozellikler/media-specifications.md) |
| **2025 (Tizen 9) video ve ses codec'leri** | [2025-tv-video-specifications](6-ozellikler/2025-tv-video-specifications.md) (uzun; model grubunun başlığını aç) |
| 2026 (Tizen 10) video ve ses codec'leri | [2026-tv-video-specifications](6-ozellikler/2026-tv-video-specifications.md) |
| Model adından yıl ve grup bulma | [tv-model-groups](6-ozellikler/tv-model-groups.md) |

## BizimTV uygulaması için öne çıkanlar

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
- `prelaunch.support` varsayılanı true: uygulama kullanıcı açmadan yüklenebilir. Tek bağlantılı hesaplar için ön yüklemede yayın açma.

**Mağazaya kabul için baştan tasarlanacaklar**
- İlk sayfa en çok 10 saniyede açılmalı, hedef 5 saniye.
- Ağ kopunca bildirim çıkmalı, ağ gelince uygulama toparlanmalı (CO-CN-01, CO-CN-02).
- Çoklu görev zorunlu: arka plandan dönünce oynatma sürmeli ya da önceki sayfa görünmeli (CO-MT-01, CO-MT-03).
- Geri tuşu: açılır pencereyi kapatır, önceki sayfaya döner, ana sayfada uygulamadan çıkar (CO-US-05). `terminating-applications` ise ana sayfada önce kendi yaptığın bir çıkış onayı penceresi ister. İki belge çelişiyor; tasarımda karar ver, onay penceresi kılavuzun açık kuralıdır.
- Video oynarken ekran koruyucu çıkmamalı.
- Uygulama silinince hesap bilgisi dahil bütün veriler silinmeli (CO-PR-01).
- Kullanılan izinler `config.xml` içinde bildirilmeli.

**Dikkat**
- `webapp-guide` örnekleri Tizen 8.0 içindir; hedefimiz Tizen 9.
- `multitasking` model tablosu Tizen 8.0'da (2024) bitiyor, Tizen 9 yazmıyor; TV'de sına.
- Burada olmayanlar: Filesystem, Application ve WebApi başvuruları; 4K/8K kılavuzu; 2024 ve öncesinin codec tabloları. Belgelerdeki bağlantıları Samsung sitesine gider.
