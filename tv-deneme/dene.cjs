// Deneme uygulamasını TV'ye kurmadan, Chromium 120'de ve taklit Samsung API'siyle baştan sona yürütür:
//   node tv-deneme/dene.cjs [ekran görüntüsü klasörü]
// AVPlay'in gerçek davranışını kanıtlamaz; yalnızca uygulamanın kendi hatalarını yakalar.
const assert = require("node:assert/strict");
const { spawn, execFileSync } = require("node:child_process");
const { join } = require("node:path");
const { chromium } = require("playwright");

const SUNUCU = "http://localhost:8821";
const HIZ = 15;

function taklit({ SUNUCU, HIZ }) {
  window.YEREL = { sunucu: SUNUCU, kayit: "anahtar", g2Dakika: 1 };
  Object.defineProperty(window, "YEREL", { writable: false });
  // Zaman hızlandırılır; bekleyen denemeler kısa sürede biter.
  const now = performance.now.bind(performance), st = window.setTimeout, si = window.setInterval, raf = window.requestAnimationFrame;
  performance.now = () => now() * HIZ;
  window.setTimeout = (f, ms, ...a) => st(f, ms / HIZ, ...a);
  window.setInterval = (f, ms, ...a) => si(f, Math.max(4, ms / HIZ), ...a);
  window.requestAnimationFrame = (f) => raf(() => f(performance.now()));

  let durum = "NONE", dinleyici = {}, adres = "", saat = 0, konum = 0, bas = 0;
  const gerek = (...d) => { if (!d.includes(durum)) throw Object.assign(new Error(durum), { name: "InvalidStateError" }); };
  const iz = (index, type, extra_info) => ({ index, type, extra_info });
  const dur = () => clearInterval(saat);
  const yuru = () => {
    durum = "PLAYING"; bas = performance.now();
    const q = new URL(adres).searchParams, sonra = Number(q.get("sonra")) * 1000 || Infinity;
    dinleyici.onbufferingcomplete();
    saat = setInterval(() => {
      if (performance.now() - bas > sonra) {
        if (q.get("nasil") === "bitir") { dur(); dinleyici.onstreamcompleted(); }
        if (q.get("nasil") === "kopar") { dur(); dinleyici.onerrormsg("X", JSON.stringify({ error_code: "PLAYER_ERROR_CONNECTION_FAILED", url: adres })); dinleyici.onerror("PLAYER_ERROR_CONNECTION_FAILED"); }
        return;
      }
      dinleyici.oncurrentplaytime((konum += 500));
    }, 500);
  };
  const avplay = {
    getState: () => durum,
    getVersion: () => "taklit",
    open: (a) => { gerek("NONE"); adres = a; durum = "IDLE"; konum = 0; },
    setBufferingParam: (_, __, n) => { gerek("IDLE"); if (n < 4) throw new Error("en az 4"); },
    setListener: (d) => (dinleyici = d),
    setDisplayRect: () => gerek("IDLE", "READY", "PLAYING", "PAUSED"),
    prepareAsync: (tamam) => {
      gerek("IDLE"); dinleyici.onbufferingstart();
      setTimeout(() => { if (adres.includes("dts")) return dinleyici.onerror("PLAYER_ERROR_NOT_SUPPORTED_FORMAT"); durum = "READY"; tamam(); }, 300);
    },
    play: () => { gerek("READY", "PAUSED"); yuru(); },
    stop: () => { dur(); durum = "IDLE"; },
    close: () => { dur(); durum = "NONE"; },
    getCurrentTime: () => konum,
    getDuration: () => 5_400_000,
    seekTo: (t, tamam) => { gerek("PLAYING"); konum = t; tamam(); },
    getTotalTrackInfo: () => [iz(0, "VIDEO", "{}"), iz(1, "AUDIO", "tur"), iz(2, "AUDIO", "eng"), iz(3, "TEXT", "tur"), iz(4, "TEXT", "eng")],
    getCurrentStreamInfo: () => [iz(0, "VIDEO", "{}")],
    setSelectTrack: (tur) => { gerek("PLAYING"); if (tur === "TEXT") setTimeout(() => dinleyici.onsubtitlechange("4000", "Türkçe altyazı ğüşıöç 1", "0", []), 1000); },
    suspend: () => { gerek("PLAYING"); dur(); durum = "PAUSED"; },
    restoreAsync: (_, __, ___, tamam) => { yuru(); tamam(); },
  };
  const tuslar = { ChannelUp: 427, ChannelDown: 428, ColorF0Red: 403, ColorF1Green: 404, VolumeUp: 447, Exit: 10182, MediaPlayPause: 10252 };
  window.kayitliTuslar = [];
  window.webapis = { avplay, productinfo: { getModel: () => "M", getFirmware: () => "F", isUdPanelSupported: () => true }, tvinfo: { TvInfoMenuKey: { CAPTION_ONOFF_KEY: 0, SUBTITLE_ONOFF_KEY: 16 }, getMenuValue: () => 1 } };
  window.tizen = {
    application: { getAppInfo: () => ({ version: "1.0.0" }), getCurrentApplication: () => ({ exit: () => (window.cikildi = true) }) },
    systeminfo: { getCapability: () => "9.0", getTotalMemory: () => 2e9, getAvailableMemory: () => 1e9 },
    tvinputdevice: { getSupportedKeys: () => Object.entries(tuslar).map(([name, code]) => ({ name, code })), registerKey: (n) => window.kayitliTuslar.push(n) },
  };
}

