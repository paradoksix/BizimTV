"use strict";
// ViTV'nin TV denemeleri (docs/vitv-yol-haritasi.md, 3. bölüm). Atılacak kod; ürüne taşınmaz.
// D denemeleri uydurma sağlayıcı ve herkese açık yayınlarla yapılır. G denemelerinde hesabı yalnızca kullanıcı girer.

const { sunucu, kayit } = window.YEREL || { sunucu: "", kayit: "" };
const $ = (id) => document.getElementById(id);
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
const av = () => window.webapis.avplay;
const CANLI = `${sunucu}/live/kullanici/parola/21.ts`;
const TRT = "https://tv-trt1.medya.trt.com.tr/master.m3u8";

// ---- Kayıt: konsol (D1), ekran ve deneme sunucusu ----
const satirlar = [];
let gizliler = []; // G hesabının adresi, kullanıcı adı ve şifresi
let gonderilecek = [];
function yaz(no, ...parcalar) {
  let metin = parcalar.map((p) => (typeof p === "string" ? p : JSON.stringify(p))).join(" ");
  for (const g of gizliler) metin = metin.split(g).join("•••");
  const satir = `${new Date().toLocaleTimeString("tr-TR")} ${no} ${metin}`;
  console.log(`ViTV ${satir}`);
  satirlar.push(satir);
  gonderilecek.push(satir);
  $("kayit").textContent = satirlar.slice(-60).join("\n");
}
async function gonder() {
  if (!kayit || !gonderilecek.length) return;
  const paket = gonderilecek;
  gonderilecek = [];
  try {
    await fetch(`${sunucu}/_kayit/${kayit}`, { method: "POST", mode: "no-cors", body: paket.join("\n") });
  } catch {
    gonderilecek = paket.concat(gonderilecek);
  }
}
setInterval(gonder, 3000);
window.kayitlar = () => satirlar.join("\n");
const hataAdi = (h) => (h && (h.name || h.code)) || String(h);
window.addEventListener("error", (e) => yaz("HATA", e.message, `${e.lineno}`));
window.addEventListener("unhandledrejection", (e) => yaz("HATA", hataAdi(e.reason), String((e.reason && e.reason.message) || "")));
/** Bir okumayı dener; olmazsa hatanın adını verir. */
const dene = (is) => { try { return is(); } catch (h) { return `yok (${hataAdi(h)})`; } };

// ---- Oynatıcı ----
let oturum = null; // { no, olay, sonKonum, sonIlerleme }
let durdurIstegi = 0;
class Durduruldu extends Error { constructor() { super("durduruldu"); this.name = "Durduruldu"; } }

function kapat() {
  oturum = null;
  document.body.classList.remove("oynuyor");
  $("altyazi").textContent = "";
  try { if (av().getState() !== "NONE") { av().stop(); av().close(); } } catch {}
}

/** Yayını açar; konum ilerlemeye başlayınca süreleri verir, açılamazsa hata koduyla reddeder. */
function ac(no, adres, { buffer = 4, olay = () => {}, sure = 40_000 } = {}) {
  kapat();
  return new Promise((coz, reddet) => {
    const bas = performance.now();
    const gecen = () => Math.round(performance.now() - bas);
    const o = (oturum = { no, sonKonum: 0, sonIlerleme: performance.now() });
    const olcum = {};
    let bitti = false;
    const sonuc = (is, deger) => { if (!bitti) { bitti = true; clearTimeout(bekci); is(deger); } };
    const hata = (kod) => { const h = new Error(kod); h.name = kod; sonuc(reddet, h); };
    const bekci = setTimeout(() => hata("BEKCI_SURESI_DOLDU"), sure);
    const benim = (is) => (...a) => { if (oturum === o) is(...a); };
    try {
      av().open(adres);
      av().setBufferingParam("PLAYER_BUFFER_FOR_PLAY", "PLAYER_BUFFER_SIZE_IN_SECOND", buffer);
      av().setBufferingParam("PLAYER_BUFFER_FOR_RESUME", "PLAYER_BUFFER_SIZE_IN_SECOND", buffer);
      av().setListener({
        onbufferingstart: benim(() => { olcum.tamponBasi ??= gecen(); olay("tampon başladı"); }),
        onbufferingcomplete: benim(() => { olcum.tamponSonu ??= gecen(); olay("tampon bitti"); }),
        oncurrentplaytime: benim((t) => {
          if (t > o.sonKonum) { o.sonKonum = t; o.sonIlerleme = performance.now(); }
          if (t > 0 && !bitti) { olcum.ilkKonum = gecen(); sonuc(coz, olcum); }
        }),
        onstreamcompleted: benim(() => { olay("yayın bitti"); hata("BASLAMADAN_BITTI"); }),
        onevent: benim((tur) => olay(`olay ${tur}`)),
        onerror: benim((kod) => { olay(`hata ${kod}`); hata(String(kod)); }),
        onerrormsg: benim((kod, metin) => {
          // Metin yayın adresini de içerir; yalnızca adres içermeyen alanlar yazılır.
          const a = dene(() => JSON.parse(metin));
          olay(`ayrıntı ${JSON.stringify({ error_code: a.error_code, codec: a.codec, demux: a.demux, resolution: a.resolution, fps: a.fps, detail_info: a.detail_info })}`);
        }),
        onsubtitlechange: benim((ms, metin, tur) => { olay(`altyazı ${tur} ${ms} ${String(metin).slice(0, 60)}`); $("altyazi").textContent = tur === "1" ? "" : metin; }),
        ondrmevent: () => {},
      });
      av().setDisplayRect(0, 0, 1920, 1080);
      document.body.classList.add("oynuyor");
      av().prepareAsync(benim(() => { olcum.hazir = gecen(); try { av().play(); } catch (h) { hata(hataAdi(h)); } }), benim((h) => hata(hataAdi(h))));
    } catch (h) { hata(hataAdi(h)); }
  });
}
const donukMs = () => (oturum ? performance.now() - oturum.sonIlerleme : Infinity);
/** Durdurulursa hemen, yoksa süre dolunca döner. */
async function izle(ms, adim = () => {}) {
  const istek = durdurIstegi;
  for (const son = performance.now() + ms; performance.now() < son; await bekle(250)) {
    if (durdurIstegi !== istek) throw new Durduruldu();
    if (adim()) return true;
  }
  return false;
}
const izler = (liste) => liste.map((i) => `${i.index}:${i.type}:${i.extra_info}`).join(" | ");

