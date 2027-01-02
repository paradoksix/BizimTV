# ViTV yol haritası

ViTV işine başlayan her oturum önce bunu okur. Kapsam ve kararlar `docs/tizen-uygulamasi-ozellikler.md`, kurulum değerleri `docs/tizen-kurulum.md` içindedir.

**Şu an:** Aşama 0 ve 1 bitti (2026-12-27); D1–D13 ve G1–G3 sonuçları ve tasarıma etkileri 3. bölümde. 2. aşama bitti: tasarımı kullanıcı onayladı (`docs/superpowers/specs/2026-12-27-vitv-design.md`). **3. aşama sürüyor:** sunucu ve `/iptv` sayfasının planını kullanıcı onayladı, kodu çalışma dalında yazıldı, sınandı, iki bağımsız denetimden geçti ve önemli bulguları düzeltildi (2026-12-31, `docs/superpowers/plans/2026-12-27-vitv-sunucu.md`); **iki yayını da çıktı** (2027-01-01): önce PR 21 ile yalnızca `Tv` sınıfı, sonra PR 22 ile yollar ve `/iptv`. PR 21'den önceki sürüme geri dönülemez; sorun olursa ona dönülür. Canlıda uydurma bir TV eşleşti, hesabı aldı, yedek yazıp okudu ve kendisi ayrıldı; süresi dolan kod da denendi. Sayfadaki "Kaldır" canlıda denenmedi, tarayıcı testinde geçiyor. **TV uygulamasının 1. dilim planı yazıldı** (`docs/superpowers/plans/2027-01-01-vitv-iskelet.md`), onaylandı, kodu çalışma dalında yazıldı ve iki bağımsız denetimin önemli bulguları düzeltildi (2027-01-01), TV'ye kuruldu ve çalıştı: hesap telefondan geçti, kanallar açıldı, açılırken vazgeçip başka kanala geçildi (2027-01-01). Açık kalan: kesik ses bir kez duyuldu, ölçüm sırasında yinelenmedi; eski çözünürlüklü kanallarda görüntü dardı, düzeltildi ama TV'de daha görülmedi; sonraki dilimlerin planı TV sonucundan sonra yazılır. "ViTV Deneme" 1.0.2 TV'de, `bizimtv-prova` yayında; yeni deneme gerekmezse ikisi de `tv-deneme/` ile birlikte kaldırılır. Deneme uygulaması (`tv-deneme/`), uydurma yayın sunucusu (`mock/prova.ts`) ve testi `main`'de değil, `claude/friendly-fermat-9r52s5` dalındadır.

**2. dilim (canlı TV) bitti** (2027-01-02, `docs/superpowers/plans/2027-01-01-vitv-canli-tv.md`): kodu yazıldı, iki bağımsız denetimden geçti, TV'ye kuruldu ve kullanıcı denedi. `main`'e alınmadı.

| TV'de bakılan | Sonuç |
|---|---|
| İçerik güvenlik ilkesi | Uygulama ilkeyle açılıyor, yayın oynuyor |
| CH, renkli tuşlar, arama, görüntü seçenekleri | Kullanıcı: "her şey çalışıyor" |
| Ana Ekran'dan dönüş, internet kesilip gelmesi | Yayın kendisi açılıyor |
| 20 dakika izleme | Sorunsuz |
| Logolar | Sağlayıcının kartları dikey, geçişli zeminli ve süslü. Zemini silmek tutmadı (harfler eksildi, süsler kaldı). Logonun bandı bulunuyor, kutu kartın kendi zeminiyle doluyor, yüksek logo küçülüyor (`bandOf`, `drawCard`); kullanıcı hepsini tam gördü |
| Aynı hesap telefonda | Telefon ve TV bağlantıyı sırayla birbirinden alabiliyor: öteki cihaz 46 saniyeden geç dönerse sayaçlar sıfırlanır, döngü sürer. "5 dakikada üçüncü kesilmede dur" kuralı yazıldı, **kullanıcı istemedi** (yayın başka nedenle de üç kez kopabilir, ViTV kendini durdurmasın) ve geri alındı; yeniden önerme. Eski iki durma kuralı (30 saniye dolmadan üç kez kesilme, beş denemede açılmama) kullanıcının kararıyla kaldı |

**3. dilim (film, dizi ve ana sayfa): kodu yazıldı, TV'ye kuruldu, kullanıcı denedi** (2027-01-02, `docs/superpowers/plans/2027-01-02-vitv-film-ve-dizi.md`). Görev 1–9 bitti, 10. görevin 1. adımı (iki bağımsız denetim) yapıldı; kritik ve önemli bulgular önce başarısız testle üretilip düzeltildi. `main`'e alınmadı.

| TV'de bakılan (2027-01-02) | Kullanıcının söylediği | Yapılan |
|---|---|---|
| Afişler ve raflar | Geliyor; raf sonsuza kadar yana gitmesin | Rafta son 20 film, sonunda "Devamını gör" ve kategorinin kendi sayfası |
| "Devam et" | Doğru yerden açılıyor; seçilen altyazı unutuluyor, görünümü de ayarlansın | Ses ve altyazı filmle birlikte saklanıyor (dosyada dil yazmıyordu, yalnızca dil hatırlanıyordu); altyazıda "Görünüm": boyut, renk, zemin, yer |
| Sarma | Akıcı; basılı tutunca hızlansın, dakika yazılabilsin | Basılı tutunca hızlanıyor; "Zamana git" düğmesi ve sayı tuşları |
| Ses ve altyazı değiştirme | Çalışıyor | — |
| Sıradaki bölüm | Bölüm bittikten sonra değil, bitmesine ayarlanan süre kala köşede saysın | Sağ altta saydam kart; süre ve kendiliğinden açılması yeni **Ayarlar** sekmesinde |
| Ana Ekran'dan dönüş, sarma | Film duraklamış kalıyor, kendiliğinden sürsün | İkisinden sonra da sürüyor; çıkmadan duraklatıldıysa duraklamış kalıyor |
| İnternet kesilmesi, oynayan kanala yeniden basma | Sorun yok | — |

