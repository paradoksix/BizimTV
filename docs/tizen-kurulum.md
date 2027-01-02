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
- Eklenecek izinler: `http://tizen.org/privilege/internet`, `http://tizen.org/privilege/tv.inputdevice`, `http://developer.samsung.com/privilege/network.public` (ağ kesintisi), `http://developer.samsung.com/privilege/productinfo` (tanılamada model). `…/privilege/avplay` gerekmez (`docs/samsung/5-uygulama-gelistirme/using-avplay.md`)
- Kullanılmayacaksa çıkarılacak: `http://tizen.org/privilege/application.launch`
- Eklenecek: `<access origin="*" subdomains="true"></access>`

Uygulama kimliği proje açılırken üretilir ve sonradan değişmez. Gerçek proje 2027-01-01'de bu değerlerle açıldı ve `tv/uygulama/` içindedir; yeniden açılmaz. `prelaunch.support` kapalıdır: uygulama arka planda kendiliğinden başlamasın.

## Bulutta ve Windows'ta yapılacak işler

- **Bulut:** kod, testler, Chromium 120'de arayüz denemesi, deneme paketi. SDK ve Chromium 120 (`tizen9-chromium` komutu) ortamın kurulum betiğindedir.
- **Windows:** Samsung sertifikası, imzalama, TV'ye kurma ve TV'de hata ayıklama. Bulut makinesi TV'ye ulaşamaz.

## Windows'ta kurulu olanlar

Kurulum 2026-12-26'da Desktop Commander üzerinden yapıldı ve çalışıyor. Yollar kullanıcının ana klasörüne göredir:

| Klasör | Ne |
|---|---|
| `tizen-sdk` | SDK 10.0 ve TV uzantısı |
| `tizen-agent-skills` | Samsung'un araçları, `v1.12.0` |
| `BizimTV` | Deponun kopyası; yalnızca `git pull` ile güncellenir. ViTV buradan derlenir, paketlenir ve `ViTV` profiliyle imzalanır. `node_modules` ve git'in görmediği `tv/yerel.json` (sunucu adresi) hazırdır |
| `ViTV-proje/ViTVPlayer` | Gerçek projenin araçla açılmış ilk hâli; güncel hâli depoda `tv/uygulama/` içindedir, buradan paketlenmez |
| `ViTV-deneme/ViTVPlayer` | Boş deneme uygulaması; gerçek proje değil, kimliği kullanılmaz |
| `tizen-sdk-data/keystore/samsung/ViTV` | Sertifikalar; `author.p12` ve `distributor.p12` depo dışında yedeklenir |

İmza profili `ViTV`. İki sertifika da 2027-12-26'da biter. Günlük kullanım `tvde-dene` becerisindedir. `C:\tizen-studio` kullanıcının kendi kurulumudur, dokunulmaz.

Yeni bir bilgisayarda baştan kurmak için:

1. C: sürücüsünde 15 GB yer ve Node 24. Samsung'un `tizen-agent-skills` deposunun `tizen-agent-skills-v1.12.0` etiketi alınır.
2. `tizen-sdk-install` ile SDK 10.0, `tizen-tv-sdk-install` ile TV uzantısı kurulur.
3. TV'nin geliştirici modundaki adres bu bilgisayarın adresi olur; bilgisayarın adresi sabitlenir.
4. `tizen-certificate-manager`: `samsung-login` (girişi kullanıcı yapar), yedekteki `author.p12` içe alınır, `acquire-duid`, `generate-samsung-distributor` (Public), `create-samsung-profile --active`. Yazar sertifikası yeniden üretilmez. Dağıtıcı adımı takılırsa Samsung'un Certificate Manager aracı (sertifika eklentisi 2.0.73) yedek yoldur.
5. Parola sohbete yazılmaz; kullanıcı komutu kendi terminalinde `--prompt-password` ile çalıştırır.

## İlk deneme: uygulama TV'de kalıyor mu?

Samsung'un belgesi, Tizen Studio ile kurulan uygulamanın TV kapanınca ya da bağlantı kesilince silindiğini yazar (`docs/samsung/7-sik-sorulanlar/application-testing.md`, soru 7). Bu TV'de öyle olmadı: kullanıcı, TV kumandadan kapatılıp açıldıktan ve fişten çekilip takıldıktan sonra uygulamanın durduğunu bildirdi (2026-12-26).

2026-12-27'de görüldü: uygulama ertesi gün ve geliştirici modu kapalıyken de duruyor ve açılıyor (D13); üzerine yeni sürüm kurmak kayıtlı veriyi siliyor (D2). Sınanmayan: sertifika süresi dolunca ne olduğu (`docs/vitv-yol-haritasi.md`, 7. bölüm).

Kurulumda `RDS` ile başlayan "You cannot push files to this path" uyarısı çıkar; hızlı güncelleme özelliğine aittir, kurulumu engellemez.