// ---- Kumanda ----
let tusAdlari = {};
function tuslariKaydet() {
  const alinmaz = /^(Volume|Exit$|Source$|Menu$|E-Manual$)/;
  try {
    const hepsi = window.tizen.tvinputdevice.getSupportedKeys();
    for (const { name, code } of hepsi) tusAdlari[code] = name;
    const kaydedilen = [], olmayan = [];
    for (const { name } of hepsi) {
      if (alinmaz.test(name)) continue;
      try { window.tizen.tvinputdevice.registerKey(name); kaydedilen.push(name); } catch { olmayan.push(name); }
    }
    return { kaydedilen, olmayan };
  } catch (h) { return hataAdi(h); }
}
let tusDinle = null;
let kutuTusu = null;
let soruCevap = null;

/** İzleyene sorar; cevabı kayda yazar. */
function sor(no, metin, secenekler = { ArrowUp: "ikisi de var", ArrowLeft: "yalnız görüntü", ArrowRight: "yalnız ses", ArrowDown: "hiçbiri yok" }) {
  const oklar = { ArrowUp: "▲", ArrowLeft: "◀", ArrowRight: "▶", ArrowDown: "▼" };
  $("soru").textContent = `${metin}\n${Object.entries(secenekler).map(([k, v]) => `${oklar[k]} ${v}`).join("   ")}`;
  $("soru").hidden = false;
  return new Promise((coz) => {
    soruCevap = (tus) => {
      const cevap = tus === "Back" ? "cevap verilmedi" : secenekler[tus];
      if (!cevap) return;
      soruCevap = null;
      $("soru").hidden = true;
      yaz(no, `izleyen: ${metin} → ${cevap}`);
      coz(cevap);
    };
  });
}

// ---- Saklama ----
function depo(kip, is) {
  return new Promise((coz, reddet) => {
    const ac = indexedDB.open("deneme", 1);
    ac.onupgradeneeded = () => ac.result.createObjectStore("s");
    ac.onerror = () => reddet(ac.error);
    ac.onsuccess = () => {
      const islem = ac.result.transaction("s", kip);
      const istek = is(islem.objectStore("s"));
      islem.oncomplete = () => { ac.result.close(); coz(istek.result); };
      islem.onerror = () => { ac.result.close(); reddet(islem.error); };
    };
  });
}
const surum = () => dene(() => window.tizen.application.getAppInfo().version);