İkinci kurulumda (2027-01-02) kullanıcı yedisini de denedi: "Devamını gör", altyazının hatırlanması, "Zamana git", sıradaki bölüm kartı, süresinin değişmesi ve kendiliğinden sürme istediği gibi. İki isteği daha oldu: altyazıda çok daha geniş özelleştirme (14 satır, `tv/src/screens/subtitle-look.ts`) ve uzun içerikte daha yüksek en son sarma hızı (`tv/src/hold.ts`: her uzunlukta sona yaklaşık 10 saniyede varılır).

**4. dilimin 1. bölümü (profil ve yedek) bitti** (2027-01-02, `docs/superpowers/plans/2027-01-02-vitv-profil-ve-yedek.md`): kodu yazıldı, iki bağımsız denetimden geçti, TV'ye iki kez kuruldu ve kullanıcı denedi. `main`'e alınmadı.

| TV'de bakılan (2027-01-02) | Sonuç |
|---|---|
| Profiller | Kullanıcı: "çok iyi şekilde çalışıyor" |
| Üstüne yeni sürüm kurup yedekten geri gelme | Sorunsuz: kod onaylanınca kayıtlar geri geldi |
| Altyazı ayarları | Beğenildi. Üç istek geldi, üçü yapıldı ve kuruldu: 32 renklik tablo, paketteki 15 yazı tipi (`tv/yazi-tipleri.mjs`), dört yöne ok tuşlarıyla konum (`tv/src/screens/look-panels.ts`). Üçü de beğenildi |
| Üst menü | Ayarlar, kullanıcının isteğiyle çark düğmesi olarak profilin yanında |

Kurulum artık kayıtları kaybettirmiyor: kurmadan önce Ayarlar > Yedek'te tarih ve saat göründüğüne baktırılır, sonra telefondan kod onaylanır. Kurmadan önce yine sorulur. Ertelenen: saati bir günden çok geri kalan TV, yedekten aldığı kayıtların sırasını düzler.

**4. dilimin 2. bölümü (kategoriler ve ayarlar) bitti** (2027-01-02, `docs/superpowers/plans/2027-01-02-vitv-kategori-ve-ayarlar.md`): kodu yazıldı, iki bağımsız denetimden geçti, 0.4.0 sürümüyle TV'ye kuruldu ve kullanıcı denedi.

| TV'de bakılan (2027-01-02) | Sonuç |
|---|---|
| Kurulumdan sonra yedekten dönüş | Kayıtlar eksiksiz geri geldi |
| Gizleme, "Geri al", sıralama, taşıma | Sorunsuz, takılma yok |
| "Hepsini gizle", sonra istenenleri açmak | Kolay, "fena değil" |
| İki profilin ayrı sırası, yetişkin seçimi | Ayrı; kapatınca her yerden kalkıyor |
| Program saati | **Denenemedi:** kullanıcı TV'de hiç program bilgisi görmedi. ViTV bilgiyi sağlayıcıdan ister (`get_short_epg`); sağlayıcı vermiyor mu, istek mi başarısız, daha bilinmiyor |
| Tampon | Kullanıcı 4 saniyeyi istiyor: kanal ve film neredeyse hemen açılıyor ve böyle kalsın. Ayar açılışı etkilemez, yalnızca kopan yayın içindir; açıklamasına bu eklendi (TV'ye daha kurulmadı). 15 saniyeyle kopma görülmedi |
| Raflardaki tuş ipuçlarının yeri | "Fena değil"; daha iyi bir yer bulunursa konuşulur |
| Renk tablosu, 15 yazı tipi, konum penceresi | Üçü de beğenildi |

Gizlenen kategorilerin yedekten geri gelmesi sonraki kurulumda görülecek; tarayıcı denemesinde geliyor.

**1–4. dilimin kodu `main`'dedir** (2027-01-02, PR 23, birleştirme commit'i; eklentinin yayını başarılı). Yukarıdaki "`main`'e alınmadı" notları o günün durumudur. Kurulum sayfasındaki ViTV bağlantısı da bununla yayına çıktı.

**5. dilim (dayanıklılık ve tanılama): kodu yazıldı ve denetlendi, TV'ye kurulmadı** (2027-01-02, `docs/superpowers/plans/2027-01-02-vitv-dayaniklilik-ve-tanilama.md`). Görev 1–7 bitti, iki bağımsız denetim yapıldı (kritik yok; önemli ve çoğu küçük bulgu önce başarısız denemeyle gösterilip düzeltildi), sürüm 0.5.0. Uygularken verilen kararlar ve ertelenenler planın sonundadır. Yapılanlar: olay günlüğü, Ayarlar > Tanılama, "Program bilgisini sına", beklenmeyen hata ekranı, kanal listesi kaydının sınırı ve ertelenmiş yedi küçük kusur. Kararları tasarım belgesindedir.

- **Program bilgisi:** kısa rehberi boş veren sağlayıcının tam rehberine de bakılıyor; önceden bakılmıyordu. Kullanıcının hiç program bilgisi görmemesinin nedeni bu olabilir. TV'deki sınama ne yazarsa neden odur: "vermiyor" sağlayıcıdandır; "okunamadı" ise olaylardaki kod (`program_bicimi`: geldi ama saatleri tanınmadı, `too_large`: yanıt çok büyük, `unreachable`: 4 saniyede yanıt gelmedi) nereye bakılacağını söyler. "Bugünü kapsamıyor" yazarsa sağlayıcının rehberi eskidir.
- **Uzun kullanım:** deneme gerçek bir sızıntı buldu. Resmi gelmemiş satırlar gizli ekranda tutuluyordu; bir akşamlık kullanımda sayfadaki öğe 1.272'den 6.456'ya çıkıyordu, düzeltildikten sonra 800'den 816'ya (`tv/src/awaiting.ts`, deneme: `longEvening`).

