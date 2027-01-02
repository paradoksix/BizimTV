---
name: tvde-dene
description: ViTV'yi kullanıcının Samsung TV'sine kurup deneme. ViTV'nin TV'de sınanması, imzalanması, kurulması, TV'ye bağlanma ya da TV'deki bir sorunun aranması gerektiğinde kullan.
---

# TV'de dene

Bulut TV'ye ulaşamaz. Bu adımlar kullanıcının Windows bilgisayarında, Desktop Commander üzerinden çalışır. Komutlardaki `<…>` değerlerini depoya, commit'e ya da PR'a yazma; beceri çıktılarını olduğu gibi yapıştırma, içlerinde TV'nin adresi ve DUID olabilir.

## Hazırlık

1. Cihazı `list_devices` ile bul. Çevrimdışıysa kullanıcıdan "Desktop Commander Remote" kısayolunu açmasını iste.
2. Uzak çağrı en çok 3 saniye bekler. Uzun işi başlat, sonucu `read_process_output` ile oku.
3. PowerShell'de kullanılan yollar:

   ```powershell
   $n = 'C:\Program Files\nodejs\node.exe'
   $c = "$HOME\tizen-agent-skills\tizen-sdk-skills\common\lib\cli"
   $sdk = "$HOME\tizen-sdk"
   ```

## Adımlar

1. **Bağlan.** `& $n "$c\remote-device-cli.js" scan`, sonra `connect <TV adresi>`. TV çıkmazsa: TV açık mı, geliştirici modundaki adres bu bilgisayarın adresi mi? TV'yi açma ya da ayarını değiştirme işi kullanıcınındır.
2. **Kodu al ve derle.** Önce bulutta `tv/uygulama/config.xml` içindeki `version` artırılır (Hakkında'da da o yazar); son kurulandan büyük olmalıdır. Bulutta dala gönder, Windows'taki depo kopyasında `git pull`. Windows'ta elle kod değiştirme. Sonra `npm ci` ve `npm run tv:derle` (ölçüm için `-- --deneme`); çıktı `tv/uygulama/` içine düşer, paketlenecek klasör odur. Sunucunun adresi git'in görmediği `tv/yerel.json` dosyasından okunur: bu kopyada bir kez `tv/yerel.ornek.json` örnek alınarak oluşturulur, adres depoya ya da sohbete yazılmaz.
3. **Paketle ve imzala.** `& $n "$c\project-manager-cli.js" build --project <proje klasörü> --build-type Debug --sign-profile ViTV`. Paket `Debug\` klasörüne düşer. İmzalı `.wgt` DUID içerir, kimseyle paylaşma.
4. **Kullanıcıya sor.** Kurmadan ve açmadan önce onay al: TV'de biri izliyor olabilir. Üstüne kurmanın uygulamanın kayıtlı verisini sildiğini söyle (D2'de görüldü).
5. **Kur ve aç.** `& $n "$c\project-manager-cli.js" install --package <.wgt> --device-serial <TV adresi>:26101 --run`. `RDS … cannot push files` uyarısı ve `app_running: null` olağandır.
6. **Sonucu gör.** Kullanıcıya ekranda ne gördüğünü sor. **TV'de gerçek hesap varken hata ayıklama bağlantısı açma ve konsolu okuma:** tarayıcı başarısız isteği adresiyle, yani şifreyle yazar. Aşağıdaki yol yalnızca uydurma hesap içindir. Kayıt için uygulamayı `& "$sdk\tools\sdb.exe" -s <TV adresi>:26101 shell 0 was_kill <uygulama kimliği>` ile kapat, aynı komutun `shell 0 debug <uygulama kimliği>` biçimiyle aç. Çıktıdaki `port:` değerini `sdb -s … forward tcp:<yerel port> tcp:<port>` ile bilgisayara al; `http://127.0.0.1:<yerel port>/json/list` üzerinden konsol okunur, komut gönderilir (2026-12-26'da çalıştı). `tz.exe run -d` bu TV'de bağlantı noktası vermiyor. Port her açılışta değişir.
7. **Kaydet.** Deneme bir D ya da G satırıysa sonucu `docs/vitv-yol-haritasi.md` 3. bölüme yaz.

## Takılınca

- Sertifika parolasını isteme, `.pwd` dosyasını açma. Parola gereken komutu kullanıcı kendi terminalinde çalıştırır.
- Yeni yazar sertifikası üretme; uygulama güncellenemez olur. Sertifikalar 2027-12-26'da bitiyor.
- `tizen-webapp-debug`, `tizen-screenshot` ve `tizen-dlog-analyzer` ürün TV'si için yazılmamış; nedenleri yol haritasının 2. bölümünde.
- Beceri ile Samsung belgesi çelişirse tahmin etme, kullanıcıya söyle.