// ---- Denemeler ----
const denemeler = {
  Bilgi: ["Cihaz ve motor", async (no) => {
    yaz(no, "uygulama", surum(), "| UA", navigator.userAgent);
    yaz(no, "motor", (/Chrome\/([\d.]+)/.exec(navigator.userAgent) || [])[1] || "?", "| adres", location.protocol, "| güvenli bağlam", isSecureContext, "| subtle", !!(window.crypto && crypto.subtle), "| URL.parse", typeof URL.parse, "| ekran", `${innerWidth}x${innerHeight} @${devicePixelRatio}`);
    const cap = (k) => dene(() => window.tizen.systeminfo.getCapability(`http://tizen.org/feature/${k}`));
    yaz(no, "platform", cap("platform.version"), "| model", dene(() => webapis.productinfo.getModel()), "| yazılım", dene(() => webapis.productinfo.getFirmware()), "| 4K panel", dene(() => webapis.productinfo.isUdPanelSupported()), "| avplay", dene(() => av().getVersion()));
    yaz(no, "bellek", dene(() => ({ toplam: tizen.systeminfo.getTotalMemory(), bos: tizen.systeminfo.getAvailableMemory() })), "| js sınırı MB", performance.memory ? Math.round(performance.memory.jsHeapSizeLimit / 1e6) : "?");
    yaz(no, "depo", await navigator.storage.estimate().then(({ quota, usage }) => ({ quota, usage })).catch(hataAdi));
    yaz(no, "TV altyazı ayarı", altyaziAyari());
  }],

  D2: ["Kayıtlı veri: oku, sonra yaz", async (no) => {
    await veriOku(no);
    const deger = `sürüm ${surum()} · ${new Date().toISOString()}`;
    localStorage.setItem("d2", deger);
    await depo("readwrite", (s) => s.put(deger, "d2"));
    yaz(no, "yazıldı:", deger);
  }],

  D4: ["CORS'suz http adresinden liste", async (no) => {
    for (const [ad, yol] of [["kimlik", "/_kimlik"], ["hesap", "/player_api.php?username=kullanici&password=parola"], ["m3u", "/get.php?username=kullanici&password=parola"]]) {
      const bas = performance.now();
      try {
        const y = await fetch(sunucu + yol);
        const metin = await y.text();
        yaz(no, ad, "okundu", y.status, y.type, `${metin.length} bayt`, `${Math.round(performance.now() - bas)} ms`, ad === "kimlik" ? metin : "");
      } catch (h) { yaz(no, ad, "OKUNAMADI", hataAdi(h)); }
    }
    try {
      await ac(no, `${CANLI}?ilk=10`);
      yaz(no, "AVPlay'in gönderdiği", await (await fetch(`${sunucu}/_kimlik`)).text());
    } catch (h) { yaz(no, "AVPlay User-Agent okunamadı", hataAdi(h)); }
  }],

  D11: ["Dışarı verilemeyen anahtar", async (no) => {
    await anahtarOku(no);
    try {
      const key = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const veri = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode("uydurma gizli metin"));
      await depo("readwrite", (s) => s.put({ key, iv, veri, surum: surum() }, "d11"));
      yaz(no, "anahtar yazıldı; uygulama yeniden açılınca kendiliğinden sınanır");
    } catch (h) { yaz(no, "OLMADI", hataAdi(h)); }
  }],

  D7: ["Kanal açılış süresi (~3 dk)", async (no) => {
    for (const [ad, adres] of [["TS, birikimsiz", `${CANLI}?ilk=0`], ["TS, 10 sn birikimli", `${CANLI}?ilk=10`], ["HLS TRT 1", TRT]]) {
      for (const buffer of [4, 10]) {
        for (let tur = 1; tur <= 3; tur++) {
          try { yaz(no, ad, `buffer ${buffer}`, `#${tur}`, await ac(no, adres, { buffer })); } catch (h) { yaz(no, ad, `buffer ${buffer}`, `#${tur} açılmadı`, hataAdi(h)); }
          await izle(1500);
        }
      }
    }
  }],

  D9: ["4K, MP2, DTS örnekleri (soru sorar)", async (no) => {
    for (const ad of ["h264-4k25.mp4", "h264-4k50.mp4", "hevc-4k50.mkv", "ses-ac3.mkv", "ses-mp2.ts", "ses-dts.mkv"]) {
      try {
        const olcum = await ac(no, `${sunucu}/ornek/${ad}`, { olay: (m) => /hata|ayrıntı|olay/.test(m) && yaz(no, ad, m) });
        yaz(no, ad, "açıldı", olcum, dene(() => izler(av().getTotalTrackInfo())));
        await izle(3000);
        await sor(no, `${ad}: görüntü ve ses var mı?`);
        yaz(no, ad, "konum", oturum && oturum.sonKonum, dene(() => av().getState()));
      } catch (h) { if (h instanceof Durduruldu) throw h; yaz(no, ad, "AÇILMADI", hataAdi(h)); }
    }
  }],

  D8: ["Film: altyazı, ses izi, sarma (soru sorar)", async (no) => {
    yaz(no, "TV altyazı ayarı", altyaziAyari());
    let altyazi = 0;
    await ac(no, `${sunucu}/ornek/film.mkv`, { olay: (m) => { if (m.startsWith("altyazı")) altyazi++; yaz(no, m); } });
    const liste = av().getTotalTrackInfo();
    yaz(no, "izler", izler(liste));
    await izle(8000);
    yaz(no, "iz seçmeden gelen altyazı olayı", altyazi);
    const [sesler, metinler] = ["AUDIO", "TEXT"].map((t) => liste.filter((i) => i.type === t));
    await sor(no, "Şu an ses kalın mı, ince mi?", { ArrowLeft: "kalın", ArrowRight: "ince", ArrowDown: "ses yok" });
    for (const iz of [...metinler, ...sesler.slice().reverse()]) {
      altyazi = 0;
      try { av().setSelectTrack(iz.type, iz.index); yaz(no, "seçildi", iz.type, iz.index); } catch (h) { yaz(no, "SEÇİLEMEDİ", iz.type, iz.index, hataAdi(h)); }
      await izle(7000);
      yaz(no, "şu an", dene(() => izler(av().getCurrentStreamInfo())), "| altyazı olayı", altyazi);
      if (iz.type === "AUDIO") await sor(no, "Ses şimdi kalın mı, ince mi?", { ArrowLeft: "kalın", ArrowRight: "ince", ArrowDown: "ses yok" });
    }
    for (const hedef of [60_000, 10_000]) {
      const bas = performance.now();
      const sonuc = await Promise.race([
        new Promise((r) => { try { av().seekTo(hedef, () => r("tamam"), (h) => r(`hata ${hataAdi(h)}`)); } catch (h) { r(`hata ${hataAdi(h)}`); } }),
        bekle(10_000).then(() => "geri çağrı gelmedi"),
      ]);
      const ms = Math.round(performance.now() - bas);
      await izle(3000);
      yaz(no, `sarma ${hedef}`, sonuc, `${ms} ms`, "| konum", dene(() => av().getCurrentTime()));
    }
  }],

  D3: ["TS kesilince: üç tür kesinti (~3 dk)", async (no) => {
    for (const nasil of ["bitir", "kopar", "sus"]) {
      let bas = 0;
      const gecen = () => `kesintiden ${((performance.now() - bas) / 1000 - 20).toFixed(1)} sn sonra`;
      let bildirim = false;
      try {
        bas = performance.now();
        await ac(no, `${CANLI}?ilk=6&sonra=20&nasil=${nasil}`, { olay: (m) => { if (performance.now() - bas > 15_000) { yaz(no, nasil, m, gecen()); if (/hata|yayın bitti/.test(m)) bildirim = true; } } });
        const dondu = await izle(60_000, () => bildirim || donukMs() > 8000);
        yaz(no, nasil, bildirim ? "OLAYLA anlaşıldı" : dondu ? "yalnızca konum donmasıyla anlaşıldı" : "60 saniyede anlaşılmadı", gecen(), "| durum", dene(() => av().getState()), "| konum", oturum && oturum.sonKonum);
        yaz(no, nasil, "yeniden açıldı", await ac(no, `${CANLI}?ilk=6`));
        await izle(4000);
      } catch (h) { if (h instanceof Durduruldu) throw h; yaz(no, nasil, "HATA", hataAdi(h)); }
    }
  }],

  "D3-uzun": ["TS 20 dakika kesintisiz", async (no) => {
    const bellek = () => dene(() => Math.round(tizen.systeminfo.getAvailableMemory() / 1e6));
    let donma = 0, donuk = false;
    yaz(no, "başladı", await ac(no, CANLI, { olay: (m) => yaz(no, m) }), "| boş bellek MB", bellek());
    const bas = performance.now();
    let sonrakiKayit = 60_000;
    await izle(20 * 60_000, () => {
      if (donukMs() > 3000 && !donuk) { donuk = true; donma++; yaz(no, "dondu, konum", oturum && oturum.sonKonum); }
      if (donukMs() < 1000) donuk = false;
      const g = performance.now() - bas;
      if (g > sonrakiKayit) { sonrakiKayit += 60_000; yaz(no, `${Math.round(g / 60_000)}. dk`, "konum", oturum.sonKonum, "| fark ms", Math.round(g - oturum.sonKonum), "| boş bellek MB", bellek()); }
      return donukMs() > 60_000;
    });
    yaz(no, "bitti; donma", donma, "| konum", oturum && oturum.sonKonum);
  }],

  D10: ["Büyük arşiv: liste ve afişler (~2 dk)", async (no) => {
    const api = `${sunucu}/player_api.php?username=buyuk-arsiv&password=parola&action=`;
    const veri = {};
    const bellek = () => ({ js: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1e6) : "?", bos: dene(() => Math.round(tizen.systeminfo.getAvailableMemory() / 1e6)) });
    yaz(no, "önce MB", bellek());
    for (const ad of ["get_live_streams", "get_vod_streams", "get_series"]) {
      const t0 = performance.now();
      const metin = await (await fetch(api + ad)).text();
      const t1 = performance.now();
      veri[ad] = JSON.parse(metin);
      yaz(no, ad, veri[ad].length, `${(metin.length / 1e6).toFixed(1)} MB indirme ${Math.round(t1 - t0)} ms, ayrıştırma ${Math.round(performance.now() - t1)} ms`, bellek());
    }
    const kanallar = veri.get_live_streams;
    const t = performance.now();
    const bulunan = kanallar.filter((k) => k.name.toLocaleLowerCase("tr").includes("kanal 1999")).length;
    yaz(no, `arama ${bulunan} sonuç, ${Math.round(performance.now() - t)} ms`);
    try {
      await kaydir(no, "kanal listesi", kanallar.length, 1, 60, (i) => `<div class="satir">${i + 1} · ${kanallar[i].name}</div>`);
      const afisler = [...veri.get_vod_streams.map((f) => [f.name, f.stream_icon]), ...veri.get_series.map((d) => [d.name, d.cover])];
      await kaydir(no, "afişler", afisler.length, 8, 360, (i) => `<div class="oge"><img src="${afisler[i][1]}">${afisler[i][0]}</div>`);
    } finally { $("izgara").hidden = true; $("izgara").textContent = ""; }
    yaz(no, "sonra MB", bellek());
  }],

  "D5-D6": ["Tuşlar ve renk menüsü (siz basarsınız)", async (no) => {
    yaz(no, "kayıt", tuslariKaydet());
    try { await ac(no, `${CANLI}?ilk=10`); } catch (h) { yaz(no, "yayın açılmadı", hataAdi(h)); document.body.classList.add("oynuyor"); }
    yaz(no, "SIRAYLA: 1) CH yukarı, CH aşağı, CH'ye bas  2) ⏯ ve ses dışındaki öteki tuşlar  3) 123/renk tuşu: menü açılsın, dört renk, sonra kırmızıya art arda 3 kez  4) Bitince Geri'ye iki kez");
    let geri = 0;
    const odak = (e) => yaz(no, "pencere olayı", e.type, document.hidden ? "gizli" : "görünür");
    for (const t of ["blur", "focus"]) window.addEventListener(t, odak);
    await new Promise((coz) => {
      tusDinle = (e, ad) => {
        yaz(no, "tuş", ad, e.keyCode, e.repeat ? "(basılı)" : "");
        geri = ad === "Back" ? geri + 1 : 0;
        if (geri === 2) coz();
      };
    });
    tusDinle = null;
    for (const t of ["blur", "focus"]) window.removeEventListener(t, odak);
    await sor(no, "Renk menüsü art arda basınca açık kaldı mı?", { ArrowUp: "açık kaldı", ArrowDown: "her basışta kapandı", ArrowLeft: "menü hiç açılmadı" });
  }],

  D12: ["Ana Ekran'a çık ve dön (iki kez)", async (no) => {
    for (const yol of ["suspend", "kapat-aç"]) {
      await ac(no, `${CANLI}?ilk=6`);
      yaz(no, yol, "Ana Ekran tuşuna basın, 10 saniye bekleyip uygulamaya dönün");
      await new Promise((coz) => {
        const istek = durdurIstegi;
        const bekci = setInterval(() => { if (istek !== durdurIstegi) bitir(); }, 300);
        const bitir = () => { clearInterval(bekci); document.removeEventListener("visibilitychange", degisti); coz(); };
        let ciktim = 0;
        async function degisti() {
          if (document.hidden) {
            ciktim = Date.now();
            yaz(no, yol, "gizlendi, durum", dene(() => av().getState()));
            if (yol === "suspend") yaz(no, yol, dene(() => { av().suspend(); return "suspend tamam"; })); else kapat();
            gonder();
            return;
          }
          const bas = performance.now();
          yaz(no, yol, `döndü, ${Math.round((Date.now() - ciktim) / 1000)} sn sonra, durum`, dene(() => av().getState()));
          if (yol === "suspend") {
            const konum = oturum.sonKonum;
            const s = await new Promise((r) => { try { av().restoreAsync(`${CANLI}?ilk=6`, null, false, () => r("restore tamam"), (h) => r(`restore HATA ${hataAdi(h)}`)); } catch (h) { r(`restore HATA ${hataAdi(h)}`); } });
            oturum.sonIlerleme = performance.now();
            for (let i = 0; i < 80 && oturum.sonKonum === konum; i++) await bekle(250);
            yaz(no, yol, s, `${Math.round(performance.now() - bas)} ms`, "| konum", konum, "→", oturum.sonKonum, dene(() => av().getState()));
          } else {
            await ac(no, `${CANLI}?ilk=6`).then((o) => yaz(no, yol, "yeniden açıldı", o), (h) => yaz(no, yol, "HATA", hataAdi(h)));
          }
          bitir();
        }
        document.addEventListener("visibilitychange", degisti);
      });
      if (!oturum) return;
      await sor(no, "Görüntü ve ses geri geldi mi?");
    }
  }],

  G0: ["Gerçek hesap: girişi yap (yalnız siz)", async (no) => {
    const f = await hesapFormu();
    let adres;
    try { adres = new URL(/^https?:\/\//i.test(f.adres) ? f.adres : `http://${f.adres}`); } catch { return yaz(no, "adres biçimi yanlış, yeniden girin"); }
    if (!f.kullanici || !f.sifre) return yaz(no, "eksik alan var, yeniden girin");
    hesap = { base: adres.origin, kullanici: f.kullanici, sifre: f.sifre };
    gizliler = [adres.origin, adres.host, adres.hostname, f.adres, f.kullanici, f.sifre, encodeURIComponent(f.kullanici), encodeURIComponent(f.sifre)].filter(Boolean).sort((a, b) => b.length - a.length);
    yaz(no, "hesap alındı; diske yazılmadı, uygulama kapanınca silinir. Sırada G1");
  }],

  G1: ["Gerçek hesap: liste ve bir kanal (~2 dk)", async (no) => {
    if (!hesap) return yaz(no, "önce G0 ile hesap girin");
    const { veri, ms } = await panel(no, "");
    const u = (veri && veri.user_info) || {};
    yaz(no, "hesap okundu", `${ms} ms`, { auth: String(u.auth), durum: /^active$/i.test(u.status) ? "etkin" : "etkin değil", baglanti: Number(u.max_connections) || "?", acik: Number(u.active_cons) || 0, bicim: [].concat(u.allowed_output_formats || []).filter((b) => /^(m3u8|ts|rtmp)$/.test(b)) });
    if (String(u.auth) === "0") { hesap = null; return yaz(no, "giriş reddedildi; G0 ile yeniden girin"); }
    for (const ad of ["get_live_categories", "get_live_streams", "get_vod_categories", "get_vod_streams", "get_series_categories", "get_series"]) {
      try {
        const s = await panel(no, ad);
        const liste = Array.isArray(s.veri) ? s.veri : Object.values(s.veri || {});
        arsiv[ad] = liste;
        yaz(no, ad, `${liste.length} öğe, ${s.mb} MB, ${s.ms} ms`);
      } catch (h) { if (h instanceof Durduruldu) throw h; yaz(no, ad, "OKUNAMADI", hataAdi(h)); }
    }
    const k = await ogeSec("Açılacak kanal", "get_live_categories", "get_live_streams");
    try {
      yaz(no, "canlı açıldı", await ac(no, canliAdres(k), { olay: gOlay(no) }), dene(() => izBicimi()));
      await izle(4000);
      await sor(no, "Kanal: görüntü ve ses var mı?");
    } catch (h) { if (h instanceof Durduruldu) throw h; yaz(no, "canlı AÇILMADI", hataAdi(h)); }
  }],

  G2: ["Gerçek hesap: 10 kanal, sonra 20 dakika", async (no) => {
    if (!hesap || !arsiv.get_live_streams) return yaz(no, "önce G0 ve G1");
    const ilk = await ogeSec("20 dakika açık kalacak kanal", "get_live_categories", "get_live_streams");
    const hepsi = arsiv.get_live_streams.filter((k) => k.category_id === ilk.category_id);
    const liste = hepsi.length >= 10 ? hepsi : arsiv.get_live_streams;
    const bas0 = Math.max(0, liste.indexOf(ilk));
    const adet = Math.min(10, liste.length);
    for (let i = 0; i < adet; i++) {
      const k = liste[(bas0 + i) % liste.length];
      try { yaz(no, `kanal ${i + 1}/${adet} açıldı`, await ac(no, canliAdres(k), { sure: 20_000, olay: gOlay(no) }), dene(() => izBicimi())); await izle(4000); } catch (h) { if (h instanceof Durduruldu) throw h; yaz(no, `kanal ${i + 1}/${adet} AÇILMADI`, hataAdi(h)); }
    }
    const dakika = (window.YEREL && window.YEREL.g2Dakika) || 20;
    let kopma = 0, tampon = 0, kesildi = false;
    const olay = (m) => { if (m === "tampon başladı") tampon++; if (/^(yayın bitti|hata)/.test(m)) kesildi = true; gOlay(no)(m); };
    /** Koparsa artan aralıkla en çok dört kez açar. */
    const acDene = async () => {
      for (const ara of [0, 2000, 5000, 10_000]) {
        await izle(ara);
        try { kesildi = false; yaz(no, "uzun yayın açıldı", await ac(no, canliAdres(ilk), { olay })); kesildi = false; return true; } catch (h) { if (h instanceof Durduruldu) throw h; yaz(no, "açılmadı", hataAdi(h)); }
      }
      return false;
    };
    if (!(await acDene())) return yaz(no, "uzun yayın hiç açılmadı");
    const bas = performance.now(), son = bas + dakika * 60_000;
    let sonraki = 120_000;
    while (performance.now() < son) {
      const koptu = await izle(Math.max(0, son - performance.now()), () => {
        const g = performance.now() - bas;
        if (g > sonraki) { sonraki += 120_000; yaz(no, `${Math.round(g / 60_000)}. dk | kopma`, kopma, "| tampon", tampon, "| boş bellek MB", dene(() => Math.round(tizen.systeminfo.getAvailableMemory() / 1e6))); }
        return kesildi || donukMs() > 8000;
      });
      if (!koptu) break;
      kopma++;
      yaz(no, `koptu, ${Math.round((performance.now() - bas) / 1000)}. sn`, kesildi ? "olayla" : "donarak");
      if (!(await acDene())) { yaz(no, "geri gelmedi"); break; }
    }
    yaz(no, "bitti; kopma", kopma, "| tampon", tampon);
    await sor(no, "Uzun yayında gözle görülür takılma oldu mu?", { ArrowUp: "olmadı", ArrowLeft: "ara sıra", ArrowRight: "sık sık", ArrowDown: "bakmadım" });
  }],

  G3: ["Gerçek hesap: filmde sarma ve devam", async (no) => {
    if (!hesap || !arsiv.get_vod_streams) return yaz(no, "önce G0 ve G1");
    const film = await ogeSec("Film (adın sonunda biçimi yazar, MKV seçin)", "get_vod_categories", "get_vod_streams", (f) => `${f.name}  [${f.container_extension}]`);
    const uzanti = /^\w{2,4}$/.test(film.container_extension || "") ? film.container_extension : "mp4";
    const adres = `${hesap.base}/movie/${encodeURIComponent(hesap.kullanici)}/${encodeURIComponent(hesap.sifre)}/${encodeURIComponent(film.stream_id)}.${uzanti}`;
    yaz(no, uzanti, "açıldı", await ac(no, adres, { olay: gOlay(no) }), dene(() => izBicimi()), "| süre dk", dene(() => Math.round(av().getDuration() / 60_000)));
    await izle(4000);
    await sor(no, "Film: görüntü ve ses var mı?");
    const sar = async (ad, hedef) => {
      const bas = performance.now();
      const sonuc = await Promise.race([
        new Promise((r) => { try { av().seekTo(hedef, () => r("tamam"), (h) => r(`hata ${hataAdi(h)}`)); } catch (h) { r(`hata ${hataAdi(h)}`); } }),
        bekle(20_000).then(() => "geri çağrı gelmedi"),
      ]);
      const cagri = Math.round(performance.now() - bas);
      await izle(5000);
      yaz(no, ad, sonuc, `${cagri} ms | hedef sn`, Math.round(hedef / 1000), "| konum sn", dene(() => Math.round(av().getCurrentTime() / 1000)));
    };
    const simdi = () => Number(dene(() => av().getCurrentTime())) || 0;
    await sar("sarma ileri 10 dk", simdi() + 600_000);
    await sar("sarma geri 5 dk", Math.max(1000, simdi() - 300_000));
    await sar("sarma ileri 30 sn", simdi() + 30_000);
    const kalan = simdi();
    kapat();
    await izle(2000);
    yaz(no, "yeniden açıldı", await ac(no, adres, { olay: gOlay(no) }));
    await sar("kaldığı yer", kalan);
    await sor(no, "Film kaldığı yerden sürüyor mu, görüntü ve ses var mı?");
  }],
};

// ---- Gerçek hesap (G) ----
// Hesap yalnızca bellekte durur. Kayda ad, adres ve şifre yazılmaz; yaz() da gizlileri siler.
let hesap = null;
const arsiv = {};
const canliAdres = (k) => `${hesap.base}/live/${encodeURIComponent(hesap.kullanici)}/${encodeURIComponent(hesap.sifre)}/${encodeURIComponent(k.stream_id)}.ts`;
/** Altyazı metni ve tampon olayları yazılmaz; hatanın yalnızca kodu yazılır. */
const gOlay = (no) => (m) => {
  if (/^(yayın bitti|hata)/.test(m)) yaz(no, m);
  if (m.startsWith("ayrıntı")) yaz(no, "hata kodu", (/"error_code":"?(\w+)/.exec(m) || [])[1] || "?");
};
/** İzlerin yalnızca türü ve biçimi: başlık gibi serbest metin alınmaz. */
const izBicimi = () => av().getTotalTrackInfo().map((i) => {
  const e = dene(() => JSON.parse(i.extra_info)) || {};
  return `${i.type}:${/^[\w/.-]{1,24}$/.test(e.fourCC || "") ? e.fourCC : "?"}${Number(e.Width) ? ` ${Number(e.Width)}x${Number(e.Height)}` : ""}`;
}).join(" | ");
async function panel(no, action) {
  const istek = durdurIstegi, bas = performance.now();
  const q = new URLSearchParams({ username: hesap.kullanici, password: hesap.sifre, ...(action ? { action } : {}) });
  const y = await fetch(`${hesap.base}/player_api.php?${q}`, { signal: AbortSignal.timeout(90_000) });
  if (!y.ok) { const h = new Error(); h.name = `HTTP_${y.status}`; throw h; }
  const metin = await y.text();
  if (istek !== durdurIstegi) throw new Durduruldu();
  let veri;
  try { veri = JSON.parse(metin); } catch { const h = new Error(); h.name = "JSON_DEGIL"; throw h; }
  return { veri, ms: Math.round(performance.now() - bas), mb: (metin.length / 1e6).toFixed(1) };
}
async function ogeSec(baslik, kategoriler, ogeler, adi = (o) => o.name) {
  const dolu = new Set(arsiv[ogeler].map((o) => String(o.category_id)));
  const k = (arsiv[kategoriler] || []).filter((x) => dolu.has(String(x.category_id)));
  const secilen = k.length ? k[await listedenSec(`${baslik}: önce kategori`, k.map((x) => x.category_name))] : null;
  const liste = secilen ? arsiv[ogeler].filter((o) => String(o.category_id) === String(secilen.category_id)) : arsiv[ogeler];
  return liste[await listedenSec(baslik, liste.map(adi))];
}
/** Ekranda liste; adlar yalnızca ekrana çizilir. Sol/sağ ve CH bir sayfa atlar. */
function listedenSec(baslik, adlar) {
  const boy = 14;
  let i = 0;
  const kutu = $("secim");
  const ciz = () => {
    const ust = Math.floor(i / boy) * boy;
    kutu.replaceChildren(Object.assign(document.createElement("h2"), { textContent: `${baslik} (${i + 1}/${adlar.length})` }),
      ...adlar.slice(ust, ust + boy).map((ad, n) => Object.assign(document.createElement("div"), { textContent: String(ad ?? "?"), className: ust + n === i ? "secili" : "" })));
  };
  kutu.hidden = false;
  ciz();
  return new Promise((coz, reddet) => {
    const bitir = (is, d) => { tusDinle = null; kutu.hidden = true; kutu.textContent = ""; is(d); };
    tusDinle = (_, ad) => {
      if (ad === "Back") return bitir(reddet, new Durduruldu());
      if (ad === "Enter") return bitir(coz, i);
      i += { ArrowDown: 1, ArrowUp: -1, ArrowRight: boy, ArrowLeft: -boy, ChannelDown: boy, ChannelUp: -boy }[ad] || 0;
      i = Math.min(adlar.length - 1, Math.max(0, i));
      ciz();
    };
  });
}
/** Ok kutuyu açar (TV klavyesi), Bitti sonraki satıra geçer. */
function hesapFormu() {
  const kutular = [...document.querySelectorAll("#form input")];
  const satirlar_ = [...document.querySelectorAll("#form .satir_")];
  let i = 0;
  const ciz = () => satirlar_.forEach((s, n) => s.classList.toggle("secili", n === i));
  $("form").hidden = false;
  ciz();
  return new Promise((coz, reddet) => {
    const bitir = (is, d) => {
      tusDinle = kutuTusu = null;
      $("form").hidden = true;
      for (const k of kutular) k.value = "";
      kutular[2].type = "password";
      is(d);
    };
    kutuTusu = (e) => {
      if (e.keyCode !== 65376 && e.keyCode !== 65385 && e.keyCode !== 10009) return;
      e.preventDefault();
      e.target.blur();
      if (e.keyCode === 65376) { i++; ciz(); }
    };
    tusDinle = (_, ad) => {
      if (ad === "Back") return bitir(reddet, new Durduruldu());
      if (ad === "ArrowDown") i = Math.min(satirlar_.length - 1, i + 1);
      if (ad === "ArrowUp") i = Math.max(0, i - 1);
      ciz();
      if (ad !== "Enter") return;
      if (i < 3) return kutular[i].focus();
      if (i === 3) { kutular[2].type = kutular[2].type === "password" ? "text" : "password"; return; }
      const [adres, kullanici, sifre] = kutular.map((k) => k.value.trim());
      bitir(coz, { adres, kullanici, sifre });
    };
  });
}

const altyaziAyari = () => dene(() => {
  const t = webapis.tvinfo;
  return { caption: t.getMenuValue(t.TvInfoMenuKey.CAPTION_ONOFF_KEY), subtitle: dene(() => t.getMenuValue(t.TvInfoMenuKey.SUBTITLE_ONOFF_KEY)) };
});
async function veriOku(no) {
  yaz(no, "localStorage:", localStorage.getItem("d2") || "BOŞ", "| IndexedDB:", (await depo("readonly", (s) => s.get("d2")).catch(hataAdi)) || "BOŞ");
}
async function anahtarOku(no) {
  const kayitli = await depo("readonly", (s) => s.get("d11")).catch(hataAdi);
  if (!kayitli || !kayitli.key) return yaz(no, "kayıtlı anahtar yok");
  try {
    const metin = new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: kayitli.iv }, kayitli.key, kayitli.veri));
    const disari = await crypto.subtle.exportKey("raw", kayitli.key).then(() => "DIŞARI VERİLDİ", () => "dışarı verilemiyor");
    yaz(no, "önceki açılıştaki anahtarla çözüldü:", metin === "uydurma gizli metin", `(${kayitli.surum}),`, disari);
  } catch (h) { yaz(no, "ÇÖZÜLEMEDİ", hataAdi(h)); }
}