(async () => {
  const sunucu = spawn(process.execPath, [join(__dirname, "../mock/serve.ts"), "8821", "anahtar"], { stdio: ["ignore", "pipe", "inherit"] });
  await new Promise((r) => sunucu.stdout.once("data", r));
  const yol = execFileSync("sh", ["-c", "command -v tizen9-chromium"], { encoding: "utf8" }).trim();
  // Paketlenmiş uygulama gibi CORS'a takılmasın.
  const baglam = await chromium.launchPersistentContext("", { executablePath: yol, viewport: { width: 1920, height: 1080 }, args: ["--no-sandbox", "--disable-web-security", "--allow-file-access-from-files"] });
  try {
    const sayfa = baglam.pages()[0] ?? (await baglam.newPage());
    await sayfa.addInitScript(taklit, { SUNUCU, HIZ });
    const adres = `file://${join(__dirname, "app/index.html")}`;
    const kayit = () => sayfa.evaluate(() => window.kayitlar());
    const var_ = async (...parcalar) => { const k = await kayit(); for (const p of parcalar) assert.ok(p instanceof RegExp ? p.test(k) : k.includes(p), `kayıtta yok: ${p}\n${k.slice(-2500)}`); };
    const bekle = async (metin, ms = 20_000) => sayfa.waitForFunction((m) => window.kayitlar().includes(m), metin, { timeout: ms, polling: 50 }).catch(() => var_(metin));
    const bas = (kod) => sayfa.evaluate((keyCode) => document.dispatchEvent(Object.assign(new Event("keydown", { cancelable: true }), { keyCode })), kod);
    const calistir = (ad) => sayfa.evaluate((a) => window.calistir(a), ad);
    /** Sorulara bekletmeden cevap verir. */
    const cevapla = async (is, kod) => {
      let bitti = false;
      const sonuc = is.finally(() => (bitti = true));
      while (!bitti) { if (await sayfa.locator("#soru").isVisible()) await bas(kod); await sayfa.waitForTimeout(30); }
      return sonuc;
    };
    const resim = async (ad) => process.argv[2] && sayfa.screenshot({ path: join(process.argv[2], `${ad}.png`) });

    await sayfa.goto(adres);
    await bekle("kayıtlı anahtar yok");
    await var_("localStorage: BOŞ | IndexedDB: BOŞ");
    await bas(40); await bas(38);
    await resim("menu");

    for (const ad of ["Bilgi", "D2", "D4", "D11"]) await calistir(ad);
    await var_("motor 120.", "URL.parse undefined", "yazıldı: sürüm 1.0.0", "kimlik okundu 200", "hesap okundu 200", "anahtar yazıldı");

    await calistir("D3");
    await var_("bitir OLAYLA anlaşıldı", "kopar OLAYLA anlaşıldı", "sus yalnızca konum donmasıyla anlaşıldı", "sus yeniden açıldı", '"error_code":"PLAYER_ERROR_CONNECTION_FAILED"');
    await calistir("D7");
    await var_(/HLS TRT 1 buffer 10 #3 \{.*"ilkKonum"/);

    await cevapla(calistir("D9"), 38);
    await var_("ses-dts.mkv AÇILMADI PLAYER_ERROR_NOT_SUPPORTED_FORMAT", "hevc-4k50.mkv: görüntü ve ses var mı? → ikisi de var");
    await cevapla(calistir("D8"), 39);
    await var_("altyazı 0 4000 Türkçe altyazı", "seçildi AUDIO 1", "sarma 60000 tamam");

    const buyuk = calistir("D10");
    await sayfa.waitForSelector("#izgara img");
    await sayfa.waitForTimeout(600);
    await resim("afisler");
    await buyuk;
    await var_("get_live_streams 20000", "kanal listesi 20000 öğe", "afişler 6000 öğe");

    const tuslar = calistir("D5-D6");
    await bekle("SIRAYLA");
    assert.deepEqual(await sayfa.evaluate(() => window.kayitliTuslar), ["ChannelUp", "ChannelDown", "ColorF0Red", "ColorF1Green", "MediaPlayPause"]);
    await bas(427); await bas(403); await bas(10009); await bas(403); await bas(10009);
    await resim("tuslar");
    await bas(10009);
    await cevapla(tuslar, 38);
    await var_("tuş ChannelUp 427", "tuş ColorF0Red 403", "açık kaldı");

    const gizle = (gizli) => sayfa.evaluate((g) => { Object.defineProperty(document, "hidden", { value: g, configurable: true }); document.dispatchEvent(new Event("visibilitychange")); }, gizli);
    const donus = calistir("D12");
    for (const yol2 of ["suspend", "kapat-aç"]) {
      await bekle(`D12 ${yol2} Ana Ekran`);
      await gizle(true); await sayfa.waitForTimeout(100); await gizle(false);
      await sayfa.locator("#soru").waitFor();
      await bas(38);
    }
    await donus;
    await var_("suspend restore tamam", "kapat-aç yeniden açıldı");

    // Gerçek hesap denemeleri uydurma hesapla. Kayda ad, adres, kullanıcı adı ve şifre düşmez.
    const gOncesi = (await kayit()).length;
    await calistir("G1");
    await var_("G1 önce G0 ile hesap girin");
    const giris = calistir("G0");
    for (const [i, deger] of [SUNUCU.replace("http://", ""), "kullanici", "parola"].entries()) {
      await bas(13);
      const kutu = sayfa.locator("#form input").nth(i);
      assert.ok(await kutu.evaluate((k) => k === document.activeElement), `kutu ${i} odakta değil`);
      await kutu.fill(deger);
      await kutu.evaluate((k) => k.dispatchEvent(Object.assign(new Event("keydown", { bubbles: true, cancelable: true }), { keyCode: 65376 })));
    }
    await resim("giris");
    await bas(40); await bas(13);
    await giris;
    await var_("G0 hesap alındı");
    /** Listeden seçer: her liste için aşağı basma sayısı. */
    const sec = async (...asagi) => { for (const n of asagi) { await sayfa.locator("#secim:not([hidden])").waitFor(); await sayfa.waitForTimeout(60); if (n === 1) await resim("secim"); for (let i = 0; i < n; i++) await bas(40); await bas(13); await sayfa.waitForTimeout(60); } };
    const g1 = calistir("G1");
    await sec(1, 0);
    await cevapla(g1, 38);
    await var_("G1 hesap okundu", "G1 get_live_streams 8 öğe", "G1 get_vod_streams 5 öğe", "G1 canlı açıldı");
    const g2 = calistir("G2");
    await sec(0, 1);
    await cevapla(g2, 38);
    await var_("G2 kanal 8/8 açıldı", "G2 bitti; kopma 0");
    const g3 = calistir("G3");
    await sec(1, 0);
    await cevapla(g3, 38);
    await var_("G3 mkv açıldı", "G3 sarma ileri 10 dk tamam", "G3 sarma geri 5 dk tamam", "G3 kaldığı yer tamam");
    const gKayit = (await kayit()).slice(gOncesi);
    assert.doesNotMatch(gKayit, /parola|kullanici|localhost|8821|TRT|Deneme Kanal|Traktör|altyazı ğ|Ulusal|HATA/);
    assert.equal(await sayfa.evaluate(() => JSON.stringify(localStorage).includes("parola")), false);

    // 20 dakikalık deneme yarıda kesilebilir, sonra başka deneme başlayabilir.
    const uzun = calistir("D3-uzun");
    await bekle("2. dk konum");
    await bas(10009);
    await uzun;
    await var_("D3-uzun —— kesildi —— Durduruldu");
    await bas(10009);
    assert.equal(await sayfa.evaluate(() => window.cikildi), true);

    const once = await kayit();
    assert.doesNotMatch(once, / HATA /);
    assert.doesNotMatch(once, /parola|localhost/);
    await sayfa.waitForTimeout(500);
    const giden = await (await fetch(`${SUNUCU}/_kayit/anahtar`)).text();
    assert.ok(giden.includes("D10 afişler") && giden.includes("Durduruldu"), "kayıt sunucuya ulaşmadı");

    await sayfa.reload();
    await bekle("önceki açılıştaki anahtarla çözüldü: true (1.0.0), dışarı verilemiyor");
    await var_(/localStorage: sürüm 1\.0\.0 .*IndexedDB: sürüm 1\.0\.0/);
    console.log("tamam: bütün denemeler Chromium 120'de yürüdü");
  } finally {
    await baglam.close();
    sunucu.kill();
  }
})().catch((hata) => { console.error(hata.message); process.exit(1); });
