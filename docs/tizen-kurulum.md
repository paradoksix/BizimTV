# Tizen SDK kurulumu ve TV'ye ilk deneme

Durum: kurulum bitti. Samsung sertifikalarıyla imzalanan boş ViTV uygulaması 2026-12-26'da TV'ye kuruldu ve açıldı.

Bu depo herkese açık. Sertifika, sertifika parolası, DUID, seri numarası ve IP adresi buraya yazılmaz.

## Belirlenenler

| Konu | Değer |
|---|---|
| Hedef TV | Samsung U8000F (2025). Tizen 9.0 ile çıkmış; TV kendini 10.0 olarak bildiriyor (`sdb capability`, 2026-12-26). Tarayıcı motoru TV'de okunmadı |
| Uygulamanın en düşük sürümü | Tizen 9.0 (Chromium 120); güncellenmemiş 2025 modelleri dışarıda kalmasın |
| SDK | Tizen SDK 10.0 ve TV-SAMSUNG-Public 10.0; Tizen 9 profili (`tv-samsung-9.0`) içinde gelir |
| Beceriler | `tizen-sdk-skills` 1.15.0, `.claude/settings.json` içinde sabit |
| Proje | `tizen-create-project`: tür `tv`, şablon `Basic_Empty`, `--platform-version 9.0` |
| Proje adı | `ViTVPlayer` (araç en az 10 karakter ister) |
| TV'de görünen ad | `config.xml` içinde `<name>ViTV</name>` |

Bulutta bu değerlerle imzalı bir `.wgt` üretildi. İmza deneme sertifikasıyladır, TV'ye kurulmaz.

Şablonun `config.xml` dosyasında değişecekler:

- `required_version`: `2.3` yerine `9.0`
- Eklenecek: `http://samsung.com/tv/metadata/devel.api.version` = `9.0`
- Eklenecek izinler: `http://tizen.org/privilege/internet`, `http://tizen.org/privilege/tv.inputdevice`, `http://developer.samsung.com/privilege/avplay`
- Kullanılmayacaksa çıkarılacak: `http://tizen.org/privilege/application.launch`
- Eklenecek: `<access origin="*" subdomains="true"></access>`

Uygulama kimliği proje açılırken üretilir ve sonradan değişmez. Gerçek proje bir kez açılır, kimliği korunur.

## Bulutta ve Windows'ta yapılacak işler

- **Bulut:** kod, testler, Chromium 120'de arayüz denemesi, deneme paketi. SDK ortamın kurulum betiğindedir.
- **Windows:** Samsung sertifikası, imzalama, TV'ye kurma ve TV'de hata ayıklama. Bulut makinesi TV'ye ulaşamaz.

## Windows adımları

Bilgisayar TV ile aynı ağda olmalı. C: sürücüsünde 15 GB boş yer ve Node 24 gerekir (beceriler 22 ile yetinir, proje 24 ister).

1. Depoyu bilgisayara al, Claude'u bu klasörde yerel oturumla aç, klasöre güven ve eklentinin kurulmasını onayla.
2. `tizen-sdk-install` ile SDK 10.0'ı, ardından `tizen-tv-sdk-install` ile TV uzantısını kur.
3. `tizen-remote-device` ile TV'yi bul ve bağlan (port 26101). Bulunmazsa TV'nin geliştirici modundaki adresin bu bilgisayarın adresi olduğuna bak. Bilgisayarın adresi modemden sabitlenirse bağlantı sonradan kopmaz.
4. `tizen-certificate-manager` ile sırayla: `samsung-login`, `generate-samsung-author`, `acquire-duid`, `generate-samsung-distributor` (Public), `create-samsung-profile --active`.
   - Samsung girişini tarayıcıda kullanıcı yapar.
   - Parola sohbete yazılmaz; kullanıcı komutu kendi terminalinde `--prompt-password` ile çalıştırır ya da korumalı parola dosyasını kendisi doldurur.
   - Dağıtıcı adımı takılırsa Samsung'un Certificate Manager aracı (sertifika eklentisi 2.0.73) yedek yoldur.
5. `author.p12` dosyasını ve parolasını depo dışında yedekle. Güncellemeler aynı sertifikayla imzalanır.
6. Depo dışında bir klasörde boş deneme projesi aç, imzalı paketle, `tizen-install-app` ile TV'ye kur ve çalıştır.

## İlk deneme: uygulama TV'de kalıyor mu?

Samsung'un belgesi, Tizen Studio ile kurulan uygulamanın TV kapanınca ya da bağlantı kesilince silindiğini yazar (`docs/samsung/7-sik-sorulanlar/application-testing.md`, soru 7). Bu TV'de öyle olmadı: kullanıcı, TV kumandadan kapatılıp açıldıktan ve fişten çekilip takıldıktan sonra uygulamanın durduğunu bildirdi (2026-12-26).

Sınanmayanlar: ertesi gün durup durmadığı, geliştirici modu kapatılınca ne olduğu, sertifika süresi dolunca ne olduğu, üzerine yeni sürüm kurulunca kayıtlı verinin kalıp kalmadığı.

Kurulumda `RDS` ile başlayan "You cannot push files to this path" uyarısı çıkar; hızlı güncelleme özelliğine aittir, kurulumu engellemez.