/** Yalnızca görünen satırları çizerek uzun listeyi 40 saniye kaydırır, kare sürelerini ölçer. */
async function kaydir(no, ad, adet, sutun, yukseklik, ciz) {
  const kutu = $("izgara");
  kutu.textContent = "";
  kutu.hidden = false;
  const serit = document.createElement("div");
  kutu.append(serit);
  const satirSayisi = Math.ceil(adet / sutun);
  const gorunen = Math.ceil(1080 / yukseklik) + 2;
  const ogeler = new Map();
  const cizim = (ust) => {
    const ilk = Math.max(0, Math.floor(ust / yukseklik) - 1);
    const son = Math.min(satirSayisi, ilk + gorunen);
    for (const [s, dugum] of ogeler) if (s < ilk || s >= son) { dugum.remove(); ogeler.delete(s); }
    for (let s = ilk; s < son; s++) {
      if (ogeler.has(s)) continue;
      const satir = document.createElement("div");
      satir.style.cssText = `position:absolute;top:${s * yukseklik}px;left:60px`;
      for (let i = s * sutun; i < Math.min(adet, (s + 1) * sutun); i++) {
        satir.insertAdjacentHTML("beforeend", ciz(i));
        satir.lastElementChild.style.left = `${(i % sutun) * 225}px`;
      }
      serit.append(satir);
      ogeler.set(s, satir);
    }
    serit.style.transform = `translateY(${-ust}px)`;
  };
  const istek = durdurIstegi;
  const sureler = [];
  const sureMs = 40_000;
  // Kumandaya basılı tutulmuş gibi saniyede 12 satır; ikinci yarıda listenin sonundan geriye.
  const hiz = 12 * yukseklik;
  const boy = Math.max(0, satirSayisi * yukseklik - 1080);
  const bas = performance.now();
  await new Promise((coz, reddet) => {
    let once = bas;
    const kare = (simdi) => {
      if (istek !== durdurIstegi) return reddet(new Durduruldu());
      sureler.push(simdi - once);
      once = simdi;
      const g = simdi - bas;
      if (g > sureMs) return coz();
      cizim(g < sureMs / 2 ? Math.min(boy, (Math.max(0, g) / 1000) * hiz) : Math.max(0, boy - ((g - sureMs / 2) / 1000) * hiz));
      requestAnimationFrame(kare);
    };
    requestAnimationFrame(kare);
  });
  sureler.sort((a, b) => a - b);
  const yuzde = (p) => Math.round(sureler[Math.floor(sureler.length * p)]);
  yaz(no, ad, `${adet} öğe, ${Math.round(sureler.length / (sureMs / 1000))} kare/sn, orta ${yuzde(0.5)} ms, %95 ${yuzde(0.95)} ms, en uzun ${Math.round(sureler.at(-1))} ms, 50 ms'yi aşan ${sureler.filter((s) => s > 50).length}`);
}