**TV'de bakılacaklar:** "Program bilgisini sına"nın yazdığı cümle; bir akşam izledikten sonra olaylar ve boş bellek; modemi kapatıp açınca yayının dönmesi ve olayın yazılması; Ana Ekran'dan dönüş; gizlenen kategorilerin yedekten geri gelmesi (4. dilimden kalan). Kurmadan önce kullanıcıya sorulur ve Ayarlar > Yedek'te tarih ve saat göründüğüne baktırılır.

**Sıradaki iş:** 5. dilimin TV denemesi (planın 8. görevi, 2–4. adım), sonra 5. aşama (kabul): kullanıcı birkaç gün gerçek hesabıyla kullanır.

**4. dilimin 2. bölümünün denetimlerinden ertelenenler:** hepsi 5. dilimde kapandı.

TV'deki eski "ViTV" ve "ViTV Deneme" ile `bizimtv-prova` şimdilik kalır; kaldırmak ayrıca sorulur. `--deneme`den sonra ürün derlemesi alınmalı, yoksa `index.html` depoda değişik kalır (`npm run check` bunu yakalar).

**3. dilimin denetimlerinden ertelenenler** (ötekiler 5. dilimde kapandı): süresi bilinmeyen film izlendi olmaz; hiç sarılamayan dosyada eski yer bir dakika sonra silinir ve bu söylenmez; ilk bağlantı sürerken hesap değişirse eski liste kısa süre yazılabilir; görsel adresleri süzülmez (ev ağındaki bir adrese istek gidebilir).

