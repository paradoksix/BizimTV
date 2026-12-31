---
name: BizimTV
description: Üstüne dantel serilmiş televizyon; seçilen satırlar kaydetmeden önce ekranında görünür
colors:
  petrol-duvar: "#0e6b63"
  petrol-koyu: "#0a524c"
  petrol-soluk: "#c9ebe5"
  murekkep: "#0d3532"
  murekkep-soluk: "#43665f"
  nane-alan: "#e6f3f0"
  nane-cizgi: "#cfe3df"
  zemin: "#ffffff"
  visne: "#a3214f"
  toz-pembe: "#f3b6c4"
  pembe-yazi: "#4d1026"
  ceviz: "#6b3a22"
  ekran: "#1d1420"
  iyi-zemin: "#d8f1da"
  iyi-yazi: "#124a20"
  hata-zemin: "#ffe3cf"
  hata-yazi: "#7a2a00"
typography:
  display: { fontFamily: "Bricolage Grotesque, system-ui, sans-serif", fontSize: "2rem", fontWeight: 800, lineHeight: 1.1, letterSpacing: "-0.025em" }
  headline: { fontFamily: "Bricolage Grotesque, system-ui, sans-serif", fontSize: "1.5rem", fontWeight: 700, lineHeight: 1.2, letterSpacing: "-0.015em" }
  title: { fontFamily: "Bricolage Grotesque, system-ui, sans-serif", fontSize: "1.125rem", fontWeight: 700, lineHeight: 1.3 }
  body: { fontFamily: "Bricolage Grotesque, system-ui, sans-serif", fontSize: "1rem", fontWeight: 400, lineHeight: 1.5 }
  label: { fontFamily: "Bricolage Grotesque, system-ui, sans-serif", fontSize: "0.875rem", fontWeight: 600 }
rounded:
  control: "8px"
  tv: "14px"
spacing:
  gutter-phone: "20px"
  gutter-desktop: "44px"
components:
  button-primary: { backgroundColor: "{colors.toz-pembe}", textColor: "{colors.pembe-yazi}", rounded: "{rounded.control}", padding: "10px 18px", height: "48px" }
  button-secondary: { backgroundColor: "{colors.nane-alan}", textColor: "{colors.murekkep}", rounded: "{rounded.control}", padding: "10px 18px", height: "48px" }
  button-danger: { backgroundColor: "{colors.hata-zemin}", textColor: "{colors.hata-yazi}", rounded: "{rounded.control}" }
---

# Design System: BizimTV

## Overview

**Creative North Star: "TV üstü dantel"**

Kurulum sayfası, evdeki televizyonun durduğu duvardır. Ana sayfaya seçilen her kategori, dantelli televizyonun ekranında bir satır olarak belirir. Dünya yalnızca renk, yazı ve bu tek öğeyle görünür; gezinme ve denetimler alışılmış web denetimleridir. Koyu mor "akış uygulaması" görünümünden bilerek uzak durulur.

## Colors

Açık değerler yukarıdadır; koyu görünüm karşılıkları `public/kurulum.css` içinde `light-dark()` ile durur.

- **Petrol:** duvar, bölüm çubuğu, seçili dilim.
- **Vişne:** işaretli kutu, odak, bağlantı, sıra numarası. Hata rengi değildir.
- **Toz pembe:** yalnızca ana düğme ve duvardaki odak.
- **Ceviz ve ekran moru:** yalnızca televizyon.
- **Turuncu tonlu hata, yeşil tonlu başarı:** durum kutuları ve silme düğmesi. Hatanın kırmızı olmaması, vişneyle karışmaması içindir.

## Typography

Tek aile: Bricolage Grotesque, `public/yazi/` içinden sunulur (OFL, lisans yanında). Boyutlar sabittir; 14 pikselin altına inilmez. Sayılar eşit genişlikte rakamla yazılır. Büyük harfli etiket kullanılmaz.

## Layout

- **Telefon (900 pikselin altı):** duvar üstte (ad, kaynak, TV), yapışkan bölüm çubuğu, kategoriler, sonra öteki bölümler. İlk kurulumda TV gizlenir, kaynak formu öne gelir.
- **Bilgisayar:** duvar solda sabit (en az 380 piksel, %34), iş alanı sağda en çok 860 piksel.
- Kaydet çubuğu kategoriler boyunca ekranın altında kalır.
- Bölümler kart değildir; boşluk ve ince çizgiyle ayrılır.
- **`/iptv` sayfası:** aynı duvar ve iş alanı. Televizyon ve dantel yoktur, çünkü gösterilecek satır yoktur; duvarda yerlerine kod alanı durur. Bölüm çubuğu da yoktur, sayfa kısadır. İş alanında sırayla hesabı gönderme (yalnızca kod bulununca), bağlı TV'ler ve yedek vardır.

## Elevation & Depth

Yüzeyler düzdür. Gölge yalnızca televizyonda, dantelde ve onay penceresinde vardır.

## Shapes

Denetimler 8, televizyon ve onay penceresi 14 piksel köşelidir.

## Components

- **Televizyon:** 3 satıra kadar ad karelerin üstünde, daha çoğunda yanında. Kasada "Ana sayfada 3 / 10 satır" yazar. Yeni satırın ekranı bir kez yanarak açılır; hareket azaltma açıksa yanmaz.
- **TV kareleri:** logolar zeminsiz, doğrudan ekranın üstünde durur. Logonun kendi zemini `public/logo.js` ile silinir, koyu yazısı açılır; Stremio’ya giden logo değişmez. Film ve dizi afişi dikey kareyi doldurur. Görsel yoksa ya da açılmazsa adın ilk harfi yazar.
- **Dantel:** `index.html` içindeki `#dantel` simgesi. Filet örgü: 6 birimlik gözler, dolu gözler motif. Yalnızca televizyonun üstünde durur.
- **Dilimli seçim:** gerçek radyo düğmeleri; seçili olan dolgulu. Seçim kapalıysa geçerli olan yine dolgulu, öteki soluktur.
- **Açılır liste:** yerleşik `details`; başlığı dolgulu satır, oku yönünü gösterir.
- **Sayfa değiştirici:** listenin altında ortalı "Geri", sayfa menüsü, "İleri"; sayfa boyu sağa yaslı, telefonda alt satırda.
- **Kod alanı (`/iptv`):** 24 piksel, kalın, aralıklı büyük harf ve eşit genişlikte rakam; TV'deki kodla göz göze karşılaştırılır.
- **Hesap seçimi (`/iptv`):** her satırı en az 48 piksel olan radyo listesi, ince çizgiyle ayrılır.
- **Durum kutusu (`.durum`):** boşken yer kaplamaz; iyi, hata ve yansız türü vardır.
- **Alan ve düğme:** en az 48 piksel yükseklik.

## Do's and Don'ts

- Do: yeni bir ayarı var olan bölüm yapısı ve denetimlerle ekle; bölüm çubuğuna bağlantısını koy.
- Do: metin karşıtlığını en az 4,5:1, denetim kenarını en az 3:1 tut.
- Don't: danteli başka yerde süs olarak yineleme.
- Don't: satır içi biçem, dış yazı tipi ya da dış görsel kullanma; içerik güvenlik ilkesi engeller. Sağlayıcının görselleri `/api/gorsel` üzerinden gelir.
- Don't: bir ekranda aynı iş için ikinci bir pembe düğme koyma.