// ---- Menü ----
const adlar = Object.keys(denemeler).sort((a, b) => b.startsWith("G") - a.startsWith("G"));
let secili = 0;
let calisan = null;
const biten = new Set();
function menu() {
  $("liste").replaceChildren(...adlar.map((ad, i) => {
    const li = document.createElement("li");
    li.textContent = `${ad} — ${denemeler[ad][0]}`;
    li.className = [i === secili && "secili", ad === calisan && "calisiyor", biten.has(ad) && "bitti"].filter(Boolean).join(" ");
    return li;
  }));
}
/** Bilgisayardan da çağrılabilir: calistir("D7"). */
async function calistir(ad) {
  if (calisan || !denemeler[ad]) return `çalışan: ${calisan}`;
  calisan = ad;
  menu();
  yaz(ad, "—— başladı ——");
  try { await denemeler[ad][1](ad); biten.add(ad); yaz(ad, "—— bitti ——"); } catch (h) { yaz(ad, "—— kesildi ——", hataAdi(h), String((h && h.message) || "")); }
  kapat();
  calisan = null;
  menu();
  await gonder();
  return "bitti";
}
window.calistir = calistir;
window.tuslar = tusAdlari;

document.addEventListener("keydown", (e) => {
  if (kutuTusu && e.target instanceof HTMLInputElement) return kutuTusu(e);
  const ad = { 37: "ArrowLeft", 38: "ArrowUp", 39: "ArrowRight", 40: "ArrowDown", 13: "Enter", 10009: "Back" }[e.keyCode] || tusAdlari[e.keyCode] || e.key;
  e.preventDefault();
  if (soruCevap) return soruCevap(ad);
  if (tusDinle) return tusDinle(e, ad);
  if (ad === "Back") {
    if (calisan) { durdurIstegi++; return; }
    return dene(() => tizen.application.getCurrentApplication().exit());
  }
  if (calisan) return;
  if (ad === "ArrowDown") secili = (secili + 1) % adlar.length;
  if (ad === "ArrowUp") secili = (secili + adlar.length - 1) % adlar.length;
  if (ad === "Enter") return void calistir(adlar[secili]);
  menu();
});
document.addEventListener("visibilitychange", () => { if (document.hidden && calisan !== "D12") { yaz("GENEL", "arka plana geçti"); durdurIstegi++; kapat(); gonder(); } });

(async () => {
  $("surum").textContent = surum();
  menu();
  if (!sunucu) yaz("GENEL", "yerel.js yok: sunucu adresi bilinmiyor");
  yaz("GENEL", "açıldı, sürüm", surum());
  await veriOku("D2");
  await anahtarOku("D11");
})();