**2. dilimin denetimleri** (2027-01-01, iki bağımsız denetçi): kritik bulgu yok; önemli bulgular ve güvenlik bulgularının biri dışında hepsi düzeltildi. Ertelenenler: logolar tarayıcının disk önbelleğine düz yazılır (`no-store` her açılışta logoları yeniden indirir; TV'de hızına bakıp karar verilir); listenin arkasında kopan kanal, zeminin ışığını kısa süre kendi rengine çevirebilir.

Uygulamanın konuşacağı yollar sunucu planının "Sunucu yolları" tablosundadır.

**`/iptv` sayfasında ertelenen küçük kusurlar:** gönderme yanıtı beklenirken yeni kod yazılırsa sonuç görünmez; art arda aramada düğme "Aranıyor…" yazısında kalabilir; "Kaldır" onayı açıkken oturum düşerse TV'nin kaldırılmadığı yazmaz; TV bulununca ekran okuyucuya haber verilmez. 1 MB'a yakın yedek parçasının işlemci süresi yayından sonra ölçülür.

Aşama bitince bu satırı ve 3. bölümdeki sonuç sütununu güncelle. Yeni oturum buradan devam eder.

## 1. Sıra

Her aşama bitti ölçütü sağlanınca kapanır. 2. aşamanın tasarımı onaylanmadan uygulama kodu yazılmaz; 0 ve 1'de yazılan deneme uygulaması atılır, ürüne taşınmaz.

| Aşama | İş | Bitti sayılır |
|---|---|---|
| 0. Araçlar | Bulutta SDK ve Chromium 120; uydurma sağlayıcının eksikleri (3. bölüm); Windows'ta depo kopyası, TV bağlantısı; TV'den kayıt almanın yolu; kurulumun veriyi silip silmediği (D1, D2) | Bir satırlık değişiklik TV'de görülüyor ve uygulamanın kaydı bilgisayardan okunuyor |
| 1. TV denemeleri | 3. bölümdeki denemeler, tek bir deneme uygulamasında | Her satırın sonucu ve tasarıma etkisi yazıldı |
| 2. Tasarım | `superpowers:brainstorming` ile: ekranlar ve kumandayla gezinme, ViTV'nin kendi TV görünümü, eşleştirme, saklama, hata durumları. Belge `docs/superpowers/specs/` altına | Kullanıcı ekran taslaklarını görüp tasarımı onayladı |
| 3. Plan | `superpowers:writing-plans`. İki plan: önce sunucu ve kurulum sitesi (canlı eklentiyi etkiler), sonra TV uygulaması | Kullanıcı onayladı |
| 4. Geliştirme | Aşağıdaki dilimler; önce test, sonra kod | Her dilim TV'de denendi ve kullanıcı gördü |
| 5. Kabul | Kullanıcı kendi TV'sinde birkaç gün gerçek hesapla kullanır | Bulunan sorunlar kapandı, ilk sürüm etiketlendi |

**4. aşamanın dilimleri.** Kullanıcıya ilk sürüm hepsi birlikte sunulur; dilimler yalnızca yapım sırasıdır.

1. İskelet: `src/core` uyarlaması, eşleştirme, kanal listesi, bir kanalın oynaması
2. Canlı TV: kategoriler, arama, favoriler, kanal değiştirme, program bilgisi, yeniden bağlanma, buffer
3. Film ve dizi: raflar, ayrıntı, kaldığı yerden devam, sonraki bölüm, ses ve altyazı
4. Profiller, yedekleme, renkli tuşlar, gizleme ve sıralama, ayarlar
5. Dayanıklılık: internet kesintisi, arka plan ve dönüş, bellek, tanılama

## 2. Çalışma düzeni

- **Bulut:** kod, testler, Chromium 120'de arayüz (`tizen9-chromium`). TV'ye ulaşamaz.
- **Windows (Desktop Commander ile):** imzalama, kurma, TV'de hata ayıklama. Adımlar `tvde-dene` becerisinde. Depo herkese açık olduğu için Windows kopyası parola istemeden güncellenir: bulut dala gönderir, Windows çeker.
- Desktop Commander yavaş kalırsa yedek yol, Claude'u doğrudan Windows'ta yerel oturumla açmaktır; orada `tizen-*` becerileri TV'ye kendisi ulaşır.
- **Kod yeri:** `tv/`, `src/` altında değil. `src/` altındaki her dosya Worker'ın tür denetimine girer ve canlı eklentinin yayına çıkmasını durdurabilir. Klasörün kendi `tsconfig`'i, vitest projesi ve derleme adımı vardır; `npm run check` hepsini kapsar. Cloudflare yayından önce `check` koştuğu için `tv/`'de kırılan test de eklentinin yayınını durdurur.
- **Paketleme:** SDK proje klasöründe ne varsa pakete koyar. TypeScript kaynağı ve testler proje klasörünün dışında durur, içine yalnızca tek dosyalık derleme çıkar; derleme hedefi `chrome120`. `config.xml` elle oluşturulmaz (eklenti engeller), `tizen-create-project` açar, sonra düzenlenir.
- **Dallar:** her dilim bitince dal, kullanıcının onayıyla ve birleştirme commit'iyle `main`'e alınır; sonraki dilim `main`'in o hâlinden sürer. Kod ayrı bir dala kopyalanarak `main`'e taşınmaz: PR 21 ve 22 böyle yapıldığı için iki geçmiş ayrıldı ve PR 23 çakıştı. 2027-01-02'de `main` çalışma dalına alınarak düzeltildi; `main`'de dalda olmayan hiçbir içerik yoktu.
- Arayüz ve kodun tamamı `.wgt` içindedir. Uzak sunucudan kod yükleyen uygulama mağazaya kabul edilmez.

**Hangi beceri ne işe yarar**

| Beceri | TV'de |
|---|---|
| `tizen-create-project`, `tizen-build-project`, `tizen-certificate-manager`, `tizen-remote-device`, `tizen-install-app` | Bu TV'de çalıştı |
| `tizen-webapp-debug`, `tizen-playwright-test` | Çalışması beklenmez: ürün TV'sine özel yol içermiyorlar. Yerine D1; o çalışırsa Playwright `--no-setup` ile bağlanabilir |
| `tizen-dlog-analyzer`, `tizen-screenshot` | Güvenme: Samsung, TV'den sistem kaydı ve kök erişimi verilmediğini yazıyor (`docs/samsung/7-sik-sorulanlar/application-testing.md`, 21 ve 22) |
| `tizen-action-skills` | Kurulmaz. Uygulamayı TV'nin yapay zekâ asistanına bağlar, kapsam dışı |

## 3. TV denemeleri

Önce uydurma sağlayıcı (`mock/`) ve herkese açık test yayınları kullanılır. Gerçek hesap isteyenler (G) biriktirilir ve bir seferde yapılır; D satırları bitmeden hesap istenmez.

**Deneme uygulaması:** `tv-deneme/` klasöründe durur, kendi kimliğiyle açılır ve denemeler bitince silinir. PR 23 ile `main`'e de girdi; yayına etkisi yoktur. TV'deki boş ViTV'nin üstüne kurulmaz; o, D13 için yerinde kalır. Menüden seçilir ya da bilgisayardan `calistir("D7")` ile başlatılır. `node tv-deneme/dene.cjs` onu TV'siz yürütür. G denemelerinde hesap yalnızca bellekte tutulur, diske yazılmaz; kayda kanal ve film adı, adres ve şifre düşmez (`dene.cjs` sınar).

**Uydurma sağlayıcı:** `bizimtv-prova` adıyla yayında (`wrangler.prova.jsonc`), `http` üzerinden de yanıt veriyor ve CORS başlığı göndermiyor, yani D4'e uygun. Eklenenler `mock/prova.ts` başında yazar: bitmeyen ve üç türlü kesilen TS (D3), User-Agent (D4), örnek dosyalar (D8, D9; `tv-deneme/ornek.sh` üretir), `buyuk-arsiv` hesabı (D10), anahtarla açılan sonuç kaydı (D1 olmazsa yedek yol). 2026-12-26'da yayımlandı; yeniden yayımlamadan önce kullanıcıya sorulur. Sonuç kaydının anahtarı depoda yoktur. Örnekleri GitHub'daki çalışma dalından okur, dal silinmeden önce prova da kaldırılır. `test/core/prova.test.ts` örnek dosyalara bağlıdır, `tv-deneme/` silinince birlikte silinir.

**G denemeleri:** hesabı kullanıcı sağlar ve bilgileri yalnızca kendisi, TV'de girer. Hesap tek bağlantılı olabilir ve yalnızca TS verebilir; o sırada başka yerde açılmaz. Hata ayıklama bağlantısı kapalı tutulur, çünkü istek adreslerinde şifre görünür. Bitince uygulamanın verisi silinir.

| No | Deneme | Geçer | Geçmezse | Sonuç |
|---|---|---|---|---|
| D1 | Uygulamayı hata ayıklama kipinde açma (SDK'nın `tz run -d` komutu), bilgisayardan Chrome ile bağlanma | Konsol kaydı okunuyor, sayfa yenilenebiliyor. Motor sürümü de buradan okunur | Uygulama kaydını ekranda gösterir ya da bilgisayardaki küçük bir alıcıya yollar (güvenlik duvarı izni ister, kullanıcıya sorulur) | **Geçti** (2026-12-26), ama `tz run -d` ile değil: o "debug 0" deyip bağlantı noktası vermiyor. Yol: uygulamayı kapat, `sdb shell 0 debug <uygulama kimliği>` ile aç, verdiği bağlantı noktasını `sdb forward` ile bilgisayara al. Konsol okundu, uygulamaya komut gönderildi (`tv-deneme/bag.mjs`). TV: Tizen 10.0, Chromium 130. **Etki:** kayıt için ayrı alıcı gerekmez |
| D2 | `localStorage` ve IndexedDB'ye değer yaz, üstüne yeni sürüm kur | Değerler duruyor | Yedekleme ilk sürüme girer. **Beklenen sonuç budur:** Samsung belgesi böyle yazıyor, SDK da kurmadan önce eski sürümü kaldırıyor | **Veri silindi** (2026-12-26): kapat-aç'ta duruyordu, 1.0.1 üstüne kurulunca `localStorage` ve IndexedDB boşaldı. SDK ile kurma denendi; mağaza güncellemesi denenmedi. **Etki:** yedekleme ilk sürüme girer (4. bölüm, 4. soru) |
| D3 | AVPlay ile hiç bitmeyen MPEG-TS, 20 dakika; sonra yayını sunucudan kes | Oynuyor, kesinti anlaşılıyor, yeniden açılıyor | **Dur, kullanıcıya söyle:** sağlayıcı yalnızca bunu veriyor | **Geçti** (2026-12-26). 20 dakika oynadı, 3 saniyeyi aşan donma yok; oynatma süresi gerçek zamanın en çok 1,1 sn gerisinde kaldı, boş bellek değişmedi (485–499 MB). Kesinti anlaşılıyor ve yeniden açılıyor. Sunucu bağlantıyı kapatınca ya da koparınca, eldeki tampon bittikten sonra (yaklaşık 7 sn) "yayın bitti" olayı geliyor. Sunucu bağlı kalıp susunca olay gelmiyor, durum hep `PLAYING`; yalnızca oynatma süresinin durmasından anlaşılıyor. Yeniden açma yaklaşık 1 sn. Kısa tampon olayı 181 kez geldi, çoğu ilk üç dakikada, oynatma süresi buna rağmen ilerledi; görüntüye yansıyıp yansımadığına gözle bakılmadı. **Etki:** donma bekçisi oynatma süresini izler; "yükleniyor" göstergesi her tampon olayında değil, süre durunca çıkar |
| D4 | CORS başlığı vermeyen `http` adresinden `fetch`; gönderilen User-Agent | Yanıt okunuyor | **Dur, kullanıcıya söyle:** listeleri başka yoldan almak mimariyi değiştirir | **Geçti** (2026-12-26): `http` yanıtı CORS başlığı olmadan okundu. `fetch` tarayıcı kimliğini (`Mozilla/5.0 (SMART-TV; … Tizen 10.0) …`), AVPlay `samsung-agent/1.1` gönderiyor. **Etki:** mimari değişmez; User-Agent'a bakan sağlayıcı ikisini ayrı görür, G1'de bakılır |
| D5 | Renk menüsü: uygulamada açılıyor mu, dört tuş geliyor mu, art arda basınca açık kalıyor mu | Üçü de evet | Renkli tuş kullanımı kullanıcıyla yeniden konuşulur | **Kısmen geçti** (2026-12-27): menü uygulamada açılıyor, dört rengin tuşu da geliyor. Menü her basışta kapanıyor, yeniden basmak için 123 ile açmak gerekiyor. **Etki:** renkli tuş art arda basılan işlere verilmez; kullanımı tasarımda kullanıcıyla konuşulur |
| D6 | CH, sayı, medya, Geri ve Ana Ekran tuşları | Kaydedilen tuşlar geliyor. CH için iki Samsung belgesi çelişiyor | CH yerine yön tuşları | **Geçti** (2026-12-27): CH yukarı `ChannelUp`, CH aşağı `ChannelDown`, CH'ye basma `Guide` gönderiyor; Geri ve yön tuşları geliyor. Sayı tuşları denenmedi, oynat/duraklat'tan kayıt gelmedi. Kullanıcı duraklatmak için yön tuşlarının ortasındaki OK'u kullanıyor (`Enter`). Ana Ekran uygulamaya gizlenme olayı olarak geliyor (D12). **Etki:** kanal değiştirme CH ile yapılır, CH'ye basınca kanal listesi ya da rehber açılabilir; film izlerken OK oynatır ve duraklatır, ayrı tuşa güvenilmez |
| D7 | Kanal açılış süresi: 4 ve 10 saniyelik buffer | Ölçüldü | — | **Ölçüldü** (2026-12-26, üçer kez, oynatma süresinin ilerlemesine göre). Sunucu önceden veri biriktirmeyen TS: 4 sn 5,0–6,0 sn; 10 sn 5,0–11,1 sn. 10 sn'lik veriyi hemen veren TS: 0,9–1,0 sn; 1,3–2,1 sn. HLS: 1,8–2,3 sn; 1,9–2,0 sn. **Etki:** açılış tamponu 4 sn kalır; süreyi asıl sunucunun ne kadar veriyi hemen verdiği belirliyor |
| D8 | Film içi SRT, TV'nin "Altyazı" ayarı açık ve kapalı; birden çok ses izi | Metin olayla geliyor, ses değişiyor | Altyazı kapsamı kullanıcıyla konuşulur | **Geçti** (2026-12-27), TV'nin "Altyazı" ayarı kapalıyken de açıkken de aynı: SRT metni iz seçmeden olayla geldi, iki altyazı arasında geçildi, ses izi değişti, ileri ve geri sarma 0,4 sn'nin altında. Türkçe harfler doğru. Altyazının dili boş geliyor, ses izininki geliyor. Kalın (300 Hz) ses izi ilk turda duyulmadı, ses açılınca duyuldu. İzleyen altyazıları sırayla gördü, üst üste çift yazı bildirmedi. **Etki:** altyazıyı uygulama çizer, TV ayarı şart değil; dil adı yoksa "Altyazı 1, 2" yazılır |
| D9 | H.264 4K, HEVC 4K, MP2 ve DTS ses örnekleri | Hangi hata kodunun geldiği yazıldı | — | **Yazıldı** (2026-12-27, izleyen baktı). H.264 4K 25 kare, HEVC 4K 50 kare, AC3 ve MP2: görüntü ve ses var. H.264 4K 50 kare (düzey 5.2) her denemede hazırlanırken `InvalidAccessError` ile açılmadı; dosya erişilebilirdi ve belge en çok 5.1 diyor. DTS: görüntü var, ses yok, hata gelmiyor; ses izi listesi boş. **Etki:** `InvalidAccessError` hem ağ sorunu hem desteklenmeyen biçim demek, iletide ikisi de söylenir; ses izi yoksa "bu TV bu sesi çalamıyor" denir |
| D10 | Uydurma büyük arşiv: 20.000 kanal, 4.000 film, 2.000 dizi. `mock/` şu an en çok 100 film veriyor, genişletilir | Akıcı geziliyor, uygulama kapanmıyor. Belgeler deneme kurulumu için 120 MB, mağaza için 380 MB sınır yazıyor; hedef 120 | Kategori kategori yükleme | **Çoğu geçti** (2026-12-26): kapanmadı. İndirme listede en çok 0,7 sn, ayrıştırma 0,2 sn, 20.000 kanalda arama 0,18 sn. Kanal listesi 50 kare/sn, 50 ms'yi aşan 1 kare. Afişler 45 kare/sn, 50 ms'yi aşan 31 kare, en uzunu 1 sn. Boş bellek 483 MB'den 416 MB'ye indi; uygulamanın kendi kullanımı okunamadı (`performance.memory` sabit 10 MB), yani 120 MB hedefi doğrulanmadı. Afişlerin hepsi aynı görseldi. **Etki:** listeler bir kerede yüklenebilir, yalnızca görünen satırlar çizilir; afişler kaydırma durunca yüklensin |
| D11 | `crypto.subtle` ile dışarı verilemeyen anahtar, IndexedDB'de. Chromium 120'de var, TV'de denenmedi | Yeniden açınca çözülüyor | Saklama kullanıcıyla konuşulur | **Geçti** (2026-12-26): uygulama kapatılıp açılınca çözüldü, anahtar dışarı verilemedi. Üstüne kurunca D2 gibi silindi. **Etki:** şifreli saklama yapılabilir; yedek bu anahtara güvenemez |
| D12 | Canlı yayındayken Ana Ekran'a çıkıp dönme | Yayın geri geliyor | Yayın baştan açılır | **Geçti** (2026-12-27, görüntü ve ses döndü). `suspend`/`restoreAsync`: 25 sn sonra dönüşte 12,7 ve 12,9 sn sürdü, eski konumdan devam etti. Çıkarken kapatıp dönünce yeniden açma: 1,1 ve 1,6 sn. İkisi ikişer kez denendi. **Etki:** canlı yayın çıkarken kapatılır, dönünce baştan açılır |
| D13 | Uygulama ertesi gün ve geliştirici modu kapalıyken duruyor mu | Duruyor | Başka yol kullanıcıyla kararlaştırılır | **Geçti** (2026-12-27). Ertesi gün iki uygulama da duruyordu. Geliştirici modu kapatılıp TV yeniden başlatıldıktan sonra deneme uygulaması açıldı, kayıtlı verisi ve anahtarı yerindeydi; o sırada TV bilgisayardan bağlantı kabul etmiyordu. Kapat-aç ve fişten çekmede de durmuştu (2026-12-26). **Etki:** geliştirici modu yalnızca kurarken açılır |
| G1 | Sağlayıcının listesi ve yayını TV'den doğrudan açılıyor | Açılıyor | **Dur, kullanıcıya söyle** | **Geçti** (2026-12-27). Hesap yalnızca TS veriyor ve tek bağlantıya izin veriyor. Binlerce öğelik canlı, film ve dizi listelerinin hepsi birlikte 2 saniyenin altında okundu. 4K HEVC ve E-AC3 sesli kanal oynadı, 8 sn'de açıldı. **Etki:** mimari değişmez, listeler açılışta yüklenir |
| G2 | Bir canlı kanal 20 dakika, on kanal arka arkaya | Kopmuyor ya da kendisi dönüyor | — | **Kendisi dönüyor** (2026-12-27). On kanalın onu da açıldı: beşi 1,2–1,4 sn, beşi 4–5 sn. H.264, MPEG-2 ve MP2 türü ses sorunsuz. 20 dakikada yayın üç kez koptu (14., 15,5. ve 20. dakika), üçü de `PLAYER_ERROR_CONNECTION_FAILED` olayıyla anlaşıldı; ilk denemede geri açıldı (9,1, 1,2 ve 1,2 sn). İzleyen "ara sıra" takılma gördü. Kopmanın sağlayıcıdan mı ağdan mı geldiği belli değil. **Etki:** yeniden bağlanma ilk sürümün zorunlu parçası; kopunca son görüntü yerine kısa bir "yeniden bağlanıyor" gösterilir |
| G3 | MKV filmde ileri ve geri sarma, kaldığı yerden devam | Çalışıyor | — | **Geçti** (2026-12-27). MKV filmde ileri ve geri sarma 3–7,5 sn sürdü, doğru yere gitti. Film kapatılıp açıldıktan sonra kaldığı yere sarma 3,2 sn, açılışla birlikte yaklaşık 6 sn. Film çok sayıda ses izi içeriyordu. **Etki:** sarma sürerken gösterge çıkar, art arda basışlar tek sarmada birleştirilir; ses izi listesi kaydırılabilir olur |

**1. dilimin TV ölçümleri** (2027-01-01, gerçek hesap, U8000F):

| Ölçüm | Sonuç | Karar |
|---|---|---|
| Açılıştan listeye | 1,3 sn (hedef 5) | — |
| 400 satır kaydırma, saniyede 20 satır | Işık açık 47,2 kare/sn, 50 ms'yi aşan 15 kare, en uzunu 100 ms; kapalı 56,6 kare/sn, 2 kare, 83 ms | Hedef 45'in üstünde, ışık kalır. Hızlı kaydırırken ışığı çizmemek 2. dilimde denenebilir |
| Tek tek gezinirken ışık geçişi | 59,6 kare/sn, uzun kare yok | Işık hareketli kalır |
| 80 film afişi | `fetch` ile küçültme 4,4 sn, düz `<img>` 4,1 sn; açılmayan yok | Fark küçük, `fetch` yolu kalır: bellek sınırlı tutulur ve ışık görselden gelir |
| Boş bellek | Önce 495, sonra 540 MB | Sorun yok |
| 30 px liste yazısı | Kullanıcı: okunuyor | 30 px kalır |
| Odak | Kullanıcı: hangi satırda olunduğu belli | — |
| Logolar | İlk 40 kanalın 11'inde logo adresi var, 11'i de geldi | Uygulama doğru. Logolar dikey kartların ortasında küçük duruyor; 2. dilimde boş kenarları kırpılır, logosu olmayan kanalın kutusuna adının baş harfleri yazılır |
| Yayın, 4 sn tampon | Açılış 1,7 sn, bekleme 0, gecikme 0,2 sn; kullanıcı ses sorunu duymadı | Açılış tamponu 4 sn kalır |
| Görüntü oranı | Eski çözünürlüklü bir kanal yaklaşık 1,25 oranında, yani dar çizildi | Oynatıcı artık `PLAYER_DISPLAY_MODE_AUTO_ASPECT_RATIO` seçer; TV'de bakılacak |

Kesik ses: uygulama açılış tamponunu Samsung'un alt sınırı olan 4 saniyeye indiriyor; AVPlay'in varsayılanı 10 saniyedir ve Samsung değiştirilmemesini öneriyor (`docs/samsung/7-sik-sorulanlar/multimedia-streaming.md`, 2. soru). Ölçüm yapılan kanalda 4 saniyede bekleme de ses sorunu da olmadı, yani neden bu çıkmadı ya da her kanalda değil. Yinelenirse deneme derlemesi oynarken tamponu, bekleme sayısını ve gecikmeyi gösterir; denetimler açıkken yukarı tuşu tamponu değiştirir.

D3 için yedek yol, `test/e2e/kopma.mjs` içindeki üreteci bilgisayarda çalıştırmaktır; `ffmpeg` ve güvenlik duvarı izni ister, bilgisayarda ikisi de yok.

## 4. Tasarımda karara bağlanacaklar

**Kullanıcıya sorulacaklar** (teker teker, tasarım aşamasında):

1. Eklentide kayıtlı hesap "TV'ye gönder" ile aktarılabilsin mi? **Karar (2026-12-27): evet.** Kullanıcı kurulum sayfasında kodu onaylar, sayfa göndermeden önce ayrıca onay ister ve şifreyi göstermez. Eklentinin kaydı değişmez; başka bir hesabı elle girme seçeneği de durur. Aynı onayla yedek de geri gelir.
2. Aynı hesap iki yerde açılınca kim kalsın? **Karar (2026-12-27): son açan.** ViTV sınırlı sayıda dener; yayın hemen yine kesiliyorsa durur, "Hesap başka bir cihazda açılmış olabilir" ve "Yeniden dene" gösterir. İnternet kesintisi ayrıdır: bekler, bağlantı gelince sürdürür.
3. PIN gelmeden yetişkin kategorileri Ayarlar'dan açılabilsin mi? **Karar (2026-12-27): evet, onayla.** Yalnızca açan profilde görünür. Profillerin şifresi olmadığı için bu bir koruma değildir; kullanıcıya söylendi.
4. Yedek nerede dursun? **Karar (2026-12-27): kullanıcının kendi sunucusunda.** IPTV şifresi yedeğe girmez.
5. ViTV'nin görünümü. **Karar (2026-12-27): Apple cihazlarının tasarım anlayışı; ilk iki taslaktan A ("Sade") temel alınır, daha şık olur, başarımı çok düşürmez.** Buna göre çizilen beş ekranı kullanıcı onayladı (ana sayfa, filmler, canlı TV, kanal açılırken, oynatıcı); dizi, arama, ayarlar, eşleştirme ve profil ekranları sonradan çizildi ve tasarımla birlikte onaylandı (2026-12-27). Hepsi kullanıcının Claude hesabındaki "ViTV ekran taslakları" sayfasında. `DESIGN.md` yalnızca kurulum sayfası içindir.

6. Yapım yolu. **Karar (2026-12-27): hazır arayüz paketi yok.** Düz TypeScript; seçenekler tasarım belgesinde.

**Görünüm kuralları** (onaylanan taslaktan)

- Ekran ışığını seçili öğeden alır: afişin ya da logonun küçültülüp bir kez yumuşatılmış hâli (yaklaşık 64×36) küçük bir katman olarak büyütülür. Canlı bulanıklık (`backdrop-filter`, `filter`) kullanılmaz; hareket yalnızca `transform` ve `opacity` ile olur. TV'deki hızı ilk geliştirme diliminde ölçülür; takılırsa ışık sabitlenir, düzen değişmez.
- Zemin tam siyah, yazı beyaz, ikincil yazı beyazın %72'si. Renk yalnızca içerikten ve dört kumanda tuşundan gelir.
- Yazı tipi Mona Sans (OFL), pakete konur: başlık ve sayılarda geniş, metinde normal kesim. En küçük yazı 26 px, liste yazısı 30 px. Samsung listede 38 px öneriyor (`docs/samsung/8-tasarim/apps-screen.md`); 30 px'in uzaktan okunduğuna TV'de bakılır.
- Ekranda tek odak vardır; beyaz plaka ya da beyaz çerçeveyle gösterilir.
- Kanalda logo gösterilir, çünkü Xtream kanal için başka görsel vermiyor. Düşük çözünürlüklü logo büyütülmez, logo yoksa kanalın adı yazılır.
- Kanal açılırken (G2'de 1–5 sn, G1'deki 4K kanalda 8 sn) dönen gösterge yerine kanalın rengi, logosu ve numarası görünür.

**Eşleştirmenin uyması gerekenler**

- Kodu TV gösterir (QR ve elle yazılacak kısa kod). Kullanıcı kodu telefonda, parolayla girilen kurulum sayfasında onaylar.
- Kısa kod tek başına hesabı vermez: TV en az 128 bitlik kendi anahtarıyla, bir kez alır. Kod denemelerinin ayrı sınırı olur; giriş kilidi paylaşılırsa ev sahibi dışarıda kalır.
- Telefonda ayrıca şifreleme önerisinden vazgeçildi, nedeni tasarım belgesinde.
- Geçici kayıt ayrı bir Durable Object'te durur. `Profile` içinde olursa tek alarmı film eşleştirmeyle paylaşır ve silme kaçabilir; `kaydet` kullanılırsa canlı eklentinin hesabı değişir. "Eklentinin durumu değişmedi" testi yazılır.
- Sunucu adresi depoya yazılmaz; paketlerken git'in görmediği bir dosyadan gelir.
- Telefon yalnızca biçimi denetler. Bağlantıyı TV sınar, çünkü sağlayıcıya o bağlanacak.
- IPTV sayfası TV'deki hesabı göremez, geçici kopya silinir. Sayfada ne bulunduğu tasarım belgesinde yazar.

**Saklama**

- Yalnızca şifre değil, kaynağın tamamı ve M3U listesi şifrelenir; M3U adreslerinin içinde de şifre bulunur. Bu, meraklı bakışı ve kayıtlara sızmayı önler, TV'nin deposunu ele geçirene karşı kesin koruma değildir.
- Samsung'un `keymanager`'ı artık kullanılamıyor (`docs/samsung/9-magaza/launch-checklist.md`).
- Favori, geçmiş ve gizli kategori kaydı hesap, öğe numarası, ad ve kategoriyi birlikte tutar. Numara tek başına yetmez: sağlayıcı değişince başka kanalı gösterir. Tek bir başarısız yenilemede kayıt silinmez.

## 5. `src/core` TV'de

| Dosya | Durum |
|---|---|
| `categories`, `text`, `types`, `m3u`, `library`, `xtream` | Olduğu gibi |
| `source` | `URL.parse` Chromium 120'de yok (denendi), hesap girişi çöker. `URL.canParse` ve `new URL` ile değiştirilir. TV 10.0 olduğu için orada görünmez |
| `http`, `snapshot`, `settings`, `errors` | Küçük uyarlama: 24 MB sınırı ve User-Agent buluta göre, hata metinleri "bulut" diyor; API yanıt vermeyince M3U'ya düşer ve kanal numaraları değişir |
| `playback`, `stremio`, `titles`, `match` | Stremio'ya özel. Arama, şimdiki/sonraki program ve biçim seçimi buradan ayrılır; yeniden açma sınırları örnek alınır |

- Kural: `src/core` Chromium 120'de çalışır; bunu sınayan bir test eklenir.
- Modül betiği `file://` altında çalışmayabilir; kod tek dosyada paketlenir.
- Sızıntı taramasına (`tools/tara.mjs`) özel ağ adresi, DUID ve sertifika parolası kalıpları eklenir; bugün üçünü de görmüyor.

## 6. AVPlay'de bilinen tuzaklar

Kaynak: `docs/samsung/5-uygulama-gelistirme/avplay-api.md`. "TV'de" yazanlar açık kaynak bir oynatıcının (`muratcode/iptv-player-tizen`, MIT) kendi TV ölçümüdür; bizim TV'de doğrulanmadı.

- `prepare` ekranı dondurur, `prepareAsync` kullan. `seekTo` ya da `prepareAsync` sürerken başka komut verme; komutları sıraya koy (TV'de).
- Buffer yalnızca `IDLE` durumunda ayarlanır, en az 4 saniyedir ve açılışı da o kadar geciktirir. Öneri: açılış tamponu sabit 4–5 saniye, kullanıcının ayarı kopma sonrası tamponu değiştirir.
- `onbufferingcomplete` süre dolunca da gelir; donmayı oynatma süresinin ilerlemediğinden anla.
- Ses izi yalnızca oynarken değişir. Altyazı metni olayla gelir, uygulama çizer; resim altyazı gelmez (TV'de).
- `onerrormsg` yayın adresini içerir; yalnızca `error_code` alınır.
- `seekTo(0)` çalışmaz. Bazı MKV'lerde sarma olmaz, geri çağrı hiç gelmeyebilir; bekçi süre koy (TV'de).
- Üç görüntü kipi var: sığdır, doldur, otomatik.
- Kare hızı iz bilgisinde yok; 4K uyarısı sağlayıcının bilgisinden ya da hatadan sonra verilir.
- `registerKeyBatch` desteklenmeyen tek bir tuş adında bütünüyle hata verir; önce `getSupportedKeys`.
- Web Inspector yeni Chrome sürümlerinde düzgün çalışmayabilir (`application-testing.md`, 19).

## 7. Sertifika ve mağaza

- Yazar ve dağıtıcı sertifikası **2027-12-26'da** bitiyor (paketin imzasından okundu). Aynı yazar sertifikasıyla yenilenir; Kasım 2027'de başla. Bitince kurulu uygulamanın açılıp açılmadığı bilinmiyor.
- TV fabrika ayarına dönerse DUID değişir, dağıtıcı sertifikası yeniden alınır.
- Mağaza ilk sürümden sonradır. Türkiye'de yayımlamak Samsung'un ortaklık onayını ister ve uzun sürebilir; başvuruya kullanıcı karar verir. Baştan gözetilecek kurallar `docs/samsung/README.md` içinde, "Mağazaya kabul için baştan tasarlanacaklar". Samsung'un IPTV uygulamalarına özel koşulu denetlenmedi.
