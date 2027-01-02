// ViTV'yi Chromium 120'de, yerel sunucu ve uydurma sağlayıcıyla, yalnızca kumanda tuşlarıyla kullanır.
//   node tv/test/tarayici/uygulama.cjs     E2E_SHOTS=<klasör> ekran görüntülerini yazar
//   E2E_PARCA=1/2 denemelerin yarısını koşar; parçalar ayrı bağlantı noktaları kullanır, yan yana koşabilir
const assert = require("node:assert/strict");
const { mkdirSync, mkdtempSync, readFileSync } = require("node:fs");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
const jsQR = require("jsqr").default ?? require("jsqr");
const { chromium } = require("playwright");
const { finish, serve } = require("../../../test/e2e/sunucu.cjs");

const [PART, PARTS] = (process.env.E2E_PARCA ?? "1/1").split("/").map(Number);
const PORT = 8811 + (PART - 1) * 20;
const SITE = `http://localhost:${PORT}`;
const PANEL = `http://localhost:${PORT + 1}`;
const KEYS = { red: 403, green: 404, up: 38, down: 40, left: 37, right: 39, ok: 13, back: 10009, done: 65376, cancel: 65385, next: 427, previous: 428, list: 458, yellow: 405, blue: 406 };
/** Uygulama kaydetmezse TV'nin göndermediği tuşlar. */
const NAMED = ["next", "previous", "list", "red", "green", "yellow", "blue"];
const SECRET = /\bparola\b|kullanici|localhost|88[1-9]\d/;

/** Ana Ekran tuşu uygulamaya gizlenme olayı olarak gelir. */
const hide = (tv, hidden) => tv((value) => {
  Object.defineProperty(document, "hidden", { value, configurable: true });
  document.dispatchEvent(new Event("visibilitychange"));
}, hidden);

/** Kullanıcının telefonu: `/iptv` sayfasının istekleri. */
async function phone() {
  const login = await fetch(`${SITE}/api/giris`, { method: "POST", headers: { "content-type": "application/json", origin: SITE }, body: JSON.stringify({ parola: "deneme-parola" }) });
  const cookie = login.headers.get("set-cookie").split(";")[0];
  const ask = async (path, body) => (await fetch(`${SITE}/api/tv/${path}`, body
    ? { method: "POST", headers: { "content-type": "application/json", origin: SITE, cookie }, body: JSON.stringify(body) }
    : { headers: { cookie } })).json();
  return {
    send: (kod, username) => ask("gonder", { kod, kaynak: username === "apisiz"
      ? { kind: "m3u", url: `${PANEL}/get.php?username=apisiz&password=parola` }
      : { kind: "xtream", server: PANEL, username, password: "parola" } }),
    backupOnly: (kod) => ask("gonder", { kod, yalnizYedek: true }),
    tvs: async () => (await ask("durum")).tvler,
    erase: () => ask("yedek-sil", {}),
    remove: (id) => ask("kaldir", { id }),
  };
}

async function run() {
  const { build } = await import("../../derle.mjs");
  const { refId } = await import("../../../src/core/text.ts");
  const { accountTag } = await import("../../src/viewer.ts");
  const out = mkdtempSync(join(tmpdir(), "vitv-"));
  build({ server: SITE, out });
  const measured = mkdtempSync(join(tmpdir(), "vitv-olcum-"));
  build({ server: SITE, out: measured, trial: true });
  await serve({ site: SITE, panel: PANEL });
  const mobile = await phone();

  const launch = { executablePath: process.env.TIZEN9 ?? "/usr/local/bin/tizen9-chromium", viewport: { width: 1920, height: 1080 }, args: ["--no-sandbox", "--disable-web-security", "--allow-file-access-from-files"] };
  /** Boş bir TV: kaydı olmayan yeni uygulama. Yedek olağan denemelerde kapalıdır: hepsi aynı sunucuyu kullanır, kayıtları karışırdı. */
  async function newTv(folder = out, { backup = false } = {}) {
    const context = await chromium.launchPersistentContext("", launch);
    if (!backup) await context.route(`${SITE}/tv/yedek/**`, (route) => route.fulfill({ status: 401, json: { hata: "tanimsiz" } }));
    const page = context.pages()[0];
    page.setDefaultTimeout(8_000);
    const problems = [];
    page.on("pageerror", (error) => problems.push(`sayfa hatası: ${error.message}`));
    page.on("console", (message) => {
      assert.doesNotMatch(message.text().replaceAll(/file:\S+/g, ""), /parola|kullanici/, "konsolda bilgi");
      if (message.type() === "error" && !/Failed to load resource|net::ERR/.test(message.text())) problems.push(message.text());
    });
    await context.addInitScript({ path: join(__dirname, "sahte-tv.js") });
    // Uygulama sonucu 3 saniyede bir sorar; beklemek yerine saat ilerletilir.
    await page.clock.install();
    const later = (ms) => page.clock.fastForward(ms);
    const open = () => page.goto(`file://${join(folder, "index.html")}`);
    const key = (name, repeat = false) => page.evaluate(([keyCode, held, named]) => (!named || window.tv.keys[keyCode]) && (document.activeElement ?? document.body).dispatchEvent(new KeyboardEvent("keydown", { keyCode, repeat: held, bubbles: true, cancelable: true })), [KEYS[name] ?? 48 + Number(name), repeat, NAMED.includes(name) || !(name in KEYS)]);
    const text = () => page.evaluate(() => document.getElementById("app").innerText);
    /** Ekranda metin görünene kadar bekler; her ekranda tam bir odak olduğunu da denetler. */
    const sees = async (wanted, { secret = false } = {}) => {
      await page.waitForFunction((value) => document.getElementById("app").innerText.includes(value), wanted).catch(async () => assert.fail(`ekranda yok: ${wanted}\n${await text()}`));
      if (!secret) assert.doesNotMatch(await text(), SECRET);
    };
    const focus = () => page.evaluate(() => [...document.querySelectorAll(".odak")].filter((el) => el.checkVisibility() && !el.closest("[inert]")).map((el) => (el.getAttribute("aria-label") ?? el.innerText).replace(/\s+/g, " ").trim()));
    const focused = async (wanted) => {
      for (let i = 0; i < 40; i++) {
        const now = await focus();
        if (now.length === 1 && now[0].includes(wanted)) return;
        await page.waitForTimeout(25);
      }
      assert.fail(`odak ${JSON.stringify(wanted)} olmalıydı: ${JSON.stringify(await focus())}`);
    };
    const tv = (work, value) => page.evaluate(work, value);
    const playing = (suffix) => page.waitForFunction((end) => window.tv.state === "PLAYING" && window.tv.opened.at(-1).endsWith(end) && !document.body.innerText.includes("Açılıyor"), suffix);
    /** Oynayan yayını koparır, kendiliğinden yeniden açılmasını bekler. */
    const cutAndBack = async () => {
      const count = await tv(() => { const before = window.tv.opened.length; window.tv.cut(); return before; });
      // Bekçinin aralığı ve sunucuyu yoklaması; saat yalnızca gerektikçe ilerletilir.
      for (let i = 0; i < 20 && (await tv(() => window.tv.opened.length)) <= count; i++) {
        await page.waitForTimeout(50);
        if (i > 2) await later(2_000);
      }
      await page.waitForFunction(() => window.tv.state === "PLAYING" && document.body.classList.contains("oynuyor"));
    };
    const shot = async (name, settle = 400) => {
      if (!process.env.E2E_SHOTS) return;
      mkdirSync(process.env.E2E_SHOTS, { recursive: true });
      await page.waitForTimeout(settle);
      await page.screenshot({ path: join(process.env.E2E_SHOTS, `tv-${name}.png`) });
    };
    const code = async () => {
      await page.waitForFunction(() => /\b[A-Z2-9]{4} [A-Z2-9]{4}\b/.test(document.getElementById("app").innerText));
      return /\b([A-Z2-9]{4}) ([A-Z2-9]{4})\b/.exec(await text()).slice(1).join("");
    };
    /** Denemenin bilerek çıkardığı konsol hatası. */
    const expected = (pattern) => {
      const place = problems.findIndex((text) => pattern.test(text));
      assert.ok(place >= 0, `beklenen hata çıkmadı: ${pattern} ${JSON.stringify(problems)}`);
      problems.splice(place, 1);
    };
    const close = async () => {
      assert.deepEqual(problems, []);
      await context.close();
    };
    /** Kod telefonda onaylanır, TV bir sonraki soruşunda öğrenir. */
    const approve = async (username) => {
      assert.ok((await mobile.send(await code(), username)).id);
      await later(3_000);
    };
    return { page, open, later, approve, key, text, sees, focus, focused, tv, playing, cutAndBack, shot, code, expected, close };
  }

  /** Hesabı telefondan alan, ana sayfası açılan TV. */
  async function atHome(username, prepare = async () => {}) {
    const one = await newTv();
    await prepare(one.page);
    await one.open();
    await one.approve(username);
    await homeReady(one);
    return one;
  }
  /** Ana sayfa listeyle çizildi. */
  const homeReady = (one) => one.page.waitForSelector(".ana:not(.bos)").catch(async () => assert.fail(`ana sayfa gelmedi: ${await one.text()}`));
  /** Ana sayfadan canlı TV'ye geçer. */
  async function toLive(one) {
    await homeReady(one);
    await tab(one, "Canlı TV");
    await one.page.waitForSelector(".canli .kanal");
  }
  /** Canlı TV'de duran, listesi açık TV. */
  async function linked(username, prepare) {
    const one = await atHome(username, prepare);
    await toLive(one);
    return one;
  }

  /** Afişler sağlayıcının dışındaki bir adresten gelir; burada renkli bir kart döner. */
  const withPosters = (page) => page.route("https://images.metahub.space/**", (route) => route.fulfill({ contentType: "image/png", body: readFileSync(join(__dirname, "../../../tv-deneme/ornek/afis.jpg")) }));
  const header = (one) => one.page.evaluate(() => [...document.querySelectorAll(".ust-bilgi")].filter((el) => el.checkVisibility()).map((el) => el.innerText.replace(/\s+/g, " ").trim())[0]);
  /** Film listesi kanallardan sonra gelir; menüdeki sekmeler o zaman tamamlanır. */
  const archived = (one) => one.page.waitForFunction(() => document.getElementById("app").innerText.includes("Diziler"));
  /** Üst menüden sekmeye geçer. Menüde değilse önce yukarı çıkar. */
  async function tab(one, name) {
    for (let i = 0; i < 20 && !(await one.page.evaluate(() => [...document.querySelectorAll(".menu .odak")].some((el) => el.checkVisibility()))); i++) await one.key("up");
    for (let i = 0; i < 7; i++) await one.key("left");
    for (let i = 0; i < 7 && !(await one.focus())[0]?.startsWith(name); i++) await one.key("right");
    await one.focused(name);
    await one.key("ok");
  }

  /** Ana sayfa: boşken, geçmişle, kumandayla; canlı yayın ve film aynı anda bağlanmaz. */
  async function homePage() {
    const guided = [];
    const one = await atHome("kullanici", (page) => {
      page.on("request", (request) => { if (request.url().includes("get_short_epg")) guided.push(request.url()); });
      return withPosters(page);
    });
    const { page, key, sees, focused, tv, playing, later, text, shot } = one;
    const rows = () => page.evaluate(() => [...document.querySelectorAll(".ana .raf-adi")].map((el) => el.textContent));
    const hero = () => page.evaluate(() => document.querySelector(".vitrin").innerText.replace(/\s+/g, " ").trim());
    // Geçmiş yok: yeni eklenen film
    await archived(one);
    await focused("Ayrıntılar");
    assert.equal(await hero(), "Yılsız Film Yeni eklendi Ayrıntılar");
    assert.deepEqual(await rows(), ["Yeni filmler"]);
    assert.doesNotMatch(await text(), /Gece Filmi/); // yetişkin rafındaki daha yeni
    assert.equal(await tv(() => window.tv.opened.length), 0);
    await shot("50-ana-sayfa-yeni");
    await key("down");
    await focused("Yılsız Film");
    assert.equal(await header(one), "Yılsız Film Yeni filmler");
    await key("right");
    await focused("Köyün Traktörü");
    await key("ok");
    await focused("Oynat");
    await key("back");
    await focused("Köyün Traktörü");
    await key("up");
    await focused("Ayrıntılar");
    await key("up");
    await focused("Ana sayfa");
    await key("down");
    await focused("Ayrıntılar");

    await later(1_000);
    assert.equal(guided.length, 0); // açılmamış canlı TV'nin programı istenmez
    // Kanal izlenir, favori olur, film ve dizi yarım kalır
    await toLive(one);
    await focused("TRT 1");
    await key("yellow");
    await key("down");
    await key("ok");
    await playing("/2.m3u8");
    await later(15_000);
    await key("back");
    await tab(one, "Ana sayfa");
    await focused("İzle");
    assert.equal(await tv(() => window.tv.state), "NONE");
    assert.match(await hero(), /^Deneme Kanalı/);
    assert.deepEqual(await rows(), ["Favori kanallar", "Son kanallar", "Yeni filmler"]);
    await tab(one, "Diziler");
    await key("right");
    await key("ok");
    await focused("1 Earthfall");
    await key("ok");
    await filming(one, "/101.mp4");
    await forward(one, 1_200);
    await key("back");
    await key("back");
    await key("back");
    await key("back");
    await homeReady(one);
    await focused("Devam et");
    assert.match(await hero(), /^Pioneer One 1\. sezon 1\. bölüm · 1 sa 20 dk kaldı Devam et$/);
    assert.deepEqual(await rows(), ["İzlemeye devam et", "Favori kanallar", "Son kanallar", "Yeni filmler"]);
    await shot("51-ana-sayfa");

    // Devam et doğrudan oynatır, Geri ana sayfaya döner
    const opened = await tv(() => window.tv.opened.length);
    await key("ok");
    await filming(one, "/101.mp4");
    assert.ok(await tv(() => Math.abs(window.tv.seeks.at(-1) - 1_200_000) < 8_000));
    await key("up");
    await sees("1. sezon 1. bölüm");
    await key("back");
    await key("back");
    await focused("Devam et");
    await key("down");
    await focused("Pioneer One");
    assert.equal(await page.evaluate(() => document.querySelectorAll(".afis.odak .ilerleme").length), 1);
    await key("ok");
    await filming(one, "/101.mp4");
    // Biten bölümden sonra "devam et" sıradakini açar
    await forward(one, 6_200);
    await sees("2. bölüm · The Man From Mars");
    await later(5_000); // denetimler kapanır
    await key("back");
    await tv(() => window.tv.end());
    await focused("Pioneer One");
    await key("up");
    assert.match(await hero(), /Sıradaki bölüm/);
    await key("ok");
    await filming(one, "/102.mp4");
    await key("back");
    await focused("Devam et");
    assert.equal(await tv(() => window.tv.opened.length), opened + 3);

    // Favori kanaldan açılan yayın sürerken film açılır: aynı anda tek bağlantı
    await key("down");
    await key("down");
    await focused("TRT 1");
    await shot("52-ana-sayfa-kanallar");
    await key("ok");
    await playing("/1.m3u8");
    await page.waitForFunction(() => document.body.classList.contains("oynuyor"));
    await key("left");
    await focused("1 TRT 1");
    await tab(one, "Filmler");
    assert.equal(await tv(() => window.tv.state), "PLAYING");
    await key("ok");
    await focused("Oynat");
    await tv(() => { window.tv.log.length = 0; });
    await key("ok");
    await filming(one, ".mp4");
    assert.deepEqual(await tv(() => window.tv.log.slice(0, 3)), ["stop", "close", "open"]);
    await key("back");
    await key("back");
    await key("back");
    await homeReady(one);
    await page.waitForTimeout(300);
    assert.equal(await tv(() => window.tv.state), "NONE");

    // Yeniden açılınca dolu gelir
    await one.open();
    await focused("Devam et");
    assert.deepEqual((await rows()).slice(0, 2), ["İzlemeye devam et", "Favori kanallar"]);
    assert.doesNotMatch(await text(), SECRET);
    await one.close();
  }

  /** Film ve dizisi olmayan yeni hesap; okunamayan liste. */
  async function plainHome() {
    const one = await atHome("apisiz");
    const { key, focused, later, text, page, sees } = one;
    await focused("Kanallara göz at");
    assert.doesNotMatch(await text(), /Filmler|Diziler/);
    await one.shot("53-ana-sayfa-bos");
    await key("down");
    await focused("Kanallara göz at");
    await key("ok");
    await focused("1 TRT 1");
    await key("back");
    await focused("Kanallara göz at");
    // Sorun ana sayfada da yazar
    await page.route(`${PANEL}/get.php*`, (route) => route.abort());
    await later(12 * 3_600_000);
    await sees("Sağlayıcı yanıt vermiyor. Son liste:");
    await focused("Kanallara göz at");
    await key("up");
    await focused("Yeniden dene");
    await key("right");
    await focused("Hesabı değiştir");
    await one.close();
  }

  /** Büyük arşivde kayıtlı listeyle açılış. */
  async function quickStart() {
    const one = await atHome("buyuk-arsiv");
    await archived(one);
    await one.page.waitForTimeout(500); // kasaya yazılsın
    const times = [];
  const failures = [];
    for (let i = 0; i < 3; i++) {
      const started = Date.now();
      await one.open();
      await one.page.waitForSelector(".ana .afis", { timeout: 5_000 });
      times.push(Date.now() - started);
    }
    console.log(`kayıtlı listeyle açılış: ${times.join(", ")} ms`);
    assert.ok(Math.min(...times) < 1_000, `açılış ${times} ms`);
    await one.close();
  }

  /** Filmler ve Diziler: raflar, üst bilgi, favori. */
  async function shelves() {
    const one = await linked("kullanici", withPosters);
    const { page, key, sees, focused, text, shot } = one;
    const rows = () => page.evaluate(() => [...document.querySelectorAll(".raf-ekrani:not([hidden]) .raf")].filter((el) => el.checkVisibility()).map((el) => el.querySelector(".raf-adi").textContent));
    await focused("TRT 1");
    await page.waitForFunction(() => document.getElementById("app").innerText.includes("Filmler"));
    await key("up");
    await key("left");
    for (const name of ["Ana sayfa", "Canlı TV", "Filmler", "Diziler", "Ara", "Ayarlar", "Profil: Profil 1", "Profil: Profil 1"]) {
      await focused(name);
      await key("right");
    }
    // Ayarlar sekmelerde değil, profilin yanında ve onunla aynı biçimdedir
    const round = (name) => page.evaluate((label) => {
      const { left, top, width, height } = [...document.querySelectorAll(`.menu [aria-label^="${label}"]`)].find((el) => el.checkVisibility()).getBoundingClientRect();
      return { left, top, width, height };
    }, name);
    const [gear, person] = [await round("Ayarlar"), await round("Profil: ")];
    assert.deepEqual([gear.top, gear.width, gear.height], [person.top, person.width, person.height]);
    assert.ok(gear.left < person.left && person.left - gear.left < 100);
    assert.doesNotMatch(await page.evaluate(() => [...document.querySelectorAll(".sekmeler")].find((el) => el.checkVisibility()).innerText), /Ayarlar/);
    await tab(one, "Filmler");
    await focused("Yaşayan Ölülerin Gecesi (1968) [Altyazılı]");
    assert.equal(await header(one), "Yaşayan Ölülerin Gecesi [Altyazılı] 1968 · Klasikler");
    assert.deepEqual(await rows(), ["Klasikler", "Yerli"]);
    assert.doesNotMatch(await text(), /Yetişkin|Gece Filmi/);
    await page.waitForFunction(() => document.querySelectorAll(".raf-ekrani:not([hidden]) .afis canvas").length >= 2);
    const box = await page.evaluate(() => { const [a, b] = [...document.querySelectorAll(".raf-ekrani:not([hidden]) .raf .afis")].map((el) => el.getBoundingClientRect()); return [a.width, a.height, b.left - a.right]; });
    assert.deepEqual(box, [220, 330, 24]);
    // Afiş kutuyu doldurur, kırpılmaz ve gösterileceği boyda çözülür
    assert.deepEqual(await page.evaluate(() => { const canvas = document.querySelector(".raf-ekrani:not([hidden]) .afis canvas"); const [a, b] = [canvas, canvas.closest(".afis")].map((el) => el.getBoundingClientRect()); return [canvas.width, canvas.height, a.left - b.left, a.top - b.top, a.width, a.height]; }), [220, 330, 0, 0, 220, 330]);
    await shot("30-filmler");

    // Her raf yerini hatırlar; ilk rafta Yukarı menüye çıkar
    await key("right");
    await focused("Yaşayan Ölülerin Gecesi (1968) [TR Dublaj]");
    await key("right"); // uçta durur
    await key("down");
    await focused("Yılsız Film");
    await key("right");
    await focused("Köyün Traktörü");
    assert.equal(await page.evaluate(() => document.querySelector(".raf-ekrani:not([hidden]) .afis.odak").innerText.trim()), "Köyün Traktörü"); // afişi yok
    await shot("31-afissiz");
    await key("down");
    await focused("Köyün Traktörü");
    await key("up");
    await focused("[TR Dublaj]");
    await key("down");
    await focused("Köyün Traktörü");
    await key("up");
    await key("up");
    await focused("Filmler");
    await key("down");
    await focused("[TR Dublaj]");

    // Sarı tuş: favoriler ilk raf olur, odak yerinde kalır
    await key("yellow");
    await focused("[TR Dublaj]");
    assert.deepEqual(await rows(), ["Favoriler", "Klasikler", "Yerli"]);
    await key("up");
    await focused("[TR Dublaj]");
    assert.match(await header(one), /Favoriler$/);
    await shot("32-film-favori");
    await key("yellow"); // tek favori çıkarılınca raf kalkar
    assert.deepEqual(await rows(), ["Klasikler", "Yerli"]);
    await focused("Yaşayan");
    await key("yellow");

    await key("back");
    await homeReady(one);
    await tab(one, "Diziler");
    await focused("Köy Günlükleri");
    await key("right");
    await focused("Pioneer One");
    assert.equal(await header(one), "Pioneer One 2010 · Yerli");

    // Film favorisi kapanıp açılınca durur, kanal favorilerine karışmaz
    await one.open();
    await toLive(one);
    await focused("TRT 1");
    await tab(one, "Filmler");
    await focused("Yaşayan");
    assert.match(await header(one), /Favoriler$/);
    assert.doesNotMatch(await text(), SECRET);
    await one.close();
  }

  /** Film ve dizi ayrıntısı. */
  async function details() {
    const one = await linked("kullanici", withPosters);
    const { page, key, sees, focused, text, shot } = one;
    /** Kumanda düğmelerinin yazıları. */
    const buttons = () => page.evaluate(() => [...document.querySelectorAll(".ayrinti .dugme")].filter((el) => el.checkVisibility()).map((el) => el.innerText.trim()));
    await archived(one);
    await tab(one, "Filmler");
    await key("down");
    await key("right");
    await focused("Köyün Traktörü");
    await key("ok");
    await focused("Oynat");
    await sees("Bir köy, bir traktör.");
    await sees("2016 · Komedi, Dram");
    await sees("Uydurma Oyuncu, Öteki Oyuncu");
    assert.deepEqual(await buttons(), ["Oynat", "Favori", "İzlendi"]);
    await page.waitForSelector(".genis canvas");
    await shot("34-film-ayrinti");
    // Favori ve izlendi; raflarda da görünür
    await key("right");
    await focused("Favori");
    await key("ok");
    await key("right");
    await focused("İzlendi");
    await key("ok");
    await key("right");
    await focused("İzlendi");
    assert.equal(await page.evaluate(() => document.querySelectorAll(".ayrinti .dolu").length), 2);
    await key("back");
    await focused("Köyün Traktörü");
    assert.equal(await page.evaluate(() => document.querySelectorAll(".raf-ekrani:not([hidden]) .afis.odak .izlendi").length), 1);
    assert.equal(await page.evaluate(() => document.querySelectorAll("canvas").length < 20), true);
    await key("up");
    await key("up");
    assert.match(await header(one), /Favoriler$/);
    await shot("35-izlendi");

    // Dizi: sezon ve bölümler, ilk odak ilk bölüm
    await tab(one, "Diziler");
    await key("right");
    await focused("Pioneer One");
    await key("ok");
    await focused("1 Earthfall");
    await key("down");
    await focused("2 The Man From Mars");
    await key("down");
    await focused("2 The Man From Mars");
    await key("left");
    await focused("1. sezon");
    await key("up");
    await focused("Favori");
    await key("down");
    await focused("2 The Man From Mars"); // kaldığı satır
    await shot("36-dizi");
    await key("back");

    // Ayrıntı okunamaz: filmde oynatılır, dizide neden yazar ve yeniden denenir
    const broken = (route) => route.fulfill({ status: 500 });
    await page.route(/get_(vod|series)_info/, broken);
    await focused("Pioneer One");
    await key("left");
    await key("ok");
    await sees("Bölümler okunamadı");
    await focused("Yeniden dene");
    await shot("37-bolum-yok");
    await page.unroute(/get_(vod|series)_info/, broken);
    await key("ok");
    await focused("1 Sabah");
    await key("back");
    await page.route(/get_(vod|series)_info/, broken);
    await tab(one, "Filmler");
    await key("down");
    await focused("Yaşayan");
    await key("ok");
    await focused("Oynat");
    await sees("Yaşayan Ölülerin Gecesi");
    await sees("1968");
    await key("back");
    await page.unrouteAll();

    // Bölümü olmayan dizi; ad metin olarak kalır
    const evil = "<img src=x onerror=window.bozuldu=1>";
    await one.later(20 * 60_000); // bilinen ayrıntılar eskir
    await page.route(/get_series_info/, (route) => route.fulfill({ json: [] }));
    await tab(one, "Diziler");
    await key("ok");
    await focused("Favori");
    await key("back");
    await key("right");
    await key("ok");
    await sees("Bu dizinin bölümü yok");
    await focused("Favori");
    await key("back");
    // Geç gelen ayrıntı başka filmin ekranında görünmez
    let release;
    const held = new Promise((resolve) => (release = resolve));
    await page.route(/get_vod_info/, async (route) => {
      const late = route.request().url().includes("vod_id=4");
      if (late) await held;
      await route.fulfill({ json: { info: { plot: late ? "Geç gelen özet" : `${evil} özet`, genre: evil, cast: evil } } }).catch(() => {});
    });
    await tab(one, "Filmler");
    for (let i = 0; i < 3; i++) await key("down");
    await key("left");
    await focused("Yılsız Film");
    await key("ok");
    await focused("Oynat");
    await key("back");
    await key("up");
    await key("ok");
    await sees(`${evil} özet`);
    release();
    await page.waitForTimeout(200);
    assert.doesNotMatch(await text(), /Geç gelen/);
    assert.deepEqual(await page.evaluate(() => [document.querySelectorAll("img").length, window.bozuldu]), [0, undefined]);
    await one.close();
  }

  const filming = (one, suffix) => one.page.waitForFunction((end) => window.tv.state === "PLAYING" && window.tv.opened.at(-1).endsWith(end) && document.body.classList.contains("oynuyor"), suffix);
  const blank = (one) => one.page.waitForFunction(() => document.getElementById("app").innerText.trim() === "").catch(async () => assert.fail(await one.text()));
  /** Sağa basarak ileri sarar. */
  async function forward(one, seconds) {
    const count = await one.tv(() => window.tv.seeks.length);
    for (let i = 0; i < seconds / 10; i++) await one.key("right");
    await one.page.waitForFunction((before) => window.tv.seeks.length > before, count);
    await one.page.waitForFunction(() => !document.getElementById("app").innerText.includes("Yükleniyor"));
  }

  /** Film kumandayla: duraklatma, sarma, ses, altyazı, geri dönüş, kalınan yer. */
  async function watching() {
    const one = await linked("kullanici", withPosters);
    const { page, key, sees, focused, tv, playing, later, text, shot } = one;
    await archived(one);
    // Canlı yayın arkadayken film açılır: önce o tam kapanır, geri gelmez
    await key("ok");
    await playing("/1.m3u8");
    await key("back");
    await tab(one, "Filmler");
    await key("down");
    await key("right");
    await focused("Köyün Traktörü");
    await key("ok");
    await focused("Oynat");
    await tv(() => { window.tv.log.length = 0; window.tv.tracks = ["VIDEO", "AUDIO", "AUDIO", "TEXT", "TEXT"]; window.tv.languages = [, "eng", "tur", "", "tur"]; window.tv.delay = 300; });
    await key("ok");
    await sees("Açılıyor");
    await sees("Köyün Traktörü");
    await shot("39-film-aciliyor", 100);
    await filming(one, "/movie/kullanici/parola/3.mkv");
    assert.deepEqual(await tv(() => [window.tv.log.slice(0, 3), window.tv.saver.at(-1), window.tv.seeks]), [["stop", "close", "open"], 0, []]);
    await blank(one);
    await page.waitForTimeout(300);
    assert.equal(await tv(() => window.tv.opened.length), 2);

    // OK duraklatır, denetimler açık kalır; OK sürdürür, 5 saniyede kapanırlar
    await key("ok");
    await focused("İlerleme");
    assert.deepEqual(await tv(() => [window.tv.state, window.tv.saver.at(-1)]), ["PAUSED", 1]);
    await sees("Köyün Traktörü");
    await later(60_000);
    await focused("İlerleme");
    await shot("40-film-duraklamis");
    await key("ok");
    assert.deepEqual(await tv(() => [window.tv.state, window.tv.saver.at(-1)]), ["PLAYING", 0]);
    await focused("İlerleme");
    await later(5_000);
    await blank(one);

    // Art arda Sağ tek sarmadır; denetimler gidilecek yeri gösterir
    await key("right");
    for (let i = 1; i < 30; i++) await key("right");
    await focused("İlerleme");
    await sees("5:0");
    await page.waitForFunction(() => window.tv.seeks.length === 1);
    assert.ok(await tv(() => Math.abs(window.tv.seeks[0] - 300_000) < 3_000));
    await key("left");
    await page.waitForFunction(() => window.tv.seeks.length === 2);
    assert.ok(await tv(() => Math.abs(window.tv.seeks[1] - 290_000) < 4_000));
    await sees("-1:35:");
    // Basılı tutunca hızlanır, bırakınca tek sarma gider
    await page.waitForFunction(() => window.tv.seeks.length === 2 && !document.getElementById("app").innerText.includes("Yükleniyor"));
    await key("right");
    for (let i = 0; i < 20; i++) {
      await page.waitForTimeout(100);
      await key("right", true);
    }
    await page.waitForFunction(() => window.tv.seeks.length === 3);
    assert.ok(await tv(() => window.tv.seeks[2] - window.tv.seeks[1] > 150_000), `${await tv(() => window.tv.seeks)}`);

    // Zamana git: düğmeden ve sayı tuşundan; Geri vazgeçirir
    await key("down");
    for (let i = 0; i < 3; i++) await key("right");
    await focused("Zamana git");
    await key("ok");
    await sees("Şu dakikaya git");
    await focused("0");
    for (const digit of "04500") await key(digit);
    await shot("56-zamana-git");
    await later(6_000); // yazarken denetimler kapanmaz
    await sees("Şu dakikaya git");
    await key("up");
    await key("ok");
    await page.waitForFunction(() => window.tv.seeks.at(-1) === 45 * 60_000 + 1_000);
    await focused("İlerleme");
    await key("back");
    await blank(one);
    await key("1");
    await sees("Şu dakikaya git");
    await focused("4"); // saat yazıldı, sıra dakikada
    await key("back");
    await blank(one);
    assert.equal(await tv(() => window.tv.seeks.at(-1)), 45 * 60_000 + 1_000);
    for (const digit of "00450") await key(digit);
    await key("ok");
    await page.waitForFunction(() => window.tv.seeks.at(-1) === 290_000);
    await later(5_000);
    await blank(one);
    await key("up");

    // Ses ve altyazı düğmeleri; seçim hemen uygulanır
    await focused("İlerleme");
    await key("down");
    await focused("Ses İngilizce");
    await key("ok");
    await focused("İngilizce");
    await key("down");
    await focused("Türkçe");
    await shot("41-ses");
    await key("ok");
    await focused("Ses Türkçe");
    await page.waitForFunction(() => window.tv.selected.AUDIO === 2); // süren sarma bitince uygulanır
    await key("right");
    await focused("Altyazı Kapalı");
    await tv(() => window.tv.say("Görünmez"));
    assert.doesNotMatch(await text(), /Görünmez/);
    await key("up");
    await focused("İlerleme");
    await key("back");
    await blank(one);
    await key("green");
    await focused("Kapalı");
    await key("down");
    await focused("Altyazı 1");
    await key("down");
    await focused("Türkçe");
    await key("ok");
    await blank(one);
    assert.equal(await tv(() => window.tv.selected.TEXT), 4);
    await tv(() => window.tv.say("<i>Merhaba</i><br>dünya", 2_500));
    await sees("Merhaba\ndünya");
    const place = () => page.evaluate(() => document.querySelector(".film .altyazi > div").getBoundingClientRect().bottom);
    await page.waitForTimeout(250); // denetimler kapanırken yerine kayar
    const low = await place();
    await shot("42-altyazi");
    await key("up");
    await focused("İlerleme");
    await page.waitForTimeout(250);
    assert.ok((await place()) < low - 150, "altyazı denetimlerin üstüne kaymadı");
    await key("back");
    await blank(one); // süresi doldu
    await key("red");
    await focused("Türkçe");
    await key("red");
    await blank(one);

    // Altyazının görünümü: seçeneklerin başında, değişiklik hemen görünür
    await key("green");
    await focused("Türkçe");
    for (let i = 0; i < 4; i++) await key("up");
    await focused("Görünüm");
    await key("ok");
    await focused("Boyut %100");
    await sees("Altyazı böyle görünür");
    const look = () => page.evaluate(() => { const box = document.querySelector(".film .altyazi"); const text = box.querySelector("span"); const style = getComputedStyle(text); return { size: parseFloat(style.fontSize), color: style.color, ground: getComputedStyle(text.parentElement).backgroundColor, bottom: Math.round(1080 - text.parentElement.getBoundingClientRect().bottom), controls: document.querySelector(".film .denetim-ustu").checkVisibility() }; });
    assert.deepEqual(await look(), { size: 44, color: "rgb(255, 255, 255)", ground: "rgba(0, 0, 0, 0)", bottom: 69, controls: false }); // film üstünde, gerçek yerinde
    for (let i = 0; i < 3; i++) await key("right", i > 0);
    await focused("Boyut %130");
    for (let i = 0; i < 3; i++) await key("down");
    await key("right");
    await focused("Renk Kırık beyaz");
    // OK renk tablosunu açar; gezdikçe altyazı değişir, Geri eskisine döndürür
    const color = async () => (await look()).color;
    await key("ok");
    await focused("Kırık beyaz");
    for (let i = 0; i < 2; i++) await key("down");
    await key("right");
    await focused("Sarı");
    assert.equal(await color(), "rgb(255, 230, 0)");
    await shot("78-renk-tablosu");
    await key("back");
    await focused("Renk Kırık beyaz");
    assert.equal(await color(), "rgb(244, 239, 228)");
    await key("ok");
    for (let i = 0; i < 9; i++) await key("down"); // kenarda durur
    await focused("Koyu turuncu");
    await key("up");
    await key("right");
    await key("ok");
    await focused("Renk Sarı");
    for (let i = 0; i < 5; i++) await key("down");
    await focused("Zemin opaklığı %0");
    for (let i = 0; i < 6; i++) await key("right");
    await focused("Zemin opaklığı %60");
    // Konum: dört yöne, bütün ekranda; yönü ve yüzdesi yazar
    const spot = () => page.evaluate(() => { const { left, right, top, bottom } = document.querySelector(".film .altyazi > div").getBoundingClientRect(); return { x: Math.round((left + right) / 2), left, right, top, bottom }; });
    await key("down");
    await focused("Konum ↑ %5");
    await key("ok");
    await focused("Konum: Ortada, Alttan %5");
    const middle = await spot();
    const resting = (await look()).bottom;
    assert.equal(middle.x, 960);
    await key("right");
    await focused("Konum: Sağa %1, Alttan %5");
    for (let i = 0; i < 40; i++) await key("right", i > 0);
    await focused("Konum: En sağda");
    assert.ok((await spot()).right <= 1801 && (await spot()).right >= 1799, JSON.stringify(await spot()));
    for (let i = 0; i < 90; i++) await key("left", i > 0);
    await focused("Konum: En solda");
    assert.ok(Math.abs((await spot()).left - 120) < 1);
    for (let i = 0; i < 40; i++) await key("up", i > 0);
    await focused("Konum: En solda, En üstte");
    assert.ok(Math.abs((await spot()).top - 24) < 1);
    await shot("79-konum-ustte");
    await key("back"); // vazgeçilir
    await focused("Konum ↑ %5");
    assert.equal((await look()).bottom, resting);
    await key("ok");
    for (let i = 0; i < 10; i++) await key("up");
    for (let i = 0; i < 12; i++) await key("right");
    await focused("Konum: Sağa %12, Alttan %15");
    await shot("80-konum");
    await key("ok");
    await focused("Konum → %12 ↑ %15");
    const tuned = await look();
    assert.ok(Math.abs(tuned.size - 57.2) < 0.1 && tuned.color !== "rgb(255, 255, 255)" && /0\.6\)$/.test(tuned.ground) && tuned.bottom > 120, JSON.stringify(tuned));
    await shot("57-altyazi-gorunumu");
    await key("back"); // altyazı listesine döner
    await focused("Görünüm");
    await key("back");
    await blank(one);
    await key("blue");
    await focused("Otomatik");
    await key("down");
    await key("ok");
    assert.equal(await tv(() => window.tv.shape), "PLAYER_DISPLAY_MODE_LETTER_BOX");
    await blank(one);

    // Ana Ekran: dönünce aynı yerden kendiliğinden sürer, seçimler durur
    const before = await tv(() => window.tv.time);
    await hide(tv, true);
    assert.equal(await tv(() => window.tv.state), "NONE");
    await hide(tv, false);
    await page.waitForFunction(() => window.tv.state === "PLAYING" && window.tv.selected.AUDIO === 2 && window.tv.selected.TEXT === 4);
    assert.ok(await tv((ms) => Math.abs(window.tv.time - ms) < 2_500, before));
    await blank(one);
    // Duraklamış filmi sarmak sürdürür
    await key("ok");
    assert.equal(await tv(() => window.tv.state), "PAUSED");
    await key("left");
    await page.waitForFunction(() => window.tv.state === "PLAYING");
    await later(5_000);
    await blank(one);

    // Kopunca kaldığı yerden
    const cutAt = await tv(() => window.tv.time);
    await tv(() => window.tv.cut());
    await sees("Yeniden bağlanıyor");
    await filming(one, "/3.mkv");
    assert.ok(await tv((ms) => Math.abs(window.tv.time - ms) < 4_000, cutAt));

    // Geri önce denetimleri kapatır, sonra ayrıntıya döner ve filmi kapatır
    await key("up");
    await key("back");
    await blank(one);
    await key("back");
    await focused("Devam et 1 sa 35 dk kaldı");
    assert.deepEqual(await tv(() => [window.tv.state, window.tv.saver.at(-1)]), ["NONE", 1]);
    await shot("43-devam-et");
    await later(61_000);
    const opened = await tv(() => window.tv.opened.length);
    assert.equal(await tv(() => window.tv.state), "NONE");

    // Uygulama yeniden açılınca da
    await one.open();
    await toLive(one);
    await focused("1 TRT 1");
    await tab(one, "Filmler");
    assert.match(await header(one), /İzlemeye devam et$/);
    assert.equal(await page.evaluate(() => document.querySelectorAll(".raf-ekrani:not([hidden]) .afis.odak .ilerleme").length), 1);
    await shot("44-devam-rafi");
    await tv(() => { window.tv.tracks = ["VIDEO", "AUDIO", "AUDIO", "TEXT", "TEXT"]; window.tv.languages = [, "eng", "tr", "", "tr"]; });
    await key("ok");
    await focused("Devam et 1 sa 35 dk kaldı");
    await key("ok");
    await filming(one, "/3.mkv");
    assert.ok(await tv((ms) => Math.abs(window.tv.seeks[0] - ms) < 18_000, before));
    // Seçilen diller kendiliğinden gelir, altyazının görünümü de durur
    await page.waitForFunction(() => window.tv.selected.AUDIO === 2 && window.tv.selected.TEXT === 4);
    assert.ok(parseFloat(await page.evaluate(() => getComputedStyle(document.querySelector(".film .altyazi span")).fontSize)) > 50);
    // Dili yazmayan altyazı da bu filmde hatırlanır: "Devam et" onunla açılır
    await key("green");
    await key("up");
    await focused("Altyazı 1");
    await key("ok");
    await key("back");
    await focused("Devam et");
    await key("ok");
    await filming(one, "/3.mkv");
    await page.waitForFunction(() => window.tv.selected.TEXT === 3);
    // Kapatılan altyazı da kapalı kalır
    await key("green");
    await key("up");
    await focused("Kapalı");
    await key("ok");
    await key("back");
    await focused("Devam et");
    await key("ok");
    await filming(one, "/3.mkv");
    await key("up");
    await sees("Kapalı");
    assert.equal(await tv(() => window.tv.selected.TEXT), undefined);
    await key("back");
    await key("back");
    await key("right");
    await focused("Baştan başlat");
    const sought = await tv(() => window.tv.seeks.length);
    await key("ok");
    await filming(one, "/3.mkv");
    assert.equal(await tv(() => window.tv.seeks.length), sought);

    // Biten film izlendi olur ve ayrıntıya döner
    await forward(one, 6_200);
    await tv(() => window.tv.end());
    await focused("Oynat");
    assert.equal(await page.evaluate(() => document.querySelectorAll(".ayrinti .onay.dolu").length), 1);
    await key("back");
    assert.doesNotMatch(await text(), /İzlemeye devam et/);
    assert.ok(opened >= 4);
    await one.close();
  }

  /** Bölüm bitince sıradaki; son bölüm, vazgeçme, düğmeyle geçiş. */
  async function nextEpisodes() {
    const one = await linked("kullanici", withPosters);
    const { page, key, sees, focus, focused, tv, later, text, shot } = one;
    const seen = () => page.evaluate(() => [...document.querySelectorAll(".bolum")].map((el) => [el.querySelector(".no").textContent, el.querySelectorAll(".izlendi").length, el.querySelectorAll(".ilerleme").length]));
    /** Bölümün son saniyelerine sarar, denetimler kapanır. */
    const nearEnd = async () => {
      await forward(one, 6_200);
      await later(5_000);
    };
    await archived(one);
    await tab(one, "Diziler");
    await key("right");
    await focused("Pioneer One");
    await key("ok");
    await focused("1 Earthfall");
    await tv(() => { window.tv.tracks = ["VIDEO", "AUDIO", "TEXT", "TEXT"]; window.tv.languages = []; });
    await key("ok");
    await filming(one, "/series/kullanici/parola/101.mp4");
    await key("green");
    await key("down");
    await key("down");
    await focused("Altyazı 2");
    await key("ok");
    await key("up");
    await sees("1. sezon 1. bölüm · Earthfall");
    await sees("Sonraki bölüm");
    await shot("47-bolum");

    await key("back");

    // Bitime az kala köşede kart çıkar, görüntü sürer; Geri vazgeçirir, bölüm sonuna kadar izlenir
    await nearEnd();
    await sees("Sıradaki bölüm");
    await sees("2. bölüm · The Man From Mars");
    await focused("Şimdi aç");
    assert.match(await page.evaluate(() => document.querySelector(".sonraki-sayi").textContent), /^[345]$/);
    assert.deepEqual(await tv(() => [window.tv.state, document.body.classList.contains("oynuyor")]), ["PLAYING", true]);
    await shot("48-siradaki");
    await key("up"); // denetimler açılınca odak onlardadır
    await focused("İlerleme");
    await key("back");
    await focused("Şimdi aç");
    await key("back");
    await blank(one);
    await tv(() => window.tv.end());
    await focused("2 The Man From Mars");
    assert.deepEqual([await tv(() => window.tv.opened.length), await tv(() => window.tv.state), await seen()], [1, "NONE", [["1", 1, 0], ["2", 0, 0]]]);

    // Kart varken Ana Ekran'a çıkılırsa kimse yokken açılmaz; dönünce kaldığı yerden sürer
    await key("up");
    await key("ok");
    await filming(one, "/101.mp4");
    await nearEnd();
    await focused("Şimdi aç");
    await hide(tv, true);
    await later(20_000);
    assert.deepEqual(await tv(() => [window.tv.opened.length, window.tv.state]), [2, "NONE"]);
    await hide(tv, false);
    await filming(one, "/101.mp4");
    await focused("Şimdi aç");

    // Sayım bitince, yani bölümün sonunda sıradaki hemen açılır; altyazı seçimi sürer. Son bölümden sonra ayrıntıya dönülür
    await tv(() => window.tv.end());
    await filming(one, "/102.mp4");
    await page.waitForFunction(() => window.tv.selected.TEXT === 3);
    await key("up");
    await sees("1. sezon 2. bölüm");
    assert.doesNotMatch(await text(), /Sonraki bölüm/);
    await key("back");
    await nearEnd();
    await blank(one);
    await tv(() => window.tv.end());
    await focused("2 The Man From Mars");
    assert.deepEqual(await seen(), [["1", 1, 0], ["2", 1, 0]]);
    await key("back");
    assert.doesNotMatch(await text(), /İzlemeye devam et/);

    // Düğme beklemeden geçer, izlenen bölümün yeri durur; kartta OK beklemez
    await key("ok");
    await key("up");
    await focused("1 Earthfall");
    await key("ok");
    await filming(one, "/101.mp4");
    await forward(one, 300);
    await key("down");
    for (let i = 0; i < 4; i++) await key("right");
    await focused("Sonraki bölüm");
    await key("ok");
    await filming(one, "/102.mp4");
    await key("back");
    await focused("1 Earthfall");
    assert.deepEqual((await seen())[0], ["1", 1, 1]);
    await key("ok");
    await filming(one, "/101.mp4");
    assert.ok(await tv(() => Math.abs(window.tv.time - 300_000) < 8_000));
    await nearEnd();
    await focused("Şimdi aç");
    await key("ok");
    await filming(one, "/102.mp4");
    await key("back");

    // Ayarlar: süre değişir; kapatılınca kart çıkmaz, bölüm bitince ayrıntıda kalınır. Uygulama açılınca da durur
    await key("back");
    await tab(one, "Ayarlar");
    await focused("Sonraki bölümü kendiliğinden aç Açık");
    await key("down");
    await focused("Geri sayım 10 saniye");
    for (let i = 0; i < 3; i++) await key("right");
    await focused("Geri sayım 30 saniye");
    await shot("58-ayarlar");
    // Altyazının görünümü kendi sayfasında, gerçek boyunda denenir
    await key("down");
    await key("down");
    await focused("Altyazı görünümü");
    await key("ok");
    await focused("Boyut %100");
    await sees("Altyazı böyle görünür");
    await key("right");
    await focused("Boyut %110");
    assert.equal(await page.evaluate(() => parseFloat(getComputedStyle(document.querySelector(".ayar-ekrani .altyazi span")).fontSize).toFixed(1)), "48.4");
    await shot("61-ayar-altyazi");
    // Yazı tipleri kendi biçimleriyle; her biri gerçekten yüklenir ve ötekinden ayrıdır
    await key("down");
    await focused("Yazı tipi ViTV");
    await key("ok");
    await focused("ViTV");
    const widths = new Map();
    for (let i = 0; i < 15; i++) {
      const [label] = await one.focus();
      // Hem düz hem Türkçe harfler kendi dosyasından gelene kadar
      await page.waitForFunction(() => {
        const text = document.querySelector(".ayar-ekrani .altyazi span");
        const { fontFamily, fontWeight } = getComputedStyle(text);
        const family = fontFamily.split(",")[0].replaceAll('"', "");
        const mine = [...document.fonts].filter((face) => face.family.replaceAll('"', "") === family);
        return text.getBoundingClientRect().width > 0 && document.fonts.check(`${fontWeight} 40px ${fontFamily}`, "ağ") && (family === "sans-serif" || mine.filter(({ status }) => status === "loaded").length >= 2);
      }).catch(() => assert.fail(`${label} yüklenmedi`));
      const width = await page.evaluate(() => {
        const text = document.querySelector(".ayar-ekrani .altyazi span");
        return ["iiiiiiiiiiii", "MMMMMMMMMMMM", "ağşıöüçğşı", "0123456789"].map((sample) => {
          const probe = text.cloneNode();
          probe.textContent = sample;
          text.after(probe);
          const { width } = probe.getBoundingClientRect();
          probe.remove();
          return width;
        }).join();
      });
      const same = [...widths].find(([, other]) => other === width);
      assert.ok(!same, `${label} ile ${same} aynı`);
      widths.set(label, width);
      if (i === 1) await shot("81-yazi-tipleri");
      await key("down");
    }
    assert.equal(widths.size, 15);
    await key("back");
    await focused("Yazı tipi ViTV");
    await key("up");
    for (let i = 0; i < 14; i++) await key("down");
    await focused("İlk görünüme dön");
    await key("ok");
    await focused("İlk görünüme dön");
    for (let i = 0; i < 14; i++) await key("up");
    await focused("Boyut %100");
    await key("back");
    await focused("Altyazı görünümü");
    await one.open();
    await homeReady(one);
    await archived(one);
    await tab(one, "Diziler");
    await key("right");
    if (!(await focus())[0].includes("Pioneer")) await key("left");
    await key("ok");
    await key("up");
    await focused("1 Earthfall");
    await key("ok");
    await filming(one, "/101.mp4");
    for (const digit of "13920") await key(digit);
    await key("up"); // 1:39:21
    await key("ok");
    await page.waitForFunction(() => window.tv.time > 5_961_000);
    await later(5_000);
    await blank(one);
    for (const digit of "13935") await key(digit);
    await key("ok");
    await sees("Sıradaki bölüm");
    await later(5_000);
    assert.match(await page.evaluate(() => document.querySelector(".sonraki-sayi").textContent), /^2[2-5]$/);
    await key("back");
    await key("back");
    await key("back");
    await tab(one, "Ayarlar");
    await focused("Sonraki bölümü kendiliğinden aç Açık");
    await key("ok");
    await focused("Sonraki bölümü kendiliğinden aç Kapalı");
    await key("down");
    await focused("Kopmaya karşı tampon"); // kapalıyken sayım sorulmaz
    await tab(one, "Diziler");
    await key("ok");
    await key("up");
    await focused("1 Earthfall");
    await key("ok");
    await filming(one, "/101.mp4");
    await forward(one, 6_200);
    await later(5_000);
    await blank(one);
    const count = await tv(() => window.tv.opened.length);
    await tv(() => window.tv.end());
    await focused("2 The Man From Mars");
    assert.equal(await tv(() => window.tv.opened.length), count);
    await one.close();
  }

  /** Kalınan yerin kimliği: izlenen film, okunamayan ve yeniden numaralanan bölümler, başka hesap, gizlenen uygulama. */
  async function places() {
    const one = await atHome("kullanici", withPosters);
    const { page, key, sees, focused, tv, playing, later, text } = one;
    const opened = () => tv(() => window.tv.opened.length);
    await archived(one);
    // İzlendi denen film, sonra kanal açılınca "devam et"e dönmez
    await tab(one, "Filmler");
    await key("ok");
    await focused("Oynat");
    await key("ok");
    await filming(one, ".mp4");
    await forward(one, 80);
    await key("back");
    await key("back");
    await focused("Devam et");
    for (let i = 0; i < 3; i++) await key("right");
    await focused("İzlendi");
    await key("ok");
    await key("back");
    await tab(one, "Canlı TV");
    await focused("TRT 1");
    await key("ok");
    await playing("/1.m3u8");
    await key("back");
    await tab(one, "Ana sayfa");
    await focused("Ayrıntılar");
    assert.doesNotMatch(await text(), /İzlemeye devam et/);

    // Bölümler boş gelirse son bölüm sanılmaz; dizi "devam et"te kalır
    let reply = [];
    await page.route(/get_series_info/, (route) => route.fulfill({ json: typeof reply === "function" ? reply(route.request().url()) : reply }));
    const numbered = (...ids) => ({ episodes: { 1: ids.map((id, i) => ({ id, episode_num: i + 1, title: `Bölüm ${i + 1}`, container_extension: "mp4" })) } });
    reply = numbered("101", "102");
    await tab(one, "Diziler");
    await key("right");
    await key("ok");
    await focused("1 Bölüm 1");
    await key("ok");
    await filming(one, "/101.mp4");
    await forward(one, 1_200);
    await key("back");
    await key("back");
    await key("back");
    await key("back");
    await focused("Devam et");
    await later(20 * 60_000);
    reply = [];
    await key("ok");
    await filming(one, "/101.mp4");
    await forward(one, 6_200);
    await tv(() => window.tv.end());
    await homeReady(one);
    await focused("Devam et");
    await sees("Sıradaki bölüm");

    // Sıradaki sorulurken Ana Ekran'a çıkılırsa kimse yokken açılmaz
    await later(20 * 60_000);
    let release;
    const held = new Promise((resolve) => (release = resolve));
    const slow = async (route) => { await held; await route.fulfill({ json: numbered("101", "102") }); };
    await page.route(/get_series_info/, slow);
    let count = await opened();
    await key("ok");
    await hide(tv, true);
    release();
    await page.waitForTimeout(300);
    assert.equal(await opened(), count);
    await hide(tv, false);
    await page.unroute(/get_series_info/, slow);
    await focused("Devam et");

    // Sağlayıcı dosyaları yeniden numaralamış: doğru bölüm, kaldığı yerden; önce ayrıntıdan, sonra ana sayfadan
    await key("ok");
    await filming(one, "/102.mp4");
    await forward(one, 1_200);
    await key("back");
    await key("back");
    await focused("Devam et");
    await later(20 * 60_000);
    reply = numbered("9001", "9002");
    await tab(one, "Diziler");
    await key("ok");
    await focused("2 Bölüm 2");
    await key("ok");
    await filming(one, "/9002.mp4");
    assert.ok(await tv(() => Math.abs(window.tv.time - 1_200_000) < 20_000));
    await later(30_000);
    await key("back");
    await key("back");
    await key("back");
    await focused("Devam et");
    await later(20 * 60_000);
    reply = numbered("9101", "9102");
    await key("ok");
    await filming(one, "/9102.mp4");
    assert.ok(await tv(() => Math.abs(window.tv.time - 1_200_000) < 60_000));
    await key("back");
    await homeReady(one);

    // Başka hesap: eski hesabın dosya numarası hiç istenmez
    const refused = (route) => route.fulfill({ json: { user_info: { auth: 0 } } });
    await page.route(/player_api\.php\?username=kullanici/, refused);
    await later(12 * 3_600_000);
    await sees("Kullanıcı adı ya da şifre yanlış");
    await key("up");
    await key("right");
    await focused("Hesabı değiştir");
    await key("ok");
    reply = numbered("77", "78");
    await one.approve("genis-arsiv");
    await homeReady(one);
    await archived(one);
    await focused("Devam et");
    count = await opened();
    await key("ok");
    await filming(one, "/series/genis-arsiv/parola/78.mp4");
    assert.equal(await opened(), count + 1);
    await one.close();
  }

  /** Açılmayan ve sessiz film; tek sesli ve altyazısız filmde düğmeler; canlı yayında ses seçimi. */
  async function filmTroubles() {
    const one = await linked("kullanici", withPosters);
    const { page, key, sees, focused, tv, playing, later, text, shot } = one;
    await archived(one);
    await tab(one, "Filmler");
    await key("ok");
    await focused("Oynat");
    await tv(() => { window.tv.refuse = "/movie/"; });
    await key("ok");
    await sees("Açılıyor");
    await page.waitForTimeout(100);
    await later(2_000);
    await sees("Bu yayın açılamadı.");
    await sees("InvalidAccessError");
    await focused("Yeniden dene");
    await shot("45-film-acilmadi");
    await tv(() => { window.tv.refuse = undefined; window.tv.tracks = ["VIDEO"]; });
    await key("ok");
    await filming(one, "/2.mp4");
    await sees("TV bu yayının sesini çalamıyor.");
    await later(8_000);
    await key("up");
    await key("down");
    await focused("Görüntü Otomatik"); // ses ve altyazı düğmesi yok
    assert.doesNotMatch(await text(), /Ses |Altyazı /);
    await key("back");
    await key("red");
    await key("green");
    await blank(one);
    // Yetmiş saniyeden önce bırakılan film "devam et"e girmez
    await key("back");
    await focused("Oynat");

    // Filmden kanala: film kapanır, aynı anda tek bağlantı
    await tv(() => { window.tv.tracks = ["VIDEO", "AUDIO"]; });
    await key("ok");
    await filming(one, "/2.mp4");
    await key("back");
    await key("back");
    await tab(one, "Canlı TV");
    await focused("TRT 1");
    await tv(() => { window.tv.log.length = 0; window.tv.tracks = ["VIDEO", "AUDIO", "AUDIO"]; window.tv.languages = [, "tr", "eng"]; });
    await key("ok");
    await playing("/1.m3u8");
    assert.equal(await tv(() => window.tv.log.join(" ")), "open play");
    // Birden çok sesi olan kanal
    await key("red");
    await focused("Türkçe");
    await key("down");
    await key("ok");
    assert.equal(await tv(() => window.tv.selected.AUDIO), 2);
    await key("ok");
    await key("right");
    await key("right");
    await focused("Ses İngilizce");
    await shot("46-kanal-sesi");
    await key("back");
    await one.close();
  }

  /** Uzun dizide sezon ve bölüm gezinme. */
  async function longSeries() {
    const one = await linked("buyuk-arsiv");
    const { key, focused, sees, page, shot } = one;
    await archived(one);
    await tab(one, "Diziler");
    await focused("Uydurma Dizi 1981");
    await key("ok");
    await focused("1 Uydurma Bölüm 1-1");
    for (let i = 0; i < 23; i++) await key("down", i > 0);
    await focused("24 Uydurma Bölüm 1-24");
    await key("left");
    await key("down");
    await focused("2. sezon");
    await sees("Uydurma Bölüm 2-1");
    await key("right");
    await focused("1 Uydurma Bölüm 2-1");
    assert.ok((await page.locator(".bolum").count()) <= 12);
    await shot("38-uzun-dizi");
    await one.close();
  }

  /** M3U'da film ve dizi yoktur, menüde de görünmez. */
  async function onlyChannels() {
    const one = await linked("apisiz");
    await one.focused("TRT 1");
    await one.key("up");
    await one.focused("Canlı TV");
    await one.key("right");
    await one.focused("Ara");
    await one.page.waitForTimeout(300);
    assert.doesNotMatch(await one.text(), /Filmler|Diziler/);
    await one.close();
  }

  /** 4.000 filmlik arşivde hızlı gezinme. */
  async function bigShelves() {
    const one = await linked("buyuk-arsiv");
    const { page, key, sees, focused, tv, shot } = one;
    const asked = new Set();
    page.on("request", (request) => { const [, no] = /\/afis\/(\d+)\.jpg/.exec(request.url()) ?? []; if (no) asked.add(Number(no)); });
    await page.waitForFunction(() => document.getElementById("app").innerText.includes("Filmler"));
    await tab(one, "Filmler");
    await focused("Uydurma Film 3961"); // ilk rafın en yenisi
    await page.waitForFunction(() => document.querySelectorAll(".raf-ekrani:not([hidden]) .raf .afis canvas").length >= 16);
    const first = new Set(asked);
    asked.clear();
    /** Basılı tutulur: kaydırma durmadan afiş istenmez. */
    const hold = (keyCode, times) => tv(([code, count]) => {
      for (let i = 0; i < count; i++) document.body.dispatchEvent(new KeyboardEvent("keydown", { keyCode: code, repeat: i > 0, bubbles: true, cancelable: true }));
      return [document.querySelectorAll(".raf-ekrani:not([hidden]) .raf").length, Math.max(...[...document.querySelectorAll(".raf-ekrani:not([hidden]) .raf")].map((row) => row.querySelectorAll(".raf-ekrani:not([hidden]) .afis").length))];
    }, [keyCode, times]);
    let size = await hold(39, 60);
    assert.ok(size[0] <= 3 && size[1] <= 12, `${size}`);
    // Rafta son 20 film durur, sonunda devamını açan kart
    await focused("Devamını gör, 80 film daha");
    assert.equal(await header(one), "Film Rafı 1 100 film");
    await key("left");
    await focused(`Uydurma Film ${3961 - 19 * 40}`);
    await key("right");
    await page.waitForTimeout(400);
    const near = [...asked].filter((no) => !first.has(no));
    assert.ok(near.length > 0 && near.every((no) => no > 3961 - 20 * 40), `${near}`);
    await shot("59-devamini-gor");

    // Kategorinin kendi sayfası kalınan yerden açılır; hızlı gezinirken yalnızca durulan yerin afişleri istenir
    await key("ok");
    await focused(`Uydurma Film ${3961 - 20 * 40}`);
    await sees("Film Rafı 1 · 100 film");
    await page.waitForFunction(() => document.querySelectorAll(".kategori-sayfasi .afis canvas").length >= 14);
    await shot("60-kategori");
    asked.clear();
    const drawnCards = await tv(() => {
      for (let i = 0; i < 40; i++) document.body.dispatchEvent(new KeyboardEvent("keydown", { keyCode: 40, repeat: i > 0, bubbles: true, cancelable: true }));
      return document.querySelectorAll(".kategori-sayfasi .afis").length;
    });
    assert.ok(drawnCards <= 28, `${drawnCards}`);
    await focused("Uydurma Film 1 ");
    await page.waitForTimeout(600);
    assert.ok(asked.size > 0 && asked.size <= 28, `istenen afiş: ${asked.size}`);
    // Ayrıntıdan dönünce yeri durur; sarı tuş favoriye ekler
    await key("up");
    await key("left");
    const here = (await one.focus())[0];
    await key("ok");
    await focused("Oynat");
    await key("back");
    await focused(here);
    await key("yellow");
    await focused(here);
    await key("yellow");
    await key("back");
    await focused("Devamını gör");
    size = await hold(37, 60);
    asked.clear();
    size = await hold(40, 30);
    assert.ok(size[0] <= 3 && size[1] <= 12, `${size}`);
    await focused("Uydurma Film 3991");
    await shot("33-buyuk-arsiv");
    // Geçilen rafların afişleri istenmez
    await page.waitForTimeout(600);
    assert.ok(asked.size > 0 && asked.size <= 36, `istenen afiş: ${asked.size}`);

    // Liste yenilenir ve yeni film gelir: odak kimliğiyle korunur
    await key("right");
    await focused("Uydurma Film 3951");
    await page.route(/get_vod_streams/, async (route) => {
      const films = await (await route.fetch()).json();
      await route.fulfill({ json: [...films.filter(({ stream_id }) => stream_id !== 3991), { ...films[30], stream_id: 9001, name: "Yepyeni", added: "999999" }, { ...films[30], stream_id: 9002, name: "Yepyeni 2", added: "999998" }] });
    });
    await one.later(12 * 3_600_000);
    await page.waitForFunction(() => [...document.querySelectorAll(".raf-ekrani:not([hidden]) .afis")].some((el) => el.getAttribute("aria-label") === "Yepyeni 2"));
    await focused("Uydurma Film 3951");
    await one.close();
  }

  /** Baştan sona: kod, telefon, liste, yayın, yeniden açılış. */
  async function wholeWay() {
    const one = await newTv();
    const { page, key, sees, focused, tv, playing, shot } = one;
    await one.open();
    const code = await one.code();
    await sees("Hesabı telefondan gönderin");
    await sees("dakika daha geçerli");
    await focused("Kumandayla gir");
    await shot("1-eslestirme");
    const gap = await page.evaluate(() => {
      const el = document.querySelector(".kod");
      const kept = el.textContent;
      el.textContent = "WWWW MMMM";
      const range = document.createRange();
      range.selectNodeContents(el);
      const space = document.querySelector(".kare").getBoundingClientRect().left - range.getBoundingClientRect().right;
      el.textContent = kept;
      return space;
    });
    assert.ok(gap >= 24, `en geniş kod ile kare arasında ${gap} px`);
    const image = await page.locator(".kare").screenshot();
    const pixels = await page.evaluate(async (bytes) => {
      const picture = await createImageBitmap(new Blob([new Uint8Array(bytes)]));
      const canvas = new OffscreenCanvas(picture.width, picture.height);
      canvas.getContext("2d").drawImage(picture, 0, 0);
      return { width: picture.width, height: picture.height, data: [...canvas.getContext("2d").getImageData(0, 0, picture.width, picture.height).data] };
    }, [...image]);
    assert.equal(jsQR(new Uint8ClampedArray(pixels.data), pixels.width, pixels.height)?.data, `${SITE}/iptv#${code}`);

    await one.approve("kullanici");
    await toLive(one);
    await sees("Ulusal Kanallar");
    await focused("TRT 1");
    assert.doesNotMatch(await one.text(), /Yetişkin|Gece Denemesi/);
    await page.waitForFunction(() => document.querySelectorAll(".kanal canvas").length >= 1);
    await shot("2-canli");

    // Güvenlik ilkesi: sayfaya sonradan giren betik çalışmaz. Bütün denemeler bu ilkeyle koşar, ihlal hata sayılır.
    const blocked = await page.evaluate(() => new Promise((resolve) => {
      document.addEventListener("securitypolicyviolation", (event) => resolve([event.effectiveDirective, window.kotu]), { once: true });
      const script = document.createElement("script");
      script.textContent = "window.kotu = 1";
      document.body.append(script);
      setTimeout(() => resolve("engellenmedi"), 1_000);
    }));
    assert.deepEqual(blocked, ["script-src-elem", undefined]);
    one.expected(/Content Security Policy/);

    // Kategoriler: solda, sağa geçince kanallar
    await key("left");
    await focused("Ulusal Kanallar");
    await key("down");
    await focused("Spor");
    await sees("ŞİMŞEK SPOR HD");
    await shot("3-kategori");
    await key("right");
    await focused("4 ŞİMŞEK SPOR HD");
    await key("down");
    await focused("8 Spor Yedek");
    await key("down"); // uçta durur
    await focused("8 Spor Yedek");

    // Kanal açılır; önce HLS
    await tv(() => { window.tv.delay = 700; });
    await key("ok");
    await sees("Açılıyor");
    await sees("Spor Yedek");
    await shot("4-aciliyor");
    await playing("/8.m3u8");
    assert.deepEqual(await tv(() => [window.tv.saver.at(-1), window.tv.shape]), [0, "PLAYER_DISPLAY_MODE_AUTO_ASPECT_RATIO"]);
    assert.equal(await tv(() => getComputedStyle(document.body).backgroundColor), "rgba(0, 0, 0, 0)");
    assert.equal((await one.text()).trim(), "");

    // Geri listeye döner, yayın arkada sürer; aynı kanal yeniden açılmaz
    await key("back");
    await focused("Spor Yedek");
    await shot("5-arkada");
    assert.deepEqual(await tv(() => [window.tv.state, window.tv.opened.length]), ["PLAYING", 1]);
    await key("ok");
    await page.waitForFunction(() => !document.querySelector(".kanal")?.checkVisibility());
    assert.equal(await tv(() => window.tv.opened.length), 1);
    // Görüntü hâlâ görünür: zemin saydam, ekran koruyucu kapalı
    assert.deepEqual(await tv(() => [window.tv.state, document.body.classList.contains("oynuyor"), window.tv.saver.at(-1)]), ["PLAYING", true, 0]);

    // Kopan yayın kendisi döner; art arda üçüncü erken kopuşta nedeni yazar
    await tv(() => window.tv.cut());
    await sees("Yeniden bağlanıyor");
    assert.equal(await tv(() => getComputedStyle(document.body).backgroundColor), "rgb(0, 0, 0)");
    await shot("6-yeniden-baglaniyor");
    await playing("/8.m3u8");
    await page.waitForFunction(() => document.body.classList.contains("oynuyor"));
    assert.deepEqual(await tv(() => [window.tv.opened.length, window.tv.buffers.at(-1), window.tv.saver.at(-1)]), [2, 6, 0]);
    await one.cutAndBack();
    await tv(() => window.tv.cut());
    await sees("Hesap başka bir cihazda açılmış olabilir.");
    await sees("PLAYER_ERROR_CONNECTION_FAILED");
    await focused("Yeniden dene");
    assert.deepEqual(await tv(() => [window.tv.state, window.tv.saver.at(-1)]), ["NONE", 1]);
    await shot("6-koptu");
    await key("ok");
    await playing("/8.m3u8");

    // Ana Ekran'a çıkınca yayın kapanır, dönünce açılır
    await hide(tv, true);
    assert.equal(await tv(() => window.tv.state), "NONE");
    await tv(() => { window.tv.online = false; }); // TV uyanınca ağ hemen gelmez
    await hide(tv, false);
    await sees("İnternet bağlantısı yok, gelince açılacak");
    await page.waitForTimeout(300);
    assert.equal(await tv(() => window.tv.state), "NONE");
    await tv(() => { window.tv.online = true; });
    await playing("/8.m3u8");

    // Yeniden açılış: kod istenmez; tutan biçim hatırlanır
    await one.open();
    await toLive(one);
    await focused("TRT 1");
    assert.deepEqual((await mobile.tvs()).map(({ ad }) => ad), ["QE55U8000F"]);

    // HLS açılmazsa TS denenir ve hatırlanır
    await tv(() => { window.tv.refuse = ".m3u8"; });
    await key("ok");
    await playing("/1.ts");
    await one.open();
    await toLive(one);
    await focused("TRT 1");
    await key("ok");
    await playing("/1.ts");
    assert.equal(await tv(() => window.tv.opened.length), 1);

    // Canlı TV'den ana sayfaya dönünce yayın kapanır; çıkış orada sorulur
    await key("back");
    await focused("TRT 1");
    assert.equal(await tv(() => window.tv.state), "PLAYING");
    await key("back");
    await homeReady(one);
    await focused("Ayrıntılar");
    assert.equal(await tv(() => window.tv.state), "NONE");
    await key("back");
    await sees("ViTV’den çıkılsın mı?");
    await focused("Vazgeç");
    await shot("7-cikis");
    await key("back");
    await focused("Ayrıntılar");
    await key("back");
    await key("right");
    await key("ok");
    assert.deepEqual(await tv(() => [window.tv.exited, window.tv.state]), [1, "NONE"]);
    await one.close();
  }

  /** Açılırken vazgeçme, açılmayan yayın, sessiz yayın. */
  async function troubles() {
    const one = await linked("kullanici");
    const { key, sees, focused, tv, playing, page, shot } = one;
    await focused("TRT 1");
    await tv(() => { window.tv.delay = 400; });
    await key("ok");
    await sees("Açılıyor");
    await key("back");
    await focused("TRT 1");
    await page.waitForTimeout(700);
    assert.equal(await tv(() => window.tv.state), "NONE");
    await tv(() => { window.tv.delay = 20; window.tv.refuse = "/live/"; });
    await key("ok");
    await sees("Bu yayın açılamadı. Bağlantı sorunu ya da TV’nin desteklemediği bir görüntü olabilir.");
    await sees("InvalidAccessError");
    // Açılmayan kanalda Ana Ekran'a çıkıp dönünce neden ve odak yerinde durur
    await hide(tv, true);
    await hide(tv, false);
    await sees("InvalidAccessError");
    await focused("Yeniden dene");
    await key("right");
    await focused("Listeye dön");
    await key("ok");
    await focused("TRT 1");
    await tv(() => { window.tv.refuse = undefined; window.tv.tracks = ["VIDEO"]; });
    await key("ok");
    await playing("/1.m3u8");
    await sees("TV bu yayının sesini çalamıyor.");

    // Listenin arkasında kopan yayın kendisi döner; liste ve odak yerinden oynamaz
    await key("back");
    await key("down");
    await focused("Deneme Kanalı");
    await tv(() => { window.tv.delay = 300; window.tv.cut(); });
    await sees("Yeniden bağlanıyor");
    await focused("Deneme Kanalı");
    await page.waitForFunction(() => !document.getElementById("app").innerText.includes("Yeniden bağlanıyor"));
    assert.equal(await tv(() => window.tv.state), "PLAYING");
    await focused("Deneme Kanalı");
    // Üst satırdayken dönerse odak orada kalır; o anda basılan OK kanal açmaz
    await one.later(61_000);
    await tv(() => { window.tv.delay = 1_500; window.tv.cut(); });
    await key("up");
    await key("up");
    await focused("Yeniden dene");
    await page.waitForFunction(() => !document.getElementById("app").innerText.includes("Yeniden bağlanıyor"));
    await focused("Canlı TV");
    await key("down");
    await key("down");
    await focused("Deneme Kanalı");
    await tv(() => { window.tv.delay = 20; });
    // Geri gelmezse nedeni listede yazar
    await one.cutAndBack();
    await tv(() => window.tv.cut());
    await sees("Hesap başka bir cihazda açılmış olabilir.");
    await focused("Deneme Kanalı");
    await shot("12-arkada-durdu");
    await key("up");
    await key("up");
    await focused("Yeniden dene");
    await key("ok");
    await playing("/1.m3u8");
    await key("back");
    assert.doesNotMatch(await one.text(), /başka bir cihazda/);
    await one.close();
  }

  /** Favoriler, son izlenenler, üst satır ve yayının üstünde açılan liste. */
  async function favourites() {
    const one = await linked("kullanici");
    const { page, key, sees, focused, tv, playing, later, text, shot } = one;
    const starred = () => page.evaluate(() => [...document.querySelectorAll(".kanal")].filter((row) => row.querySelector(".yildiz")?.checkVisibility()).map((row) => row.querySelector(".ad").textContent));
    const running = () => page.evaluate(() => [...document.querySelectorAll(".suruyor")].filter((el) => el.checkVisibility()).map((el) => el.closest(".kanal").querySelector(".ad").textContent));
    await focused("TRT 1");
    await sees("Favori"); // alttaki ipucu
    // Boş favoriler: nasıl eklendiği yazar, kanal sütununa geçilmez
    await key("left");
    await key("up");
    await focused("Son izlenenler");
    await sees("İzlediğiniz kanallar burada görünür");
    await key("up");
    await focused("Favoriler");
    await sees("Bir kanalda sarı tuşa basın ya da denetimlerden Favori’yi seçin");
    await key("right");
    await focused("Favoriler");
    await shot("16-favori-yok");
    // Üst satır
    await key("up");
    await focused("Canlı TV");
    await key("left");
    await focused("Ana sayfa");
    await key("left");
    await focused("Ana sayfa");
    await archived(one);
    for (const name of ["Canlı TV", "Filmler", "Diziler", "Ara"]) {
      await key("right");
      await focused(name);
    }
    await key("down");
    await focused("Favoriler");

    // Sarı tuş ekler ve çıkarır
    await key("down");
    await key("down");
    await key("right");
    await focused("TRT 1");
    await key("yellow");
    assert.deepEqual(await starred(), ["TRT 1"]);
    await key("yellow");
    assert.deepEqual(await starred(), []);
    await key("yellow");
    await key("down");
    await key("down");
    await key("yellow");
    await focused("3 Logosuz Kanal");
    assert.deepEqual(await starred(), ["TRT 1", "Logosuz Kanal"]);

    // Yeniden açılınca favoriler seçilidir; çıkarılanın yerine komşusu, sonuncusundan sonra kategori odaklanır
    await one.open();
    await toLive(one);
    await focused("1 TRT 1");
    await sees("Logosuz Kanal");
    assert.doesNotMatch(await text(), /Deneme Kanalı/);
    await page.waitForFunction(() => document.querySelectorAll(".kanal canvas").length >= 1);
    await shot("17-favoriler");
    await key("ok");
    await playing("/1.m3u8");
    // CH favorilerde ilerler
    await key("next");
    await later(350);
    await playing("/3.m3u8");
    await key("next");
    await later(350);
    await playing("/1.m3u8");
    assert.equal(await tv(() => window.tv.opened.length), 3);
    await later(15_000);

    // Sol ve CH'ye basma listeyi yayının üstünde, oynayan kanalda açar; Geri yayına döner
    for (const open of ["left", "list"]) {
      await key(open);
      await focused("1 TRT 1");
      assert.deepEqual(await running(), ["TRT 1"]);
      if (open === "left") await shot("18-yayin-ustunde");
      await key("back");
      await page.waitForFunction(() => document.getElementById("app").innerText.trim() === "");
    }
    // Liste yayının üstünde açılıp kapandıktan sonra da işaretler güncel kalır
    await key("next");
    await later(350);
    await playing("/3.m3u8");
    await page.waitForFunction(() => document.body.classList.contains("oynuyor"));
    await key("yellow");
    await key("yellow");
    await key("left");
    await focused("3 Logosuz Kanal");
    assert.deepEqual([await running(), (await starred()).sort()], [["Logosuz Kanal"], ["Logosuz Kanal", "TRT 1"]]);
    // İzlerken çıkarılınca kanalın kendi kategorisine geçilmişti
    await key("up");
    await focused("2 Deneme Kanalı");
    await key("up");
    await key("ok");
    await playing("/1.m3u8");
    await page.waitForFunction(() => document.body.classList.contains("oynuyor"));
    await key("back");
    await focused("1 TRT 1");
    assert.deepEqual(await running(), ["TRT 1"]);
    await key("yellow");
    assert.deepEqual(await starred(), ["Logosuz Kanal"]);
    await key("yellow");
    assert.deepEqual((await starred()).sort(), ["Logosuz Kanal", "TRT 1"]);
    await key("ok");
    await page.waitForFunction(() => document.getElementById("app").innerText.trim() === "");
    await key("left");
    await key("down");
    await key("down");
    await key("ok"); // listeden başka kanal: oynatıcı tek kalır
    await playing("/3.m3u8");
    await key("back");
    await focused("3 Logosuz Kanal");
    await key("back");
    await toLive(one);
    await focused("3 Logosuz Kanal"); // canlı TV kaldığı yerde

    // Son izlenenler yalnızca 15 saniye oynayanlar
    await key("left");
    await key("up");
    await focused("Son izlenenler");
    await key("right");
    await focused("1 TRT 1");
    assert.equal(await page.locator(".kanal").count(), 1);

    await key("left");
    await key("up");
    await key("right");
    await focused("3 Logosuz Kanal"); // TRT 1 sonradan yeniden eklendi
    await key("yellow");
    await focused("1 TRT 1");
    await key("yellow");
    await focused("Favoriler");
    await sees("Bir kanalda sarı tuşa basın");

    // İzlerken tek favori çıkarılırsa CH kanalın kendi kategorisinde sürer
    await key("down");
    await key("down");
    await key("right");
    await key("yellow");
    await key("left");
    await key("up");
    await key("up");
    await key("right");
    await focused("1 TRT 1");
    await key("ok");
    await playing("/1.m3u8");
    await key("yellow");
    await key("next");
    await later(350);
    await playing("/2.m3u8");
    await key("back");
    await key("left");
    await key("up");
    await key("up");
    await focused("Favoriler");

    // Oynayan kanal açık listede yoksa kendi kategorisi açılır
    await key("down");
    await key("down");
    await key("down");
    await focused("Spor");
    await key("right");
    await key("down");
    await key("yellow");
    await key("ok");
    await playing("/8.m3u8");
    await key("1");
    await later(1_500);
    await playing("/1.m3u8");
    await key("list");
    await focused("1 TRT 1");
    await sees("Deneme Kanalı");
    await key("back");

    // Favori listeden kalkar: soluk durur, açılmaz; yenilenince odak kimliğiyle korunur
    await key("back");
    await key("down");
    await key("yellow");
    await key("left");
    await key("up");
    await key("up");
    await key("right");
    await focused("8 Spor Yedek");
    await key("down");
    await focused("2 Deneme Kanalı");
    await page.route(/get_live_streams/, async (route) => {
      const streams = await (await route.fetch()).json();
      await route.fulfill({ json: streams.filter(({ stream_id }) => stream_id !== 8) });
    });
    await later(12 * 3_600_000);
    await sees("Listede yok");
    await focused("2 Deneme Kanalı");
    await key("up");
    await focused("Spor Yedek Listede yok");
    await shot("19-listede-yok");
    const count = await tv(() => window.tv.opened.length);
    await key("ok");
    await focused("Spor Yedek");
    assert.equal(await tv(() => window.tv.opened.length), count);
    await key("yellow");
    await focused("2 Deneme Kanalı");
    await one.close();
  }

  /** Oynatırken tuşlar ve denetimler. */
  async function controls() {
    const one = await linked("kullanici");
    const { page, key, sees, focused, tv, playing, later, text, shot } = one;
    const empty = async () => {
      await page.waitForFunction(() => document.getElementById("app").innerText.trim() === "").catch(async () => assert.fail(await text()));
      assert.equal(await page.evaluate(() => document.querySelector(".golgeli")), null);
    };
    const full = () => page.evaluate(() => document.querySelector(".denetimler .yildiz").classList.contains("dolu"));
    await focused("TRT 1");
    await key("ok");
    await playing("/1.m3u8");
    await page.waitForFunction(() => document.body.classList.contains("oynuyor"));
    // Önceki kanal yokken Sağ bir şey yapmaz, düğmesi de görünmez
    await key("right");
    await empty();
    for (const open of ["ok", "up", "down"]) {
      await key(open);
      await focused("Kanallar");
      await sees("TRT 1");
      assert.doesNotMatch(await text(), /Önceki kanal/);
      await key("back");
      await empty();
    }
    // 5 saniye dokunulmazsa kapanır, tuş süreyi yeniler
    await key("ok");
    await later(4_000);
    await key("right");
    await focused("Favori");
    await later(4_000);
    await focused("Favori");
    await shot("20-denetimler");
    await later(1_000);
    await empty();

    // Favori: düğme ve sarı tuş
    await key("ok");
    await key("right");
    assert.equal(await full(), false);
    await key("ok");
    await sees("Favorilere eklendi");
    assert.equal(await full(), true);
    await key("yellow");
    await sees("Favorilerden çıkarıldı");
    assert.equal(await full(), false);
    await key("back");
    await key("yellow"); // denetimler kapalıyken de
    await sees("Favorilere eklendi");
    await later(2_000);
    await empty();

    // Görüntü: seçim hemen uygulanır ve hatırlanır
    await key("blue");
    await focused("Otomatik");
    await key("down");
    await focused("Sığdır");
    await key("ok");
    await empty();
    assert.equal(await tv(() => window.tv.shape), "PLAYER_DISPLAY_MODE_LETTER_BOX");
    await key("ok");
    await key("right");
    await key("right");
    await focused("Görüntü Sığdır");
    await key("ok");
    await focused("Sığdır");
    await key("down");
    await key("down");
    await focused("Doldur");
    await shot("21-goruntu");
    await key("ok");
    await focused("Görüntü Doldur");
    assert.equal(await tv(() => window.tv.shape), "PLAYER_DISPLAY_MODE_FULL_SCREEN");
    await key("ok");
    await key("back"); // yalnızca seçenekler kapanır
    await focused("Görüntü Doldur");
    await key("back");
    await empty();

    // Önceki kanal: Sağ ve düğme
    await key("2");
    await later(1_500);
    await playing("/2.m3u8");
    await page.waitForFunction(() => document.body.classList.contains("oynuyor"));
    // Basılı kalan Sağ tek kez sayılır; basılı kalan Sol listeyi açar ve orada durur
    const opened = await tv(() => window.tv.opened.length);
    await key("right");
    for (let i = 0; i < 6; i++) await key("right", true);
    await playing("/1.m3u8");
    await page.waitForFunction(() => document.body.classList.contains("oynuyor"));
    assert.equal(await tv(() => window.tv.opened.length), opened + 1);
    await key("left");
    for (let i = 0; i < 3; i++) await key("left", true);
    await focused("1 TRT 1");
    await key("back");
    await key("ok");
    await key("right");
    await focused("Önceki kanal");
    await key("ok");
    await playing("/2.m3u8");
    await page.waitForFunction(() => document.body.classList.contains("oynuyor"));
    await empty();
    // "Kanallar" listeyi yayının üstünde açar
    await key("ok");
    await key("ok");
    await focused("2 Deneme Kanalı");
    await key("back");
    await empty();

    // Yayın durunca denetimler kapanır, durma ekranının düğmeleri çalışır
    await key("ok");
    await one.cutAndBack();
    await empty();
    await one.cutAndBack();
    await key("ok");
    await tv(() => window.tv.cut());
    await sees("Hesap başka bir cihazda açılmış olabilir.");
    await focused("Yeniden dene");
    await key("up");
    await focused("Yeniden dene");
    await key("ok");
    await playing("/2.m3u8");

    await one.open();
    await toLive(one);
    await focused("1 TRT 1");
    await key("ok");
    await playing("/1.m3u8");
    assert.equal(await tv(() => window.tv.shape), "PLAYER_DISPLAY_MODE_FULL_SCREEN");
    await one.close();
  }

  /** Program bilgisi: odaktaki kanal, açılma ekranı, denetimler. */
  async function guide() {
    const asked = [];
    let hold;
    const one = await linked("kullanici", (page) => page.route(/get_short_epg|get_simple_data_table/, async (route) => {
      const { searchParams } = new URL(route.request().url());
      // Kısa rehberi boş olan kanalın tam rehberine de bakılır
      if (searchParams.get("action") !== "get_short_epg") return route.fulfill({ json: { epg_listings: [] } });
      const id = searchParams.get("stream_id");
      asked.push(id);
      if (hold) await hold;
      if (id === "3") return route.fulfill({ json: { epg_listings: [] } });
      // 21:00'e yakın koşan deneme de aynı sonucu versin: süren program hep 14 dakika önce başlamıştır
      const now = await page.evaluate(() => Date.now());
      const row = (title, from, to) => ({ title: Buffer.from(title).toString("base64"), start_timestamp: String(Math.round(now / 1000) + from * 60), stop_timestamp: String(Math.round(now / 1000) + to * 60) });
      await route.fulfill({ json: { epg_listings: [row(`Ana Haber ${id}`, -14, 46), row("Yerli Dizi: Çığ", 46, 106)] } }).catch(() => {});
    }));
    const { page, key, sees, focused, tv, playing, later, text, shot } = one;
    const card = () => page.evaluate(() => document.querySelector(".program").innerText.trim());
    await focused("TRT 1");
    await sees("Ana Haber 1");
    await sees("Yerli Dizi: Çığ");
    const scale = () => page.evaluate(() => Number(/scaleX\((.*)\)/.exec(document.querySelector(".program .ilerleme-dolu").style.transform)[1]));
    const first = await scale();
    assert.ok(first > 0.2 && first < 0.27, `ilerleme ${first}`);
    await page.waitForFunction(() => document.querySelector(".kanal canvas"));
    await shot("22-program");
    await later(15 * 60_000);
    await page.waitForFunction((from) => Number(/scaleX\((.*)\)/.exec(document.querySelector(".program .ilerleme-dolu").style.transform)[1]) > from + 0.2, first);
    assert.deepEqual(asked, ["1"]);

    // Hızlı geçilen kanal için istek gitmez; bilgisi olmayanda alan boş kalır
    await key("down");
    await key("down");
    await focused("Logosuz Kanal");
    assert.equal(await card(), "");
    await later(300);
    for (let i = 0; i < 40 && asked.length < 2; i++) await page.waitForTimeout(25);
    await page.waitForTimeout(100);
    assert.deepEqual([asked, await card()], [["1", "3"], ""]);

    // Geç gelen yanıt başka kanalın altında görünmez
    let release;
    hold = new Promise((resolve) => (release = resolve));
    await key("up");
    await later(300);
    for (let i = 0; i < 40 && asked.length < 3; i++) await page.waitForTimeout(25);
    await key("down");
    hold = undefined;
    release();
    await page.waitForTimeout(200);
    assert.deepEqual([asked, await card()], [["1", "3", "2"], ""]);
    await key("up");
    await sees("Ana Haber 2");

    // Açılırken ve denetimlerde
    await tv(() => { window.tv.delay = 900; });
    await key("ok");
    await sees("Ana Haber 2 · ");
    await sees("dk kaldı, sonra Yerli Dizi: Çığ");
    await shot("23-aciliyor-program");
    await playing("/2.m3u8");
    await page.waitForFunction(() => document.body.classList.contains("oynuyor"));
    await key("ok");
    await sees("Ana Haber 2");
    await sees("dk kaldı, sonra Yerli Dizi: Çığ");
    await sees("Deneme Kanalı");
    await shot("24-denetim-program");
    await key("back");
    assert.equal((await text()).trim(), "");
    assert.deepEqual(asked, ["1", "3", "2"]);
    await one.close();
  }

  /** Dikey kartın logolu bandı kutuyu doldurur, saydam logo kutuya sığdırılır, logosu olmayanda baş harfler durur. */
  async function logos() {
    /** Sağlayıcının dikey kartları: geçişli, düz ya da saydam zemin üstünde kartın enine yakın bir logo. */
    const draw = (page, ground, tall = false) => page.evaluate(async ([colours, high]) => {
      const canvas = new OffscreenCanvas(400, 600);
      const context = canvas.getContext("2d");
      if (colours) {
        const shade = context.createLinearGradient(0, 0, 400, 600);
        colours.forEach((colour, i) => shade.addColorStop(i / (colours.length - 1), colour));
        context.fillStyle = shade;
        context.fillRect(0, 0, 400, 600);
        // Süs üçgenleri: üstte ve altta
        context.fillStyle = "rgb(255 255 255 / .6)";
        for (const [x, y] of [[300, 30], [340, 60], [370, 100], [350, 150], [40, 70], [40, 140], [180, 560], [320, 575]]) {
          context.beginPath();
          context.moveTo(x, y);
          context.lineTo(x + 26, y + 6);
          context.lineTo(x + 10, y + 28);
          context.fill();
        }
      }
      context.fillStyle = "rgb(214 20 40)";
      context.font = "900 120px sans-serif";
      context.textAlign = "center";
      context.fillText("NOW", 200, 330);
      // Kanal D ve Star gibi: yazının üstünde büyük bir şekil
      if (high) { context.beginPath(); context.arc(200, 190, 75, 0, 7); context.fill(); }
      return [...new Uint8Array(await (await canvas.convertToBlob({ type: colours ? "image/jpeg" : "image/png", quality: 0.8 })).arrayBuffer())];
    }, [ground, tall]);
    const one = await newTv();
    const { page, key, focused, tv, sees, shot } = one;
    const icons = { 1: "gecisli", 2: "yok-boyle", 3: "", 4: "saydam", 5: "gri", 6: "beyaz", 8: "yuksek" };
    await page.route(/get_live_streams/, async (route) => {
      const streams = await (await route.fetch()).json();
      await route.fulfill({ json: streams.map((stream) => ({ ...stream, category_id: stream.stream_id !== 7 ? "1" : stream.category_id, stream_icon: icons[stream.stream_id] ? `${PANEL}/logolar/${icons[stream.stream_id]}.png` : "" })) });
    });
    await one.open();
    const files = {
      gecisli: await draw(page, ["rgb(150 130 235)", "rgb(215 190 250)"]), gri: await draw(page, ["rgb(70 74 84)", "rgb(150 154 166)", "rgb(90 94 104)"]),
      beyaz: await draw(page, ["white", "white"]), saydam: await draw(page),
      yuksek: await draw(page, ["rgb(40 190 215)", "rgb(120 225 240)"], true),
    };
    await page.route(/\/logolar\//, (route) => {
      const body = files[/([\w-]+)\.png$/.exec(route.request().url())?.[1]];
      return body ? route.fulfill({ contentType: "image/png", body: Buffer.from(body) }) : route.fulfill({ status: 404 });
    });
    await one.approve("kullanici");
    await toLive(one);
    await focused("1 TRT 1");
    await page.waitForFunction(() => document.querySelectorAll(".kanal canvas").length === 5 && document.querySelectorAll(".kanal [data-harf]").length === 2);
    await shot("27-logolar");
    const boxes = await page.evaluate(() => [...document.querySelectorAll(".kanal .logo")].map((box) => {
      const canvas = box.querySelector("canvas");
      if (!canvas) return { harf: box.dataset.harf };
      const { width, height } = canvas;
      const { data } = canvas.getContext("2d").getImageData(0, 0, width, height);
      const red = [];
      for (let i = 0; i < width * height; i++) if (data[i * 4] > 170 && data[i * 4 + 1] < 90 && data[i * 4 + 3] > 200) red.push([i % width, Math.floor(i / width)]);
      const span = (axis) => [Math.min(...red.map((at) => at[axis])), Math.max(...red.map((at) => at[axis]))];
      return { width, height, kart: box.classList.contains("kartli"), kose: data[3], x: span(0), y: span(1) };
    }));
    assert.deepEqual(boxes.map(({ harf }) => harf), [undefined, "DEN", "LOG", undefined, undefined, undefined, undefined]);
    for (const { width, height, kose, x, y } of [boxes[0], boxes[4], boxes[5]]) {
      // Kartın bandı kutuyu baştan başa doldurur, logonun hepsi içindedir
      assert.deepEqual([width, height, kose], [108, 62, 255]);
      assert.ok(x[1] - x[0] > 65 && x[0] > 3 && x[1] < 104 && y[0] > 5 && y[1] < 56, `logo bandın içinde değil: ${x} ${y}`);
    }
    // Yüksek logo kesilmez, kutu yine dolar
    const { width, height, kose, y } = boxes[6];
    assert.ok(width === 108 && height === 62 && kose === 255 && y[0] >= 2 && y[1] <= 59 && y[1] - y[0] > 40, JSON.stringify(boxes[6]));
    assert.ok(!boxes[3].kart && boxes[3].width >= 80 && boxes[3].width < 108, JSON.stringify(boxes[3]));
    await tv(() => { window.tv.delay = 1_500; });
    await key("ok");
    await sees("Açılıyor");
    await page.waitForSelector(".aciliyor-logo canvas");
    const size = await page.evaluate(() => { const { width, height } = document.querySelector(".aciliyor-logo canvas"); return [width, height]; });
    assert.ok(size[0] === 400 && Math.abs(size[1] - 226) < 8, `${size}`); // kırpılır ama büyütülmez
    await shot("28-aciliyor-kart", 300);
    await one.close();
  }

  /** Kanal arama. */
  async function searching() {
    const one = await linked("kullanici");
    const { page, key, sees, focused, tv, playing, later, text, shot } = one;
    const typing = () => page.evaluate(() => document.activeElement.tagName === "INPUT");
    const write = (value) => page.evaluate((text) => { document.activeElement.value = text; document.activeElement.dispatchEvent(new Event("input")); }, value);
    const names = () => page.evaluate(() => [...document.querySelectorAll(".sonuclar .ad")].map((el) => el.textContent));
    await focused("TRT 1");
    await sees("Ara");
    await key("blue");
    await focused("ara");
    assert.ok(await typing());
    // Yazdıkça gelir; klavyede Bitti ilk sonuca geçer
    for (const query of ["simsek", "ŞİMŞEK", "şimşek spor"]) {
      await write("");
      await write(query);
      await later(200);
      await sees("ŞİMŞEK SPOR HD");
      assert.deepEqual(await names(), ["ŞİMŞEK SPOR HD"]);
    }
    await write("spor");
    await key("done");
    await focused("8 Spor Yedek Spor");
    assert.deepEqual([await typing(), await names()], [false, ["Spor Yedek", "ŞİMŞEK SPOR HD"]]);
    await shot("25-arama");
    // Sonuç yoksa yazı alanında kalır; yetişkin kategorisindeki kanal çıkmaz
    await key("up");
    await key("ok");
    assert.ok(await typing());
    await write("gece denemesi");
    await key("done");
    await sees("Bulunamadı. Gizli kategorilerde aranmadı.");
    await focused("ara");
    await key("down");
    await focused("ara");
    await shot("26-bulunamadi");
    await key("ok");
    await write("yedek");
    await later(200);
    await sees("Spor Yedek");
    // Klavyenin kendi yön tuşları odağı alandan ayırmaz
    await key("down");
    await focused("ara");
    assert.ok(await typing());
    await key("cancel");
    await focused("ara");
    await later(200);
    await key("down");
    await focused("8 Spor Yedek");
    // Açılır; CH kanalın kendi kategorisinde ilerler; Geri sonuçlara, sonra listeye döner
    await key("ok");
    await playing("/8.m3u8");
    await page.waitForFunction(() => document.body.classList.contains("oynuyor"));
    await key("next");
    await later(350);
    await playing("/4.m3u8");
    await key("back");
    await focused("8 Spor Yedek");
    assert.equal(await typing(), false);
    await key("back");
    await focused("Spor");
    // Menüden; son yazılan durur
    for (let i = 0; i < 9; i++) await key("up");
    await focused("Canlı TV");
    await tab(one, "Ara");
    assert.equal(await page.evaluate(() => document.activeElement.value), "yedek");
    await sees("Spor Yedek");
    await key("cancel");
    await key("up");
    await focused("Ara");
    await tab(one, "Canlı TV");
    await focused("Ara"); // listenin üst satırında kalınan yer

    // Favorilerdeki kanal da aramadan kendi kategorisiyle açılır
    await key("down");
    await focused("4 ŞİMŞEK SPOR HD");
    await key("yellow");
    await key("left");
    for (let i = 0; i < 3; i++) await key("up");
    await focused("Favoriler");
    await key("blue");
    await write("şimşek");
    await key("done");
    await focused("4 ŞİMŞEK SPOR HD");
    await key("ok"); // zaten oynuyor
    await page.waitForFunction(() => document.getElementById("app").innerText.trim() === "");
    await key("next");
    await sees("Spor Yedek");
    await later(350);
    await playing("/8.m3u8");
    await page.waitForFunction(() => document.body.classList.contains("oynuyor"));

    // Yayının üstünde açılan listeden arayınca yığın büyümez
    for (let i = 0; i < 3; i++) {
      await key("left");
      await focused("8 Spor Yedek");
      await key("blue");
      await write("yedek");
      await key("done");
      await focused("8 Spor Yedek");
      await key("ok");
      await page.waitForFunction(() => document.getElementById("app").innerText.trim() === "");
    }
    await key("back");
    await focused("8 Spor Yedek");
    await key("back");
    await focused("8 Spor Yedek");
    assert.equal(await tv(() => window.tv.state), "PLAYING");
    await key("back");
    await homeReady(one);
    assert.equal(await tv(() => window.tv.state), "NONE");
    await key("back");
    await sees("ViTV’den çıkılsın mı?");
    assert.doesNotMatch(await text(), SECRET);
    await one.close();
  }

  /** Film ve dizide arama: bölümler, ayrıntı, geri dönüş. */
  async function searchingTitles() {
    const one = await atHome("kullanici", withPosters);
    const { page, key, sees, focused, tv, later, text, shot } = one;
    const write = (value) => page.evaluate((value) => { document.activeElement.value = value; document.activeElement.dispatchEvent(new Event("input")); }, value);
    const sections = () => page.evaluate(() => [...document.querySelectorAll(".sonuclar .raf-adi")].map((el) => el.textContent));
    await archived(one);
    await key("blue");
    await focused("Kanal, film, dizi ara");
    await write("köy");
    await key("done");
    await focused("Köyün Traktörü");
    assert.deepEqual(await sections(), ["Filmler", "Diziler"]);
    await key("down");
    await focused("Köy Günlükleri");
    await shot("54-arama-film");
    await key("ok");
    await focused("1 Sabah");
    await key("back");
    await focused("Köy Günlükleri");
    await key("up");
    await key("ok");
    await focused("Oynat");
    await key("back");
    await focused("Köyün Traktörü");
    await key("yellow");
    await key("up");
    await focused("ara");

    // Üç bölüm bir arada; Aşağı listenin sonundan, Sağ her yerden sonraki bölüme geçer
    await page.route(/get_vod_info/, (route) => route.fulfill({ status: 500 }));
    await key("ok");
    await write("e");
    await key("done");
    await sees("Kanallar");
    assert.deepEqual(await sections(), ["Kanallar", "Filmler", "Diziler"]);
    assert.doesNotMatch(await text(), /Gece Denemesi|Gece Filmi/); // gizli raf ve kategori
    await focused("Deneme Kanalı");
    await shot("55-arama-hepsi");
    await key("right");
    await focused("Yaşayan");
    await key("right");
    await focused("Yaşayan");
    await key("up");
    await focused("Deneme Kanalı");
    for (let i = 0; i < 4; i++) await key("down");
    await focused("Yaşayan");
    await key("down");
    await focused("Köy Günlükleri");
    await key("down"); // uçta durur
    await focused("Köy Günlükleri");
    await key("up");
    await key("up");
    await key("ok");
    await page.waitForFunction(() => document.body.classList.contains("oynuyor"));
    await key("back");
    await sees("Kanallar");
    await key("back");
    await homeReady(one);
    assert.equal(await tv(() => window.tv.state), "NONE");
    assert.doesNotMatch(await text(), SECRET);
    await one.close();
  }

  /** 20.000 kanal, 4.000 film, 2.000 dizide arama. */
  async function bigTitles() {
    const one = await atHome("buyuk-arsiv");
    const { page, key, focused } = one;
    await archived(one);
    await key("blue");
    await focused("ara");
    for (const [query, first] of [["uydurma film 77", "Uydurma Film 77"], ["uydurma", "Uydurma Kanal 0"], ["dizi 1999", "Uydurma Dizi 1999"]]) {
      const started = Date.now();
      await page.evaluate((text) => { document.activeElement.value = text; document.activeElement.dispatchEvent(new Event("input")); }, query);
      await page.waitForFunction((name) => document.querySelector(".sonuclar .ad, .sonuclar .afis")?.textContent.startsWith(name), first, { polling: 20 });
      const ms = Date.now() - started - 200;
      assert.ok(ms < 300, `arama ${ms} ms sürdü`);
    }
    assert.ok((await page.locator(".sonuclar .afis").count()) <= 24);
    await one.close();
  }

  /** 20.000 kanalda arama. */
  async function bigSearch() {
    const one = await linked("buyuk");
    const { page, key, focused } = one;
    await focused("1 Uydurma Kanal 0");
    await key("blue");
    await focused("ara");
    // Saat gerçekten akar; 200 ms yazma beklemesi süreye girer
    for (const [query, first] of [["199", "199"], ["uydurma kanal 77", "Uydurma Kanal 77"]]) {
      const started = Date.now();
      await page.evaluate((text) => { document.activeElement.value = text; document.activeElement.dispatchEvent(new Event("input")); }, query);
      await page.waitForFunction((name) => document.querySelector(".sonuclar .ad")?.textContent.includes(name), first, { polling: 20 });
      const ms = Date.now() - started - 200;
      assert.ok(ms < 300, `arama ${ms} ms sürdü`);
    }
    await key("done");
    for (let i = 0; i < 40; i++) await key("previous");
    await focused("Büyük Kategori");
    const last = await page.evaluate(() => document.querySelector(".sonuclar .odak .ad").textContent);
    assert.ok(last.includes("77"), last);
    assert.ok((await page.locator(".sonuclar .kanal").count()) <= 12);
    await one.close();
  }

  /** CH ve sayılarla kanal değiştirme. */
  async function zapping() {
    const one = await linked("buyuk");
    const { page, key, sees, focused, tv, playing, later, text, shot } = one;
    const opened = () => tv(() => window.tv.opened.map((url) => Number(/(\d+)\.m3u8$/.exec(url)[1])));
    // Listede CH bir sayfa götürür: 200 kategorinin her biri 100 kanal
    await focused("1 Uydurma Kanal 0");
    await key("previous");
    await focused("1601 Uydurma Kanal 1600");
    await key("next");
    await focused("1 Uydurma Kanal 0");
    await key("5"); // listede sayı bir şey yapmaz
    await focused("1 Uydurma Kanal 0");

    await key("ok");
    await playing("/1.m3u8");
    // Basılı tutulan CH: arada hiçbir bağlantı açılmaz
    const during = await tv(() => {
      const press = (repeat) => document.body.dispatchEvent(new KeyboardEvent("keydown", { keyCode: 427, repeat, bubbles: true, cancelable: true }));
      return Array.from({ length: 10 }, (_, i) => {
        press(i > 0);
        return [document.getElementById("app").innerText.replace(/\s+/g, " ").trim(), window.tv.opened.length, window.tv.state];
      });
    });
    await shot("14-ch", 0);
    assert.deepEqual([during[0], during.at(-1)], [["201 Uydurma Kanal 200 ğüşıöç HD", 1, "PLAYING"], ["2001 Uydurma Kanal 2000 ğüşıöç HD", 1, "PLAYING"]]);
    assert.ok(during.every(([, count]) => count === 1));
    await playing("/2001.m3u8");
    await page.waitForFunction(() => document.body.classList.contains("oynuyor"));
    assert.deepEqual(await opened(), [1, 2001]);
    await key("previous");
    await key("next"); // oynayan kanala dönüldü: yeniden açılmaz
    await later(350);
    assert.deepEqual([await opened(), (await text()).trim()], [[1, 2001], ""]);

    // Numara: kategoride olmayan kanal da açılır
    await key("4");
    await key("1");
    await sees("Uydurma Kanal 40");
    await later(1_500);
    await playing("/41.m3u8");
    // Kanal açık kategoride yoksa CH ilk kanala gider
    await key("next");
    await sees("Uydurma Kanal 0");
    await key("back"); // bekleyen bırakılır, oynatıcıda kalınır
    await later(1_000);
    assert.deepEqual([await opened(), (await text()).trim()], [[1, 2001, 41], ""]);
    for (const digit of "99999") await key(digit);
    await later(1_500);
    await sees("Bu numarada kanal yok");
    await shot("15-numara-yok");
    await later(2_000);
    assert.deepEqual([await opened(), await tv(() => window.tv.state), (await text()).trim()], [[1, 2001, 41], "PLAYING", ""]);

    // Bekleyen seçim, oynatıcıdan çıkınca da Ana Ekran'da da açılmaz
    await key("next");
    await key("back");
    await key("back");
    await focused("1 Uydurma Kanal 0");
    await later(1_000);
    await key("ok");
    await playing("/1.m3u8");
    const count = (await opened()).length;
    await key("next");
    await hide(tv, true);
    await later(1_000);
    assert.deepEqual([(await opened()).length, await tv(() => window.tv.state)], [count, "NONE"]);
    await hide(tv, false);
    await playing("/1.m3u8");

    // Duran yayından da CH ile çıkılır
    await tv(() => { window.tv.refuse = "/live/"; });
    await key("next");
    await sees("InvalidAccessError");
    await tv(() => { window.tv.refuse = undefined; });
    await key("next");
    await sees("Uydurma Kanal 400");
    assert.doesNotMatch(await text(), /InvalidAccessError/);
    await later(350);
    await playing("/401.m3u8");
    await one.close();
  }

  /** Renkli ve CH tuşu olmayan kumanda: uygulama açılır, kalan tuşlar çalışır. */
  async function plainRemote() {
    const one = await linked("kullanici", (page) => page.addInitScript(() => { window.olmayanTuslar = ["ChannelUp", "ColorF0Red", "ColorF1Green", "ColorF2Yellow", "ColorF3Blue"]; }));
    assert.deepEqual(await one.tv(() => Object.keys(window.tv.keys)), ["48", "49", "50", "51", "52", "53", "54", "55", "56", "57", "428", "458"]);
    await one.key("down");
    await one.focused("Deneme Kanalı");
    assert.equal(await one.page.locator(".ipucu").count(), 0);
    await one.close();
  }

  /** İnternet kesilir ve gelir; beklerken vazgeçilen yayın sonradan açılmaz. */
  async function brokenNet() {
    const one = await linked("kullanici");
    const { page, key, sees, focused, tv, playing, later, shot } = one;
    const opened = () => tv(() => window.tv.opened.length);
    const offline = "İnternet bağlantısı yok, gelince açılacak";
    await focused("TRT 1");
    await key("ok");
    await playing("/1.m3u8");
    await tv(() => { window.tv.online = false; window.tv.cut(); });
    await sees(offline);
    await shot("13-internet-yok");
    assert.equal(await tv(() => window.tv.saver.at(-1)), 1);
    await later(60_000);
    assert.equal(await opened(), 1);
    await tv(() => { window.tv.online = true; });
    await playing("/1.m3u8");
    assert.deepEqual([await opened(), await tv(() => window.tv.saver.at(-1))], [2, 0]);

    // Ağ geçidi var ama ne sağlayıcı ne sunucu yanıt veriyor
    await page.route(`${SITE}/tv/yokla`, (route) => route.abort());
    await tv(() => { window.tv.refuse = "/live/"; window.tv.cut(); });
    await sees(offline);
    await page.unrouteAll();
    await tv(() => { window.tv.refuse = undefined; });
    await later(15_000);
    await playing("/1.m3u8");

    // Sunucu hata verse de internet vardır: beklenmez, aralıklarla denenir
    await later(61_000);
    await page.route(`${SITE}/tv/yokla`, (route) => route.fulfill({ status: 503, headers: { "access-control-allow-origin": "*" } }));
    await tv(() => { window.tv.refuse = "/live/"; window.tv.cut(); });
    await page.waitForTimeout(300);
    assert.doesNotMatch(await one.text(), /İnternet/);
    await tv(() => { window.tv.refuse = undefined; });
    await later(2_000);
    await playing("/1.m3u8");
    await page.unrouteAll();

    // Beklerken Geri
    await tv(() => { window.tv.online = false; window.tv.cut(); });
    await sees(offline);
    await key("back");
    await focused("TRT 1");
    assert.doesNotMatch(await one.text(), /İnternet/);
    let count = await opened();
    await tv(() => { window.tv.online = true; });
    for (let i = 0; i < 3; i++) await later(15_000);
    await page.waitForTimeout(200);
    assert.deepEqual([await opened(), await tv(() => window.tv.state)], [count, "NONE"]);

    // Beklerken Ana Ekran: uzaktayken açılmaz, dönünce açılır
    await key("ok");
    await playing("/1.m3u8");
    await tv(() => { window.tv.online = false; window.tv.cut(); });
    await sees(offline);
    await hide(tv, true);
    count = await opened();
    await tv(() => { window.tv.online = true; });
    for (let i = 0; i < 3; i++) await later(15_000);
    await page.waitForTimeout(200);
    assert.equal(await opened(), count);
    await hide(tv, false);
    await playing("/1.m3u8");

    // Kısa duraklama söylenir, yayın yeniden açılmaz
    count = await opened();
    await tv(() => window.tv.stall(2_500));
    await sees("Yükleniyor");
    await page.waitForFunction(() => !document.getElementById("app").innerText.includes("Yükleniyor"));
    assert.equal(await opened(), count);
    await one.close();
  }

  /** Hesap alındı ama sunucuya "aldım" denemeden uygulama kapandı. */
  async function lostAnswer() {
    const before = (await mobile.tvs()).length;
    const one = await newTv();
    const { page } = one;
    await page.route(`${SITE}/tv/esles`, (route) => (route.request().method() === "DELETE" ? route.abort() : route.continue()));
    await one.open();
    await one.approve("kullanici");
    await toLive(one);
    await one.focused("TRT 1");
    assert.equal((await mobile.tvs()).length, before);
    await page.unrouteAll();
    await one.open();
    await toLive(one);
    await one.focused("TRT 1");
    for (let i = 0; i < 40 && (await mobile.tvs()).length === before; i++) await page.waitForTimeout(50);
    assert.equal((await mobile.tvs()).length, before + 1);
    await one.close();
  }

  /** Ağ sonradan gelir; yalnızca yedek bağlanır; kumandayla girilir. */
  async function otherWays() {
    const one = await newTv();
    const { page, later, key, sees, focused, shot } = one;
    await page.route(`${SITE}/**`, (route) => route.abort());
    await one.open();
    await sees("Sunucuya ulaşılamıyor, yeniden deneniyor");
    await focused("Kumandayla gir");
    await page.unrouteAll();
    await later(5_000);
    const code = await one.code();
    await mobile.backupOnly(code);
    await later(3_000);
    await sees("Yalnızca yedek bağlandı. Hesabı göndermek için bu kodu kullanın");
    assert.notEqual(await one.code(), code);

    await key("ok");
    await focused("Hesap türü");
    await key("down");
    await key("ok"); // alan açılır
    const write = async (value) => page.evaluate((text) => { document.activeElement.value = text; }, value);
    assert.equal(await page.evaluate(() => document.activeElement.tagName), "INPUT");
    await write(PANEL);
    await key("done");
    await focused("Kullanıcı adı");
    await key("ok");
    await key("cancel"); // vazgeçince aynı alanda kalır
    await focused("Kullanıcı adı");
    await key("down");
    await key("down");
    await key("down");
    await focused("Bağlan");
    await key("ok");
    await sees("Bütün alanları doldurun", { secret: true });
    await key("up");
    await key("up");
    await key("up");
    await key("ok");
    await write("kullanici");
    await key("done");
    await focused("Şifre");
    await key("ok");
    await write("parola");
    assert.equal(await page.evaluate(() => document.activeElement.type), "password");
    // Kumandanın sayıları yazı alanına gider
    assert.ok(await page.evaluate(() => document.activeElement.dispatchEvent(new KeyboardEvent("keydown", { keyCode: 53, bubbles: true, cancelable: true }))));
    await key("done");
    await shot("8-kumandayla");
    await key("down");
    await key("ok");
    await toLive(one);
    await focused("TRT 1");

    // Başka hesap: vazgeçilince eskisi durur
    await page.route(`${PANEL}/player_api.php*`, (route) => route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ user_info: { auth: 0 } }) }));
    await later(12 * 3_600_000);
    await sees("Kullanıcı adı ya da şifre yanlış");
    await focused("TRT 1");
    await key("up");
    await focused("Yeniden dene");
    await shot("9-sorun");
    await key("right");
    await focused("Hesabı değiştir");
    await key("ok");
    await one.code();
    await key("back");
    await focused("Hesabı değiştir");
    await key("down");
    await focused("TRT 1");
    await one.close();
  }

  /** İlk bağlantı başarısız: hesap durur, nedeni yazar. */
  async function firstFailure() {
    const one = await newTv();
    const { page, key, sees, focused, shot } = one;
    await one.open();
    await one.approve("suresi-dolmus");
    await sees("Hesabın süresi dolmuş");
    await focused("Yeniden dene");
    await shot("10-ilk-sorun");
    await one.open();
    await sees("Hesabın süresi dolmuş");
    await key("right");
    await key("ok");
    await one.approve("html");
    await toLive(one);
    await sees("<img src=x onerror=window.bozuldu=1>");
    assert.deepEqual(await page.evaluate(() => [document.querySelectorAll("img").length, window.bozuldu]), [0, undefined]);
    await one.close();
  }

  /** Uzun liste ve yenilenince kaybolan kanal. */
  async function bigList() {
    // Yetişkin işaretli tek kanal bütün kategoriyi gizletir; 20.000 kanalın hepsi görünsün.
    const one = await linked("tek-kategori", (page) => page.route(/get_live_streams/, async (route) => {
      const streams = await (await route.fetch()).json();
      await route.fulfill({ json: streams.map((stream) => ({ ...stream, is_adult: "0" })) });
    }));
    const { page, key, focused, shot } = one;
    await focused("1 Uydurma Kanal 0");
    for (let i = 1; i <= 200; i++) {
      await key("down", i > 1);
      if (i % 10 === 0) await focused(`${i + 1} Uydurma Kanal ${i}`);
    }
    assert.ok((await page.locator(".kanal").count()) <= 20);
    await new Promise((resolve) => setTimeout(resolve, 250)); // kayma 140 ms sürer
    const box = await page.locator(".kanal.odak").boundingBox();
    assert.ok(box.y >= 170 && box.y + box.height <= 952, `odak ekran dışında: ${JSON.stringify(box)}`);
    await shot("11-uzun-liste");
    await one.close();
  }

  /** TV uyanınca ağ geç gelir: vazgeçilen yayın başlamaz, liste kendiliğinden düzelir. */
  async function lateNetwork() {
    const one = await linked("kullanici");
    const { page, key, sees, focused, tv, playing, text } = one;
    await key("ok");
    await playing("/1.m3u8");
    await hide(tv, true);
    await tv(() => { window.tv.online = false; });
    await hide(tv, false);
    await sees("İnternet bağlantısı yok, gelince açılacak");
    await key("back");
    await focused("TRT 1");
    await tv(() => { window.tv.online = true; });
    await page.waitForTimeout(600);
    assert.deepEqual(await tv(() => [window.tv.state, window.tv.opened.length]), ["NONE", 1]);

    await page.route(`${PANEL}/**`, (route) => route.abort());
    await one.open();
    await sees("Sağlayıcı yanıt vermiyor. Son liste:");
    await toLive(one);
    await page.waitForTimeout(300); // logolar da istenmiş ve gelmemiş olsun
    await focused("TRT 1");
    await page.unrouteAll();
    await one.later(60_000);
    for (let i = 0; i < 40 && (await text()).includes("yanıt vermiyor"); i++) await page.waitForTimeout(50);
    assert.doesNotMatch(await text(), /yanıt vermiyor/);
    await focused("TRT 1");
    await page.waitForSelector(".kanal canvas"); // ağsız açılışta gelmeyen logolar da gelir
    await one.close();
  }

  /** Logolar yavaş gelirken gezinilir: hiçbir satır logosuz kalmaz. */
  async function slowLogos() {
    const one = await linked("buyuk", async (page) => {
      // Her kanalın logosu ayrı adrestedir
      await page.route(/get_live_streams/, async (route) => {
        const streams = await (await route.fetch()).json();
        await route.fulfill({ json: streams.map((stream) => ({ ...stream, stream_icon: `${stream.stream_icon}?n=${stream.stream_id}` })) });
      });
      await page.route(/\/logo\//, async (route) => {
        await new Promise((resolve) => setTimeout(resolve, 250));
        await route.continue();
      });
    });
    await one.page.waitForTimeout(300); // ilk dört logo iner, ötekiler sırada
    await one.key("down");
    await one.page.waitForFunction(() => [...document.querySelectorAll(".kanal")].every((row) => row.querySelector("canvas")));
    await one.close();
  }

  /** Listesi olan hesaptan ötekine geçiş; eskisinin geç biten işleri yenisine karışmaz. */
  async function otherAccount() {
    const one = await newTv();
    const { page, key, later, sees, focused, text, tv, playing } = one;
    let deletes = 0;
    /** Kasadaki kayıtların adları. */
    const stored = () => page.evaluate(() => new Promise((resolve) => {
      const opening = indexedDB.open("vitv");
      opening.onsuccess = () => { opening.result.transaction("kayit").objectStore("kayit").getAllKeys().onsuccess = ({ target }) => { opening.result.close(); resolve(target.result); }; };
    }));
    await page.route(`${SITE}/tv/esles`, (route) => (route.request().method() === "DELETE" ? (deletes++, route.abort()) : route.continue()));
    await one.open();
    await one.approve("kullanici");
    await toLive(one);
    await focused("TRT 1");
    await key("ok");
    await playing("/1.m3u8");
    await key("back");
    for (let i = 0; i < 40 && !(await stored()).includes("arsiv"); i++) await page.waitForTimeout(50);
    assert.ok((await stored()).includes("arsiv"));

    // Sağlayıcı yanıt vermezken: düğmeler ve odak yerinde, yenilendiği yazar
    let release;
    const held = new Promise((resolve) => (release = resolve));
    let mode = "kapali";
    await page.route(/player_api\.php\?username=kullanici/, async (route) => {
      if (mode === "kapali") return route.abort();
      await held;
      await route.continue().catch(() => {});
    });
    await later(12 * 3_600_000);
    await sees("Sağlayıcı yanıt vermiyor");
    await key("up");
    await key("right");
    await key("ok");
    const code = await one.code();
    // Yayın arkada sürerken yazı okunur; bekleyen "aldım" ekrandaki kodu silmez
    assert.equal(await tv(() => getComputedStyle(document.querySelector(".eslestirme")).backgroundColor), "rgb(0, 0, 0)");
    const before = deletes;
    await later(30_000);
    await page.waitForTimeout(200);
    assert.deepEqual([deletes, await one.code()], [before, code]);
    await key("back");

    mode = "bekliyor";
    await focused("Hesabı değiştir");
    await key("left");
    await key("ok");
    await sees("Yenileniyor");
    await focused("Yeniden dene");
    await key("right");
    await key("ok");
    let slow = true;
    await page.route(/player_api\.php\?username=html/, (route) => (slow ? undefined : route.continue()));
    await one.approve("html");
    await sees("Bağlanılıyor");
    assert.equal(await tv(() => window.tv.state), "NONE");
    release();
    await page.waitForTimeout(400);
    // Yeni hesap daha bağlanmadan kapanıp açılırsa eski kanallar ve filmler gelmez
    assert.ok(!(await stored()).some((name) => name === "liste" || name === "arsiv"), `${await stored()}`);
    await one.open();
    await sees("Bağlanılıyor");
    assert.doesNotMatch(await text(), /Ulusal/);
    slow = false;
    await one.open();
    await toLive(one);
    await sees("<img src=x");
    assert.doesNotMatch(await text(), /Ulusal/);
    await one.close();
  }

  /** İlk bağlantı uzarken de odak ve çıkış yolu vardır. */
  async function slowStart() {
    const one = await newTv();
    await one.page.route(/player_api/, () => {});
    await one.open();
    await one.approve("kullanici");
    await one.sees("Bağlanılıyor");
    await one.focused("Hesabı değiştir");
    await one.key("ok");
    await one.code();
    await one.close();
  }

  /** TV'nin deposu okunamazsa ekran boş kalmaz. */
  async function brokenStore() {
    const one = await newTv();
    // Depo açılır ama sonraki okumalar hata verir
    await one.page.addInitScript(() => {
      const get = IDBObjectStore.prototype.get;
      let reads = 0;
      IDBObjectStore.prototype.get = function (key) { if (reads++ > 0) throw new Error("depo"); return get.call(this, key); };
    });
    await one.open();
    await one.approve("kullanici");
    await toLive(one);
    await one.focused("TRT 1");
    await one.close();
  }

  /** Ölçüm derlemesi yalnızca sayı verir. */
  async function measures() {
    const one = await newTv(measured);
    await one.open();
    await one.approve("buyuk-arsiv");
    await toLive(one);
    const result = await one.page.evaluate(() => window.olc({ rows: 120, steps: 2, posters: 6 }));
    assert.deepEqual(Object.keys(result).sort(), ["acilisMs", "afisFetch", "afisImg", "afisSayisi", "bosBellekMb", "isikAcik", "isikKapali", "kaydirmaAcik", "kaydirmaKapali"]);
    for (const name of ["isikAcik", "isikKapali", "kaydirmaAcik", "kaydirmaKapali"]) assert.ok(result[name].kareSn > 0 && result[name].enUzunMs > 0, name);
    for (const name of ["kaydirmaAcik", "kaydirmaKapali"]) assert.equal(result[name].satir, 120, `${name}: her basış bir satır götürmeli`);
    assert.equal(result.afisSayisi, 6);
    for (const name of ["afisFetch", "afisImg"]) assert.ok(result[name].ms >= 0 && result[name].acilmayan <= 6, name);
    assert.match(JSON.stringify(result), /^[{}"\w:,.[\]-]+$/);
    assert.doesNotMatch(JSON.stringify(result), SECRET);
    await one.close();
  }

  /** Oynarken tamponu değiştirir, beklemeleri sayar; logoların neden gelmediğini ayırır. */
  async function listening() {
    const one = await newTv(measured);
    const { page, key, tv, playing, focused } = one;
    await one.open();
    await one.approve("kullanici");
    await toLive(one);
    await focused("TRT 1");
    const panel = page.locator(".olcum");
    for (let i = 0; i < 6; i++) await key("right");
    await page.getByText("logo: {kanal:3,adresli:2,gelen:1,http:1,bicim:0,boy:0,dosya:0,ulasilamayan:0}").waitFor();
    await key("ok");
    await playing("/1.m3u8");
    await page.getByText(/Tampon 4 sn · açılış \d+,\d sn · bekleme 0 kez · geride 0,\d sn · ses AACL/).waitFor();
    await tv(() => window.tv.stall(900));
    await page.getByText(/bekleme 1 kez · geride (0,[89]|1,\d) sn/).waitFor();
    await key("up"); // denetimleri açar
    await key("up");
    await page.getByText("Tampon 6 sn").waitFor();
    await playing("/1.m3u8");
    await key("up");
    await key("up");
    await page.getByText("Tampon 10 sn").waitFor();
    await playing("/1.m3u8");
    assert.deepEqual(await tv(() => window.tv.buffers.slice(-2)), [10, 10]);
    assert.doesNotMatch(await panel.innerText(), SECRET);
    await key("back");
    await panel.waitFor({ state: "detached" });
    await one.close();
  }

  async function shrinking() {
    const one = await newTv();
    const { page, later, key, focused } = one;
    await one.open();
    await one.approve("kullanici");
    await toLive(one);
    await focused("TRT 1");
    await key("down");
    await key("down");
    await focused("3 Logosuz Kanal");
    /** Sonraki yenilemede bu kanallar listeden kalkar. */
    const drop = async (...ids) => {
      let asked = false;
      await page.unrouteAll();
      await page.route(/get_live_streams/, async (route) => {
        asked = true;
        const reply = await route.fetch();
        await route.fulfill({ json: (await reply.json()).filter(({ stream_id }) => !ids.includes(stream_id)) });
      });
      // Önceki liste daha kasaya yazılıyorsa o sıradaki yenileme atlanır.
      for (let i = 0; i < 20 && !asked; i++) {
        await later(12 * 3_600_000);
        await page.waitForTimeout(100);
      }
    };
    await drop(3);
    await focused("2 Deneme Kanalı");
    await drop(1, 2, 3);
    await focused("1 ŞİMŞEK SPOR HD");
    await one.close();
  }

  /** Kurulumdan sonra telefondan onaylanınca her şey geri gelir. */
  async function restoring() {
    await mobile.erase();
    const first = await newTv(out, { backup: true });
    await withPosters(first.page);
    await first.open();
    await first.approve("kullanici");
    await archived(first);
    await toLive(first);
    await first.focused("TRT 1");
    await first.key("down");
    await first.key("yellow");
    await setting(first, "Altyazı görünümü");
    await first.key("ok");
    await first.sees("Boyut");
    await first.key("right");
    const [size] = await first.focus();
    await first.key("back");
    await tab(first, "Filmler");
    await first.key("down");
    await first.key("right");
    await first.focused("Köyün Traktörü");
    await first.key("ok");
    await first.focused("Oynat");
    await first.key("ok");
    await filming(first, "/3.mkv");
    await first.key("blue");
    await first.sees("Doldur");
    for (let i = 0; i < 3 && !(await first.focus())[0]?.startsWith("Doldur"); i++) await first.key("down");
    await first.key("ok");
    const shape = await first.tv(() => window.tv.shape);
    assert.match(shape, /FULL_SCREEN/);
    await first.later(5_000);
    await forward(first, 600);
    await first.later(5_000); // denetimler kapanır
    await saved(first, () => first.key("back")); // filmden çıkınca beklemeden gider
    await first.key("back");
    await first.focused("Köyün Traktörü");
    await tab(first, "Ana sayfa");
    await first.focused("Devam et");
    const mark = await place(first);
    assert.match(mark, /kaldı$/);
    await first.close();

    // Yeni kurulum: kayıt yok, yalnızca kod onaylanır
    const one = await newTv(out, { backup: true });
    await withPosters(one.page);
    const writes = [];
    one.page.on("request", (request) => { if (request.method() === "PUT") writes.push(request.url()); });
    await one.open();
    await one.approve("kullanici");
    await homeReady(one);
    await archived(one);
    await one.focused("Devam et");
    assert.equal(writes.length, 0); // dolu yedek geldi, yazacak yeni bir şey yoktu
    assert.equal(await place(one), mark);
    assert.deepEqual((await one.page.evaluate(() => [...document.querySelectorAll(".ana .raf-adi")].map((el) => el.textContent))).slice(0, 2), ["İzlemeye devam et", "Favori kanallar"]);
    await one.key("ok");
    await filming(one, "/3.mkv");
    assert.ok(await one.tv(() => Math.abs(window.tv.seeks.at(-1) - 600_000) < 8_000));
    assert.equal(await one.tv(() => window.tv.shape), shape); // görüntü biçimi yeniden açmadan geçerli
    await one.key("back");
    await one.page.waitForSelector(".ana:not([hidden])");
    await setting(one, "Altyazı görünümü");
    await one.key("ok");
    await one.sees("Boyut");
    assert.deepEqual(await one.focus(), [size]);
    await one.close();
  }
  /** Ana sayfadaki yarım filmin kalan süresi. */
  const place = (one) => one.page.evaluate(() => document.querySelector(".vitrin .ust-not").textContent);
  /** `work` sırasında yedeğe yazılmasını bekler. */
  const saved = async (one, work, part = "profil-") => {
    await Promise.all([one.page.waitForResponse((reply) => reply.request().method() === "PUT" && reply.ok() && reply.url().includes(`/tv/yedek/${part}`)), work()]);
  };

  /** Üst menüden profil ekranını açar. */
  async function toPeople(one) {
    for (let i = 0; i < 20 && !(await one.page.evaluate(() => [...document.querySelectorAll(".menu .odak")].some((el) => el.checkVisibility()))); i++) await one.key("up");
    for (let i = 0; i < 10; i++) await one.key("right");
    await one.focused("Profil: ");
    await one.key("ok");
    await one.sees("Kim izliyor?");
  }
  /** Profil ekranındayken yeni profil ekler. */
  async function addPerson(one, name, colors = 0) {
    for (let i = 0; i < 6; i++) await one.key("right");
    await one.focused("Profil ekle");
    await one.key("ok");
    await one.sees("Yeni profil");
    await one.focused("Ad");
    await one.page.fill(".ekran:not([hidden]) input", name);
    await one.key("down");
    await one.focused("Renk");
    for (let i = 0; i < colors; i++) await one.key("right");
    await one.key("down");
    await one.focused("Kaydet");
    await one.key("ok");
    await one.sees("Kim izliyor?");
  }

  /** Profiller: eklenir, ayrı kayıt tutar, düzenlenir, silinir. */
  async function people() {
    const one = await atHome("kullanici", withPosters);
    const { page, key, sees, focused, tv, playing, text, shot } = one;
    const rows = () => page.evaluate(() => [...document.querySelectorAll(".ana .raf-adi")].map((el) => el.textContent));
    await archived(one);
    await toLive(one);
    await focused("TRT 1");
    await key("yellow");
    await tab(one, "Filmler");
    await key("down");
    await key("ok");
    await focused("Oynat");
    await key("ok");
    await filming(one, ".mp4");
    await forward(one, 600);
    await one.later(5_000);
    await key("back");
    await key("back");
    await tab(one, "Ana sayfa");
    await focused("Devam et");
    assert.deepEqual(await rows(), ["İzlemeye devam et", "Favori kanallar", "Yeni filmler"]);
    await shot("74-menude-profil");

    await toPeople(one);
    await focused("Profil 1");
    await key("back");
    await homeReady(one);
    await toPeople(one);
    await addPerson(one, "<img src=x>", 2);
    await focused("<img src=x>"); // yeni eklenen seçili gelir, ad yalnızca metindir
    assert.equal(await page.evaluate(() => document.querySelectorAll("#app img[src=x]").length), 0);
    await shot("71-kim-izliyor");
    await key("ok");
    await homeReady(one);
    await focused("Ayrıntılar");
    assert.deepEqual(await rows(), ["Yeni filmler"]);
    await toLive(one);
    await focused("TRT 1");
    assert.deepEqual(await favouriteNames(one), []);

    // Yayın arkadayken profil değişince kapanır
    await key("ok");
    await playing("/1.m3u8");
    await one.later(15_000); // izlendi sayılır
    await key("back");
    await toPeople(one);
    await key("left");
    await focused("Profil 1");
    await key("ok");
    await homeReady(one);
    assert.equal(await tv(() => window.tv.state), "NONE");
    await focused("Devam et");
    assert.deepEqual((await rows()).slice(0, 2), ["İzlemeye devam et", "Favori kanallar"]);

    // Yeniden açılınca son profil gelir
    await toPeople(one);
    await key("right");
    await key("ok");
    await homeReady(one);
    await page.waitForTimeout(200);
    await one.open();
    await homeReady(one);
    await focused("İzle"); // bu profilde yalnızca kanal izlenmişti

    // Düzenleme ve silme
    await toPeople(one);
    await key("down");
    await focused("Düzenle");
    await key("ok");
    await sees("Profili düzenle");
    await page.fill(".ekran:not([hidden]) input", "Ayşe");
    await key("down");
    await key("left");
    await shot("72-profil-duzenle");
    await key("down");
    await key("ok");
    await focused("Düzenle");
    await key("up");
    await focused("Ayşe");
    await key("down");
    await key("ok");
    for (let i = 0; i < 4; i++) await key("down");
    await focused("Profili sil");
    await key("ok");
    await sees("Bu profilin favorileri ve kaldığı yerler silinir");
    await focused("Vazgeç");
    await key("ok");
    await focused("Profili sil");
    await key("ok");
    await key("right");
    await key("ok");
    await focused("Profil 1");
    assert.doesNotMatch(await text(), /Ayşe/);
    await key("down");
    await key("ok");
    await sees("Profili düzenle");
    assert.doesNotMatch(await text(), /Profili sil/); // son profil silinemez
    await key("back");
    for (const name of ["İki", "Üç", "Dört", "Beş"]) await addPerson(one, name);
    for (let i = 0; i < 6; i++) await key("right");
    await focused("Beş");
    assert.doesNotMatch(await text(), /Profil ekle/);
    await shot("73-bes-profil");
    await key("back");
    await homeReady(one);
    await focused("Devam et");
    await one.close();
  }

  /** İki TV: açık duran TV ötekinde değişeni dönünce görür; film oynarken gelen yedek bitince uygulanır. */
  async function twoTvs() {
    await mobile.erase();
    const one = await newTv(out, { backup: true });
    await one.open();
    await one.approve("kullanici");
    await homeReady(one);
    const other = await newTv(out, { backup: true });
    await other.open();
    await other.approve("kullanici");
    await toLive(other);
    await other.focused("TRT 1");
    await other.key("yellow");
    await saved(other, () => other.later(30_000));
    await hide(one.tv, true);
    await one.later(10 * 60_000);
    await hide(one.tv, false);
    await one.sees("Favori kanallar");
    await one.close();
    await toPeople(other);
    await addPerson(other, "Ayşe");
    await saved(other, () => other.key("ok"), "ortak");
    await other.close();

    // Sunucu yavaş: ana sayfa yedeksiz açılır, film başlar, yedek o sırada gelir
    const late = await newTv(out, { backup: true });
    let open;
    const gate = new Promise((resolve) => (open = resolve));
    await late.page.route(`${SITE}/tv/yedek/**`, async (route) => {
      await gate;
      await route.continue();
    });
    await late.open();
    await late.approve("kullanici");
    await late.sees("Favorileriniz ve kaldığınız yerler geliyor");
    await late.later(8_000);
    await homeReady(late);
    await archived(late);
    await tab(late, "Filmler");
    await late.key("down");
    await late.key("ok");
    await late.focused("Oynat");
    await late.key("ok");
    await filming(late, ".mp4");
    open();
    await late.page.waitForTimeout(300);
    await forward(late, 600);
    await late.later(5_000);
    assert.equal(await late.tv(() => window.tv.state), "PLAYING");
    await late.key("back");
    await late.key("back");
    await tab(late, "Ana sayfa");
    await late.focused("Devam et"); // kalınan yer kaybolmadı
    await toPeople(late);
    await late.sees("Ayşe");
    await late.close();
  }

  /** Kasadaki profillerin kategori seçimini değiştirir ve uygulamayı yeniden açar. `choices`: profilin adı ve ayarları. */
  async function choosing(one, choices) {
    await one.page.waitForTimeout(200); // süren kayıtlar bitsin
    await one.page.evaluate(async (all) => {
      const wait = (request) => new Promise((resolve, reject) => { request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error); });
      const database = await wait(indexedDB.open("vitv"));
      const store = () => database.transaction("kayit", "readwrite").objectStore("kayit");
      const key = await wait(store().get("anahtar"));
      const how = (iv, name) => ({ name: "AES-GCM", iv, additionalData: new TextEncoder().encode(name) });
      const read = async (name) => { const { iv, data } = await wait(store().get(name)); return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt(how(iv, name), key, data))); };
      const [shared, parts] = [await read("ortak"), await read("profiller")];
      for (const { id, name, gone } of shared.profiles) {
        if (gone || !all[name]) continue;
        parts[id] = { ...parts[id], prefs: { ...parts[id].prefs, ...Object.fromEntries(Object.entries(all[name]).map(([pref, value]) => [pref, { value, at: Date.now() }])) } };
      }
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const data = await crypto.subtle.encrypt(how(iv, "profiller"), key, new TextEncoder().encode(JSON.stringify(parts)));
      await wait(store().put({ iv, data }, "profiller"));
      database.close();
    }, choices);
    await one.open();
  }
  const hiding = (...groups) => Object.fromEntries(groups.map(([name, kind]) => [`hide-${refId(name, kind)}`, true]));
  const groupNames = (one) => one.page.evaluate(() => [...document.querySelectorAll(".kategoriler .kategori")].map((el) => el.textContent));
  const shelfNames = (one) => one.page.evaluate(() => [...document.querySelectorAll(".raf-ekrani:not(.ana):not([hidden]) .raf-adi")].map((el) => el.textContent));

  /** Her profil kendi kategorilerini görür; hepsi gizliyken ekranlar boş kalmaz. */
  async function ownCategories() {
    const one = await atHome("kullanici", withPosters);
    const { page, key, sees, focused, later, text, shot } = one;
    const ALWAYS = ["Favoriler", "Son izlenenler"];
    const fresh = () => page.evaluate(() => [...document.querySelectorAll(".ana .raf")].filter((el) => el.querySelector(".raf-adi").textContent === "Yeni filmler").flatMap((el) => [...el.querySelectorAll(".afis")].map((card) => card.getAttribute("aria-label") ?? card.innerText.trim())).join("|"));
    const find = async (query) => {
      await tab(one, "Ara");
      await focused("ara");
      await page.evaluate((value) => { document.activeElement.value = value; document.activeElement.dispatchEvent(new Event("input")); }, query);
      await later(200);
    };
    await archived(one);
    await toLive(one);
    await focused("TRT 1");
    await key("yellow");
    await tab(one, "Ana sayfa");
    await toPeople(one);
    await addPerson(one, "Ayşe");
    await choosing(one, { "Profil 1": hiding(["Ulusal Kanallar"], ["Klasikler", "movie"]), Ayşe: { ...hiding(["Spor"], ["Yerli", "movie"]), "sort-live": "name" } });

    // Birinci profil: gizlenen yalnızca listelerden kalkar, favorisi durur
    await homeReady(one);
    await sees("Favori kanallar");
    assert.doesNotMatch(await fresh(), /Yaşayan/);
    await toLive(one);
    await focused("1 TRT 1"); // favorilerde açılır
    assert.deepEqual(await groupNames(one), [...ALWAYS, "Spor", "Haber", "Çocuk & Aile"]);
    await tab(one, "Filmler");
    await focused("Yılsız Film");
    assert.deepEqual(await shelfNames(one), ["Yerli"]);
    await find("trt");
    await sees("Bulunamadı");
    await key("cancel");
    await find("yaşayan");
    await sees("Bulunamadı");
    await key("cancel");

    // Öteki profile geçilince her ekran hemen uyar
    await tab(one, "Ana sayfa");
    await toPeople(one);
    await key("right");
    await focused("Ayşe");
    await key("ok");
    await homeReady(one);
    assert.doesNotMatch(await fresh(), /Yılsız|Traktörü/);
    assert.match(await fresh(), /Yaşayan/);
    await toLive(one);
    await focused("6 Çizgi Kuşağı");
    assert.deepEqual(await groupNames(one), [...ALWAYS, "Çocuk & Aile", "Haber", "Ulusal Kanallar"]);
    await tab(one, "Filmler");
    assert.deepEqual(await shelfNames(one), ["Klasikler"]);
    await find("trt");
    await sees("TRT 1");
    await key("cancel");

    // Hepsi gizli: neden boş olduğu ve nereden açılacağı yazar
    await tab(one, "Ana sayfa");
    await choosing(one, { "Profil 1": hiding(["Spor"], ["Haber"], ["Çocuk & Aile"], ["Yerli", "movie"]), Ayşe: hiding(["Haber"], ["Ulusal Kanallar"], ["Çocuk & Aile"], ["Klasikler", "movie"], ["Yerli", "series"]) });
    await homeReady(one);
    await focused("Kategorileri aç");
    await sees("Bütün kategoriler gizli");
    assert.match(await text(), /Canlı TV\s+Filmler\s+Diziler/);
    await shot("80-ana-sayfa-hepsi-gizli");
    await tab(one, "Canlı TV");
    await focused("Kategorileri aç");
    await sees("Bütün kategoriler gizli");
    assert.deepEqual(await groupNames(one), ALWAYS);
    assert.equal(await page.evaluate(() => document.querySelector(".canli .ilerleme").checkVisibility()), false); // programı olan kanal yok
    await shot("81-canli-hepsi-gizli");
    await key("down");
    await focused("Favoriler");
    await key("down");
    await focused("Son izlenenler");
    for (const name of ["Filmler", "Diziler"]) {
      await tab(one, name);
      await focused("Kategorileri aç");
      await sees("Bütün kategoriler gizli");
      await shot("82-filmler-hepsi-gizli");
    }
    await key("ok");
    await focused("Bölüm Diziler");
    await key("back");

    // Favorisi olan profilde favoriler yine açılır
    await toPeople(one);
    await key("left");
    await key("ok");
    await homeReady(one);
    await sees("Favori kanallar");
    await tab(one, "Canlı TV");
    await focused("1 TRT 1");
    await sees("Bütün kategoriler gizli");
    await one.close();
  }

  const undoShown = (one) => one.page.evaluate(() => [...document.querySelectorAll(".geri-al")].some((el) => el.checkVisibility()));
  const hints = (one) => one.page.evaluate(() => [...document.querySelectorAll(".ipucu")].filter((el) => el.checkVisibility()).map((el) => el.innerText.trim()));

  /** Kırmızı tuş kategoriyi gizler; "Geri al" 8 saniye bekler. */
  async function hidingByKey() {
    const one = await atHome("kullanici", withPosters);
    const { page, key, sees, focused, later, text, shot, tv, playing } = one;
    await archived(one);
    await toLive(one);
    await focused("TRT 1");
    assert.deepEqual(await hints(one), ["Gizle", "Sırala", "Favori", "Ara"]);
    await key("down");
    await focused("2 Deneme Kanalı");
    await key("red");
    await sees("“Ulusal Kanallar” gizlendi");
    await focused("Geri al");
    assert.deepEqual(await groupNames(one), ["Favoriler", "Son izlenenler", "Spor", "Haber", "Çocuk & Aile"]);
    await shot("83-geri-al");
    await key("ok");
    await focused("2 Deneme Kanalı");
    assert.equal((await groupNames(one))[2], "Ulusal Kanallar");
    // Yön tuşu hem kapatır hem iner
    await key("red");
    await key("down");
    await focused("8 Spor Yedek");
    assert.equal(await undoShown(one), false);
    // Kendiliğinden kapanınca odak listededir
    await key("red");
    await focused("Geri al");
    await later(7_000);
    await focused("Geri al");
    await later(1_000);
    await focused("5 Haber Denemesi");
    assert.equal(await undoShown(one), false);
    // Geri de kapatır ve olağan işini yapar
    await key("left");
    await focused("Haber");
    await key("red");
    await focused("Geri al");
    await key("back");
    await homeReady(one);
    await toLive(one);
    await focused("Çocuk & Aile");
    // Sonuncusu da gizlenir
    await key("red");
    await focused("Geri al");
    await key("up");
    await focused("Kategorileri aç");
    await sees("Bütün kategoriler gizli");
    await key("down");
    await focused("Favoriler");
    await key("red"); // gizlenecek bir şey değildir
    await focused("Favoriler");
    assert.equal(await undoShown(one), false);

    // Raflar
    await tab(one, "Filmler");
    await focused("Yaşayan Ölülerin Gecesi (1968) [Altyazılı]");
    assert.deepEqual(await hints(one), ["Gizle", "Sırala", "Favori", "Ara"]);
    await key("right");
    await focused("[TR Dublaj]");
    await shot("84-raf-ipuclari");
    await key("red");
    await sees("“Klasikler” gizlendi");
    await focused("Geri al");
    assert.deepEqual(await shelfNames(one), ["Yerli"]);
    await shot("85-raf-geri-al");
    await key("ok");
    await focused("[TR Dublaj]");
    await key("yellow");
    await key("up");
    assert.match(await header(one), /Favoriler$/);
    await key("red");
    assert.equal(await undoShown(one), false);
    await key("down");
    await key("down");
    await focused("Yılsız Film");
    await key("red"); // son raf: bir öncekine geçilir
    await key("left");
    assert.match(await header(one), /Klasikler$/);
    assert.deepEqual(await shelfNames(one), ["Favoriler", "Klasikler"]);

    // Yeniden açılınca da gizlidir
    await page.waitForTimeout(200);
    await one.open();
    await homeReady(one);
    await tab(one, "Canlı TV");
    await focused("Kategorileri aç");
    assert.doesNotMatch(await text(), /Ulusal|Haber/);
    await one.close();
  }

  /** Yayın arkadayken kendi kategorisi gizlenir: yayın sürer, CH ve liste çalışır. */
  async function hidingPlayed() {
    const one = await linked("kullanici");
    const { page, key, focused, later, tv, playing } = one;
    const opened = () => tv(() => window.tv.opened.length);
    await focused("TRT 1");
    await key("yellow");
    await key("ok");
    await playing("/1.m3u8");
    await page.waitForFunction(() => document.body.classList.contains("oynuyor"));
    await key("left");
    await focused("1 TRT 1");
    await key("red");
    await focused("Geri al");
    await key("back");
    await page.waitForFunction(() => document.getElementById("app").innerText.trim() === "");
    assert.deepEqual([await tv(() => window.tv.state), await opened()], ["PLAYING", 1]);
    await key("list");
    await focused("4 ŞİMŞEK SPOR HD");
    await key("back");
    await key("next");
    await later(350);
    await playing("/4.m3u8");
    // Gizli kategorideki tek favori izlenirken çıkarılır: CH'nin ilerleyeceği bir liste yine vardır
    await key("1");
    await later(1_500);
    await playing("/1.m3u8");
    await page.waitForFunction(() => document.body.classList.contains("oynuyor"));
    await key("left");
    await key("left");
    for (let i = 0; i < 6 && !(await one.focus())[0]?.startsWith("Favoriler"); i++) await key("up");
    await key("right");
    await focused("1 TRT 1");
    await key("back");
    await key("yellow");
    await key("next");
    await later(350);
    await playing("/4.m3u8");
    await one.close();
  }

  /** Yeşil tuş kategorileri sıralar. */
  async function sortingByKey() {
    const one = await atHome("kullanici", withPosters);
    const { key, sees, focused, text, shot } = one;
    const order = async () => (await groupNames(one)).slice(2).join(" ");
    const GIVEN = "Ulusal Kanallar Spor Haber Çocuk & Aile";
    await archived(one);
    await toLive(one);
    await focused("TRT 1");
    await key("green");
    await focused("Sağlayıcının sırası");
    await sees("“Ulusal Kanallar” aşağı taşı");
    assert.doesNotMatch(await text(), /Elle/);
    await shot("86-sirala");
    // En baştaki yukarı taşınamaz; sıra da "Elle"ye dönmez
    await key("down");
    await key("down");
    await focused("“Ulusal Kanallar” yukarı taşı");
    await key("ok");
    assert.doesNotMatch(await text(), /Elle/);
    await key("up");
    await key("up");
    await key("down");
    await focused("Ada göre");
    await key("ok");
    await focused("1 TRT 1"); // kategori ve kanal yerinde
    assert.equal(await order(), "Çocuk & Aile Haber Spor Ulusal Kanallar");
    // Taşırken liste açık kalır, sıra hemen değişir
    await key("green");
    await focused("Ada göre");
    await key("down");
    await focused("“Ulusal Kanallar” yukarı taşı");
    await key("ok");
    await focused("“Ulusal Kanallar” yukarı taşı");
    assert.equal(await order(), "Çocuk & Aile Haber Ulusal Kanallar Spor");
    await key("ok");
    await key("ok");
    await key("ok"); // en başta; fazlası bir şey yapmaz
    assert.equal(await order(), "Ulusal Kanallar Çocuk & Aile Haber Spor");
    await key("down");
    await focused("aşağı taşı");
    await key("ok");
    assert.equal(await order(), "Çocuk & Aile Ulusal Kanallar Haber Spor");
    await key("back");
    await focused("1 TRT 1");
    // Kip değişince elle dizilen sıra silinmez
    await key("green");
    await focused("Elle");
    await key("up");
    await key("up");
    await key("ok");
    assert.equal(await order(), GIVEN);
    await key("green");
    await key("down");
    await key("down");
    await focused("Elle");
    await key("ok");
    assert.equal(await order(), "Çocuk & Aile Ulusal Kanallar Haber Spor");
    // Favorilerde taşınacak bir şey yoktur
    await key("left");
    for (let i = 0; i < 5 && !(await one.focus())[0]?.startsWith("Favoriler"); i++) await key("up");
    await key("green");
    await focused("Elle");
    assert.doesNotMatch(await text(), /taşı/);
    await key("down");
    await focused("Bütün kategoriler");
    await key("back");
    await focused("Favoriler");

    // Raflar
    await tab(one, "Filmler");
    await focused("Yaşayan");
    await key("green");
    await key("down");
    await key("down");
    await key("down");
    await focused("“Klasikler” aşağı taşı");
    await shot("87-raf-sirala");
    await key("ok");
    await focused("“Klasikler” aşağı taşı");
    assert.deepEqual(await shelfNames(one), ["Yerli", "Klasikler"]);
    await key("back");
    await focused("Yaşayan");
    assert.match(await header(one), /Klasikler$/);
    await one.close();
  }

  /** Kategori ekranının satırları: adı, sağında yazan ve soluk olup olmadığı. */
  const groupRows = (one) => one.page.evaluate(() => [...document.querySelectorAll(".kategori-ekrani .ayar")].map((el) => `${el.querySelector(".ad").textContent}: ${el.querySelector(".ayar-degeri")?.textContent ?? ""}${el.classList.contains("gizli") ? " (soluk)" : ""}`));
  /** Açık listede `name` satırına iner ya da çıkar. */
  async function seek(one, name, way = "down") {
    for (let i = 0; i < 30 && !(await one.focus())[0]?.startsWith(name); i++) await one.key(way);
    await one.focused(name);
  }

  /** Ayarlar > Kategoriler; yalnızca yön tuşları, OK ve Geri ile. */
  async function groupSettings() {
    const one = await atHome("kullanici", withPosters);
    const { page, key, sees, focused, text, shot } = one;
    const order = async () => (await groupNames(one)).slice(2).join(" ");
    await archived(one);
    await setting(one, "Kategoriler");
    await key("ok");
    await focused("Bölüm Canlı TV");
    assert.deepEqual(await groupRows(one), ["Bölüm: Canlı TV", "Yetişkin kategorilerini göster: Kapalı", "Sıra: Sağlayıcının sırası", "Hepsini gizle: ", "Hepsini göster: ", "Ulusal Kanallar: 3 kanal", "Spor: 2 kanal", "Haber: 1 kanal", "Çocuk & Aile: 1 kanal"]);
    await shot("90-kategoriler");
    await key("right");
    await focused("Bölüm Filmler");
    assert.deepEqual((await groupRows(one)).slice(5), ["Klasikler: 2 film", "Yerli: 2 film"]);
    await key("right");
    await focused("Bölüm Diziler");
    await key("right");
    await focused("Bölüm Canlı TV");

    // Hepsini gizle tek tuşla geri alınır; önceden gizlenen gizli kalır
    await seek(one, "Spor");
    await key("right");
    await seek(one, "Hepsini gizle", "up");
    await key("ok");
    await sees("3 kategori gizlendi");
    await focused("Geri al");
    await shot("98-hepsini-geri-al");
    await key("ok");
    await focused("Hepsini gizle");
    const hiddenNow = async () => (await groupRows(one)).filter((row) => row.includes("Gizli")).map((row) => row.split(":")[0]);
    assert.deepEqual(await hiddenNow(), ["Spor"]);
    await key("down");
    await focused("Hepsini göster");
    await key("ok");
    await sees("1 kategori yeniden görünüyor");
    await key("ok");
    assert.deepEqual(await hiddenNow(), ["Spor"]);
    // Değişecek bir şey yoksa şerit de çıkmaz
    await key("ok");
    await key("up");
    await key("down");
    await key("ok");
    assert.equal(await undoShown(one), false);

    // Hepsini gizle, sonra ikisini aç
    await seek(one, "Hepsini gizle", "up");
    await key("ok");
    assert.deepEqual((await groupRows(one)).slice(5), ["Ulusal Kanallar: Gizli · 3 kanal (soluk)", "Spor: Gizli · 2 kanal (soluk)", "Haber: Gizli · 1 kanal (soluk)", "Çocuk & Aile: Gizli · 1 kanal (soluk)"]);
    await seek(one, "Spor");
    await sees("Sağ ya da Sol ile yeniden görünür");
    await key("right");
    await focused("Spor 2 kanal");
    await seek(one, "Haber");
    await key("ok"); // seçenekler
    await focused("Göster");
    await shot("91-kategori-secenekleri");
    await key("ok");
    await focused("Haber 1 kanal");
    await key("back");
    await focused("Kategoriler");
    await key("back");
    await homeReady(one);
    await toLive(one);
    assert.equal(await order(), "Spor Haber");

    // Taşıma: kalkar, gider, bırakılır; Geri eski yerine döndürür
    await key("green");
    await seek(one, "Bütün kategoriler");
    await key("ok");
    await focused("Bölüm Canlı TV");
    await seek(one, "Haber");
    await key("ok");
    await seek(one, "Taşı");
    await key("ok");
    await focused("Haber");
    await sees("Yukarı ve Aşağı ile taşıyın");
    await key("up");
    await key("up");
    await focused("Haber");
    assert.deepEqual((await groupRows(one)).slice(5).map((row) => row.split(":")[0]), ["Haber", "Ulusal Kanallar", "Spor", "Çocuk & Aile"]);
    await shot("92-tasima");
    await key("back");
    assert.deepEqual((await groupRows(one)).slice(5).map((row) => row.split(":")[0]), ["Ulusal Kanallar", "Spor", "Haber", "Çocuk & Aile"]);
    assert.ok((await groupRows(one)).includes("Sıra: Sağlayıcının sırası"));
    await focused("Haber");
    await key("ok");
    await seek(one, "Taşı");
    await key("ok");
    for (let i = 0; i < 9; i++) await key("up"); // en başta durur, üstteki satırlara karışmaz
    await key("ok");
    await focused("Haber");
    assert.ok((await groupRows(one)).includes("Sıra: Elle"));
    await key("ok");
    await seek(one, "En sona al");
    await key("ok");
    await focused("Haber"); // odak kategoriyle gider
    assert.deepEqual((await groupRows(one)).slice(-2).map((row) => row.split(":")[0]), ["Çocuk & Aile", "Haber"]);
    await key("back");
    await page.waitForSelector(".canli:not([hidden])"); // açıldığı ekrana döner
    assert.equal(await order(), "Spor Haber");
    await key("green");
    await seek(one, "Bütün kategoriler");
    await key("ok");
    await seek(one, "Hepsini göster");
    await key("ok");
    await key("back");
    assert.equal(await order(), "Ulusal Kanallar Spor Çocuk & Aile Haber");

    // Raflardan açılınca filmlerle başlar; kapanıp açılınca sıra durur
    await tab(one, "Filmler");
    await key("green");
    await seek(one, "Bütün kategoriler");
    await key("ok");
    await focused("Bölüm Filmler");
    await page.waitForTimeout(200);
    await one.open();
    await toLive(one);
    assert.equal(await order(), "Ulusal Kanallar Spor Çocuk & Aile Haber");
    assert.doesNotMatch(await text(), /Yetişkin/);
    await one.close();
  }

  /** Yetişkin kategorileri: onayla açılır, yalnızca o profilde görünür, onaysız kapanır. */
  async function adultCategories() {
    const one = await atHome("kullanici", withPosters);
    const { page, key, sees, focused, text, shot } = one;
    const ADULT = "Yetişkin kategorilerini göster";
    const fresh = () => page.evaluate(() => [...document.querySelectorAll(".ana .afis")].map((card) => card.innerText.trim() || card.getAttribute("aria-label")).join("|"));
    const toAdult = async () => {
      await setting(one, "Kategoriler");
      await key("ok");
      await seek(one, ADULT);
    };
    await archived(one);
    await toPeople(one);
    await addPerson(one, "Ayşe");
    await key("ok"); // Ayşe ile girilir
    await homeReady(one);
    await toAdult();
    await key("ok");
    await sees("Yetişkin kategorileri gösterilsin mi?");
    await sees("Profillerin şifresi yoktur; evdeki herkes açabilir. Yalnızca “Ayşe” profilinde görünür.");
    await focused("Vazgeç");
    await shot("93-yetiskin-onayi");
    await key("ok");
    await focused(`${ADULT} Kapalı`);
    await key("right");
    await key("right");
    await key("ok");
    await focused(`${ADULT} Açık`);
    assert.ok((await groupRows(one)).includes("Yetişkin: 1 kanal"));
    await key("back");
    await key("back");
    await homeReady(one);
    assert.match(await fresh(), /Gece Filmi/);
    await toLive(one);
    assert.ok((await groupNames(one)).includes("Yetişkin"));
    await key("left");
    await seek(one, "Yetişkin");
    await key("right");
    await focused("7 Gece Denemesi");
    await key("yellow");
    await tab(one, "Ana sayfa");
    await sees("Favori kanallar");
    await sees("Gece Denemesi");

    // Öteki profilde kapalıdır
    await toPeople(one);
    await key("left");
    await focused("Profil 1");
    await key("ok");
    await homeReady(one);
    assert.doesNotMatch(await fresh(), /Gece Filmi/);
    await toPeople(one);
    await key("right");
    await key("ok");
    await homeReady(one);
    await sees("Gece Denemesi");

    // Kapatmak onay istemez; ana sayfadan, favorilerden ve aramadan o anda kalkar
    await toAdult();
    await key("left");
    await focused(`${ADULT} Kapalı`);
    assert.ok(!(await groupRows(one)).some((row) => row.startsWith("Yetişkin:")));
    await key("back");
    await key("back");
    await homeReady(one);
    assert.doesNotMatch(await text(), /Gece Denemesi|Favori kanallar/);
    assert.doesNotMatch(await fresh(), /Gece Filmi/);
    await tab(one, "Ara");
    await focused("ara");
    await page.evaluate(() => { document.activeElement.value = "gece"; document.activeElement.dispatchEvent(new Event("input")); });
    await one.later(200);
    await sees("Yaşayan");
    assert.doesNotMatch(await text(), /Gece Denemesi|Gece Filmi/);
    await one.close();
  }

  /** Ayarlar: tampon, program saati, listeyi yenileme. */
  async function tuning() {
    const asked = [];
    /** Sıradaki tam rehber yanıtını bekletir. */
    let late;
    const one = await atHome("kullanici", async (page) => {
      await withPosters(page);
      page.on("request", (request) => { const action = new URL(request.url()).searchParams.get("action"); if (action) asked.push(action); });
      // Süren program hep 14 dakika önce başlamıştır; saat başına yakın koşan deneme de aynı sonucu verir
      await page.route(/get_short_epg|get_simple_data_table/, async (route) => {
        const now = await page.evaluate(() => Date.now());
        const row = (title, from) => ({ title: Buffer.from(title).toString("base64"), start_timestamp: String(Math.round(now / 1000) + from * 60), stop_timestamp: String(Math.round(now / 1000) + (from + 60) * 60) });
        const all = [row("Önceki Program", -74), row("Süren Program", -14), row("Sonraki Program", 46)];
        if (late && route.request().url().includes("get_simple_data_table")) {
          const wait = late;
          late = undefined;
          await wait;
        }
        await route.fulfill({ json: { epg_listings: route.request().url().includes("get_short_epg") ? all.slice(1) : all } }).catch(() => {});
      });
    });
    const { page, key, sees, focused, tv, playing, later, text, shot } = one;
    const hero = () => page.evaluate(() => document.querySelector(".vitrin .ust-not").textContent);
    const part = () => page.evaluate(() => [...document.querySelectorAll(".ayar-bolumu")].find((el) => el.checkVisibility())?.textContent);
    await archived(one);

    // Satırlar bölümleriyle dizilir
    await tab(one, "Ayarlar");
    const rows = [];
    for (let last = ""; last !== (await one.focus())[0]; await key("down")) {
      [last] = await one.focus();
      const row = `${await part()}: ${last}`;
      if (rows.at(-1) !== row) rows.push(row);
      if (rows.length > 30) break;
    }
    const names = rows.map((row) => row.replace(/ (Açık|Kapalı|\d+ saniye|Kaydırma yok|Profil 1|Kaldırıldı|Bağlı değil|\d+ \S+ \d\d:\d\d)$/, ""));
    assert.deepEqual(names, [
      "Oynatma: Sonraki bölümü kendiliğinden aç", "Oynatma: Geri sayım", "Oynatma: Kopmaya karşı tampon", "Görünüm: Altyazı görünümü", "Görünüm: Kategoriler",
      "Yayın listesi: Program saati", "Yayın listesi: Listeyi yenile", "Kişiler ve yedek: Profiller", "Kişiler ve yedek: Yedek", "Hesap: Hesabı değiştir", "Hesap: Hesabı sil", "Hesap: Her şeyi sil", `Hakkında: Hakkında ${/<widget [^>]*\sversion="([^"]+)"/.exec(readFileSync(join(out, "config.xml"), "utf8"))[1]}`, "Hakkında: Tanılama",
    ]);

    // Tampon
    await setting(one, "Kopmaya karşı tampon");
    await focused("Kopmaya karşı tampon 6 saniye");
    await sees("Kopan yayın bu kadar veri dolunca sürer. Yüksek değer yeniden kopmayı azaltır, dönüşü uzatır. Kanal ve film açılışını etkilemez.");
    await key("right");
    await key("right");
    await focused("Kopmaya karşı tampon 15 saniye");
    await shot("94-tampon");
    await key("back");
    await toLive(one);
    await focused("TRT 1");
    await sees("Süren Program");
    await key("ok");
    await playing("/1.m3u8");
    await page.waitForFunction(() => document.body.classList.contains("oynuyor"));
    await later(15_000);
    assert.equal(await tv(() => window.tv.buffers.at(-1)), 4);
    await one.cutAndBack();
    assert.equal(await tv(() => window.tv.buffers.at(-1)), 15);
    await key("back");

    // Ana sayfadaki kanalın programı dakikada bir yenilenir
    await tab(one, "Ana sayfa");
    await focused("İzle");
    await page.waitForFunction(() => /^Süren Program · \d+ dk kaldı, sonra Sonraki Program$/.test(document.querySelector(".vitrin .ust-not").textContent));
    const before = Number(/(\d+) dk/.exec(await hero())[1]);
    await later(60_000);
    await page.waitForFunction((left) => Number(/(\d+) dk/.exec(document.querySelector(".vitrin .ust-not").textContent)?.[1]) < left, before);

    // Program saati: ana sayfa ve canlı liste hemen uyar
    await setting(one, "Program saati");
    await focused("Program saati Kaydırma yok");
    await sees("Programlar yayından bir saat erken yazıyorsa +1 saat seçin.");
    let answer;
    late = new Promise((resolve) => (answer = resolve));
    await key("right");
    await focused("Program saati +30 dakika");
    for (let i = 0; i < 40 && late; i++) await page.waitForTimeout(25);
    await key("right");
    await focused("Program saati +1 saat");
    await shot("95-program-saati");
    await key("back");
    await homeReady(one);
    await sees("Önceki Program · ");
    await sees("sonra Süren Program");
    // Eski ayarla sorulanın geç gelen yanıtı satırı silmez
    answer();
    await page.waitForTimeout(300);
    assert.match(await hero(), /^Önceki Program · /);
    await toLive(one);
    await sees("Önceki Program");
    assert.ok(asked.includes("get_simple_data_table"));

    // Listeyi yenile
    await setting(one, "Listeyi yenile");
    assert.match((await one.focus())[0], /^Listeyi yenile \d+ \S+ \d\d:\d\d$/);
    asked.length = 0;
    let open;
    const gate = new Promise((resolve) => (open = resolve));
    const slow = async (route) => { await gate; await route.continue(); };
    await page.route(/get_series$|get_series&/, slow);
    await key("ok");
    await focused("Listeyi yenile Yenileniyor");
    await page.waitForTimeout(200);
    await focused("Listeyi yenile Yenileniyor"); // kanallar geldi, diziler bekleniyor
    open();
    await page.waitForFunction(() => /Listeyi yenile\s*\d+ \S+ \d\d:\d\d/.test(document.querySelector(".ayarlar").innerText));
    assert.deepEqual(["get_live_streams", "get_vod_streams", "get_series"].filter((action) => !asked.includes(action)), []);
    await page.unroute(/get_series$|get_series&/, slow);
    await page.route(/get_live_streams/, (route) => route.abort());
    await page.route(/get_vod_streams/, (route) => route.abort());
    await key("ok");
    await sees("Sağlayıcı yanıt vermiyor");
    await sees("Son okunan liste duruyor");
    await focused("Listeyi yenile");
    await shot("96-liste-yenilenemedi");
    await page.unroute(/get_live_streams/);
    await key("ok");
    await sees("Film listesi yenilenemedi");
    assert.doesNotMatch(await text(), SECRET);

    // Yeniden açılınca ayarlar durur
    await page.waitForTimeout(200);
    await one.open();
    await homeReady(one);
    await setting(one, "Kopmaya karşı tampon");
    await focused("15 saniye");
    await seek(one, "Program saati");
    await focused("+1 saat");
    await one.close();
  }

  /** Hakkında: sürüm, TV modeli, yazı tiplerinin lisansı. */
  async function about() {
    const one = await atHome("kullanici");
    const { key, sees, focused, text, shot } = one;
    const version = /<widget [^>]*\sversion="([^"]+)"/.exec(readFileSync(join(out, "config.xml"), "utf8"))[1];
    await setting(one, "Hakkında");
    await focused(`Hakkında ${version}`);
    await key("ok");
    await sees(`ViTV ${version}`);
    await focused("Kapat");
    await shot("97-hakkinda");
    const shown = await text();
    for (const wanted of ["QE55U8000F", "Yazı tipleri", "SIL Open Font License 1.1", "Bitstream Vera", "DejaVu Sans", "Mona Sans", "Cousine", "Lisans metinleri uygulamanın paketindedir."]) assert.ok(shown.includes(wanted), wanted);
    assert.doesNotMatch(shown, /https?:|:\d{4}|localhost|kullanici|parola/);
    await key("down");
    await focused("Kapat");
    await key("back");
    await focused("Hakkında");
    await key("ok");
    await key("ok");
    await focused("Hakkında");
    await one.close();
  }

  /** Yetişkinler kapatılınca arkada oynayan kanal kapanır; "önceki kanal" ve CH ona dönmez. */
  async function adultPlaying() {
    const one = await atHome("kullanici");
    const { page, key, focused, tv, playing, text } = one;
    const ADULT = "Yetişkin kategorilerini göster";
    const channels = () => tv(() => window.tv.opened.map((url) => /(\d+)\.m3u8/.exec(url)?.[1]));
    const toAdult = async () => {
      await setting(one, "Kategoriler");
      await key("ok");
      await seek(one, ADULT);
    };
    await toAdult();
    await key("ok");
    await key("right");
    await key("ok");
    await focused(`${ADULT} Açık`);
    await key("back");
    await tab(one, "Canlı TV");
    await key("left");
    await seek(one, "Yetişkin");
    await key("right");
    await focused("7 Gece Denemesi");
    await key("ok");
    await playing("/7.m3u8");
    await page.waitForFunction(() => document.body.classList.contains("oynuyor"));
    await key("back");
    assert.equal(await tv(() => window.tv.state), "PLAYING"); // listenin arkasında sürer
    await toAdult();
    await key("left");
    await focused(`${ADULT} Kapalı`);
    assert.equal(await tv(() => window.tv.state), "NONE");
    await key("back");
    await tab(one, "Canlı TV");
    await focused("TRT 1");
    assert.doesNotMatch(await text(), /Gece Denemesi/);
    await key("ok");
    await playing("/1.m3u8");
    await page.waitForFunction(() => document.body.classList.contains("oynuyor"));
    await key("right"); // önceki kanal
    await page.waitForTimeout(200);
    assert.deepEqual(await channels(), ["7", "1"]);
    await one.close();
  }

  /** 500 kategoride taşırken basılı tutmak takılmaz. */
  async function manyGroups() {
    const count = 500;
    const one = await atHome("kullanici", async (page) => {
      await page.route(/get_live_categories/, (route) => route.fulfill({ json: Array.from({ length: count }, (_, i) => ({ category_id: String(i), category_name: `Kategori ${i + 1}` })) }));
      await page.route(/get_live_streams/, (route) => route.fulfill({ json: Array.from({ length: count }, (_, i) => ({ stream_id: i + 1, name: `Kanal ${i + 1}`, category_id: String(i) })) }));
    });
    const { key, focused, tv } = one;
    /** Basılı tutulan tuşun bir yinelenişi. */
    const held = async (name, times) => {
      const from = Date.now();
      await tv(([keyCode, all]) => {
        for (let i = 0; i < all; i++) {
          document.body.dispatchEvent(new KeyboardEvent("keydown", { keyCode, repeat: i > 0, bubbles: true, cancelable: true }));
          void document.body.offsetHeight;
        }
      }, [KEYS[name], times]);
      return (Date.now() - from) / times;
    };
    await setting(one, "Kategoriler");
    await key("ok");
    await seek(one, "Kategori 1 ");
    await key("ok");
    await seek(one, "Taşı");
    await key("ok");
    const moving = await held("down", count + 20);
    await focused("Kategori 1 1 kanal");
    await key("ok");
    assert.equal((await groupRows(one)).at(-1), "Kategori 1: 1 kanal");
    const going = await held("up", count);
    console.log(`500 kategoride: taşıma ${moving.toFixed(1)} ms, gezinme ${going.toFixed(1)} ms`);
    assert.ok(moving < 20 && going < 20, `${moving} ${going}`);
    await one.close();
  }

  /** Yeni kurulumda gizlenenler, elle sıra ve yetişkin seçimi yedekten gelir. */
  async function restoringGroups() {
    await mobile.erase();
    const first = await newTv(out, { backup: true });
    await first.open();
    await first.approve("kullanici");
    await homeReady(first);
    await archived(first);
    await setting(first, "Kategoriler");
    await first.key("ok");
    await seek(first, "Spor");
    await first.key("right");
    await seek(first, "Çocuk & Aile");
    await first.key("ok");
    await seek(first, "En başa al");
    await first.key("ok");
    await seek(first, "Yetişkin kategorilerini göster", "up");
    await first.key("ok");
    await first.key("right");
    await first.key("ok");
    await saved(first, () => first.later(30_000));
    await first.close();

    const one = await newTv(out, { backup: true });
    await one.open();
    await one.approve("kullanici");
    await toLive(one);
    assert.deepEqual((await groupNames(one)).slice(2), ["Çocuk & Aile", "Ulusal Kanallar", "Haber", "Yetişkin"]);
    await one.close();
  }

  /** Büyük listede gizleme, geri alma ve taşıma; kategorinin kendi sayfasından gizleme. */
  async function hidingInBigList() {
    const one = await atHome("buyuk-arsiv");
    const { key, sees, focused, tv } = one;
    await archived(one);
    await toLive(one);
    await focused("1 Uydurma Kanal 0");
    /** Tuşların tek başına ortalama süresi. Sayfanın saati taklit olduğu için dışarıdan ölçülür. */
    const each = async (...names) => {
      const codes = names.map((name) => KEYS[name]);
      const rounds = 10;
      const from = Date.now();
      await tv(([all, count]) => {
        for (let i = 0; i < count; i++) for (const keyCode of all) {
          document.body.dispatchEvent(new KeyboardEvent("keydown", { keyCode, bubbles: true, cancelable: true }));
          void document.body.offsetHeight;
        }
      }, [codes, rounds]);
      return Math.round((Date.now() - from) / rounds / names.length);
    };
    const live = await each("red", "ok"); // gizle, geri al
    await focused("1 Uydurma Kanal 0");
    await key("green");
    await key("down");
    await key("down");
    await key("down");
    await focused("“Büyük Kategori 0” aşağı taşı");
    const moving = await each("ok");
    await key("back");
    await tab(one, "Filmler");
    await focused("Uydurma Film 3961");
    const shelf = await each("red", "ok");
    console.log(`büyük listede: canlıda gizleme ${live} ms, taşıma ${moving} ms, rafta gizleme ${shelf} ms`);
    for (const ms of [live, moving, shelf]) assert.ok(ms < 100, `${ms} ms`);

    for (let i = 0; i < 20; i++) await key("right", i > 0);
    await focused("Devamını gör, 80 film daha");
    await key("ok");
    await sees("Film Rafı 1 · 100 film");
    await key("red");
    await sees("“Film Rafı 1” gizlendi");
    await focused("Geri al");
    assert.deepEqual((await shelfNames(one)).slice(0, 2), ["Film Rafı 2", "Film Rafı 3"]);
    await key("ok");
    await focused("Devamını gör, 80 film daha");
    assert.equal((await shelfNames(one))[0], "Film Rafı 1");
    await one.close();
  }

  /** Ayarlar'da `name` satırına iner. */
  async function setting(one, name) {
    await tab(one, "Ayarlar");
    for (let i = 0; i < 18 && !(await one.focus())[0]?.startsWith(name); i++) await one.key("down");
    await one.focused(name);
  }
  const storedKeys = (one) => one.page.evaluate(() => new Promise((resolve) => {
    const opening = indexedDB.open("vitv");
    opening.onsuccess = () => { opening.result.transaction("kayit").objectStore("kayit").getAllKeys().onsuccess = ({ target }) => { opening.result.close(); resolve(target.result); }; };
  }));

  /** Kasadaki bir kaydı çözer; yoksa `undefined`. */
  const stored = (one, name) => one.page.evaluate(async (wanted) => {
    const wait = (request) => new Promise((resolve, reject) => { request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error); });
    const database = await wait(indexedDB.open("vitv"));
    const store = () => database.transaction("kayit").objectStore("kayit");
    const [key, sealed] = [await wait(store().get("anahtar")), await wait(store().get(wanted))];
    database.close();
    if (!sealed) return undefined;
    return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: sealed.iv, additionalData: new TextEncoder().encode(wanted) }, key, sealed.data)));
  }, name);
  /** Günlük istenen satırları içerene kadar bekler: "yer kod". */
  async function journalled(one, ...wanted) {
    let rows = [];
    for (let i = 0; i < 60; i++) {
      rows = ((await stored(one, "gunluk")) ?? []).map(({ where, code }) => `${where} ${code}`);
      if (wanted.every((row) => rows.includes(row))) return rows;
      await one.page.waitForTimeout(50);
    }
    assert.fail(`günlükte yok: ${JSON.stringify(wanted)}\n${JSON.stringify(rows)}`);
  }

  /** Ters giden her iş günlüğe yeri ve koduyla düşer; ad, adres ve hesap yazılmaz. */
  async function journal() {
    const one = await newTv(out, { backup: true });
    const { page, key, focused, tv, playing, later } = one;
    await page.route(`${SITE}/tv/yedek/**`, (route) => route.fulfill({ status: 500, json: { hata: "depo" } }));
    await page.route(`${PANEL}/player_api.php*get_short_epg*`, (route) => route.fulfill({ status: 500 }));
    await one.open();
    await one.approve("kullanici");
    await journalled(one, "yedek depo");
    await toLive(one);
    await focused("TRT 1");
    await later(1_000);
    await key("ok");
    await playing("/1.m3u8");
    await one.cutAndBack();
    // İlk olay hemen yazılır, sonrakiler bekler; Ana Ekran'a çıkınca beklenmez
    await hide(tv, true);
    await journalled(one, "yedek depo", "program unreachable", "canli PLAYER_ERROR_CONNECTION_FAILED");
    await hide(tv, false);
    await playing("/1.m3u8");
    await key("back");
    await tab(one, "Filmler");
    await key("ok");
    await focused("Oynat");
    await key("ok");
    await filming(one, ".mp4");
    await tv(() => window.tv.cut());
    await page.route(`${PANEL}/player_api.php*`, (route) => route.abort());
    await later(12 * 3_600_000);
    await page.waitForTimeout(300); // istekler sonuçlansın
    await later(30_000);
    const rows = await journalled(one, "film PLAYER_ERROR_CONNECTION_FAILED", "liste unreachable", "arsiv film_dizi_okunamadi");
    assert.ok(rows.length <= 20);
    assert.doesNotMatch(JSON.stringify(await stored(one, "gunluk")), /TRT|localhost|:88|kullanici|parola|http:/);
    await one.close();
  }

  /** Ayarlar > Tanılama: son yayın, program bilgisi sınaması, olaylar. */
  async function diagnosis() {
    const one = await newTv(out, { backup: true });
    const { page, key, sees, focused, tv, playing, later, text, shot } = one;
    const sent = [];
    await page.route(`${SITE}/tv/yedek/**`, async (route) => {
      if (route.request().method() === "PUT") sent.push(route.request().postData());
      await route.fulfill({ json: { surum: 1, veri: null } });
    });
    /** Program istekleri ve yanıtı. */
    const asked = [];
    let listings = (now) => [{ title: Buffer.from("Ana Haber").toString("base64"), start_timestamp: String(now - 840), stop_timestamp: String(now + 2_760) }];
    let hold;
    await page.route(/get_short_epg|get_simple_data_table/, async (route) => {
      const { searchParams } = new URL(route.request().url());
      asked.push(`${searchParams.get("action") === "get_short_epg" ? "" : "tam "}${searchParams.get("stream_id")}`);
      const now = Math.round((await page.evaluate(() => Date.now())) / 1000);
      if (hold) await hold;
      await (listings ? route.fulfill({ json: { epg_listings: listings(now) } }) : route.fulfill({ status: 500 })).catch(() => {});
    });
    const lines = () => page.evaluate(() => [...document.querySelectorAll(".tanilama:not([hidden]) .olay")].map((el) => el.textContent));
    const facts = () => page.evaluate(() => Object.fromEntries([...document.querySelectorAll(".tanilama:not([hidden]) .tani-satiri")].map((el) => [...el.children].map((cell) => cell.textContent))));
    const open = async () => {
      await setting(one, "Tanılama");
      await key("ok");
      await focused("Program bilgisini sına");
    };
    await one.open();
    await one.approve("kullanici");
    await homeReady(one);
    await archived(one);
    const version = /<widget [^>]*\sversion="([^"]+)"/.exec(readFileSync(join(out, "config.xml"), "utf8"))[1];

    // Hiçbir şey olmadan: kendiliğinden sınamaz
    await open();
    assert.deepEqual(await facts(), { "ViTV": version, "TV": "QE55U8000F · T-DENEME-1234.5", "Boş bellek": "500 MB", "Son yayın": "Bu açılışta yayın açılmadı" });
    await sees("Kayıtlı sorun yok");
    await key("down");
    await focused("Program bilgisini sına");
    await later(5_000);
    assert.deepEqual(asked, []);
    await shot("98-tanilama-bos");

    // Sınama sürerken yeniden basmak ikinci istek atmaz; çıkılırsa sonucu yazmaz
    let release;
    hold = new Promise((resolve) => (release = resolve));
    await key("ok");
    await focused("Sınanıyor");
    await key("ok");
    await page.waitForTimeout(150);
    assert.deepEqual(asked, ["1"]);
    await key("back");
    await focused("Tanılama");
    release();
    hold = undefined;
    await page.waitForTimeout(200);
    await key("ok");
    await focused("Program bilgisini sına");
    assert.doesNotMatch(await text(), /Program bilgisi geliyor/);
    asked.length = 0;
    await key("ok");
    await sees("Program bilgisi geliyor.");
    await focused("Program bilgisini sına");
    assert.deepEqual(asked, ["1", "2", "3"]); // ilk kategori
    listings = () => [];
    await key("ok");
    await sees("Sağlayıcınız sorulan 3 kanal için program bilgisi vermiyor.");
    assert.doesNotMatch(await text(), /Program bilgisi geliyor/);

    // İnternet yokken istek gitmez; geçit var ama internet yoksa da sağlayıcı suçlanmaz
    asked.length = 0;
    await tv(() => { window.tv.online = false; });
    await key("ok");
    await sees("İnternet bağlantısı yok");
    assert.deepEqual(asked, []);
    await tv(() => { window.tv.online = true; });
    listings = undefined;
    await page.route(`${SITE}/tv/yokla`, (route) => route.abort());
    await key("ok");
    await page.waitForFunction(() => document.querySelector(".tanilama:not([hidden]) .olay"));
    await sees("İnternet bağlantısı yok");
    await page.unroute(`${SITE}/tv/yokla`);
    await key("ok");
    await sees("Program bilgisi okunamadı. Nedeni olaylarda yazar.");
    assert.match((await lines())[0], /^\d+ \S+ \d\d:\d\d · Program bilgisi · unreachable · 6 kez$/);
    await shot("99-tanilama-sinama");
    listings = (now) => [{ title: "QQ==", start_timestamp: String(now - 840), stop_timestamp: String(now + 2_760) }];

    // Yayın koparılır, listeler okunamaz
    await key("back");
    await tab(one, "Canlı TV");
    await focused("TRT 1");
    await key("down");
    await key("yellow"); // favori önce sorulur
    await key("ok");
    await playing("/2.m3u8");
    await later(15_000);
    await one.cutAndBack();
    await one.cutAndBack();
    await key("back");
    await page.route(`${PANEL}/player_api.php*`, (route) => (/epg|simple_data/.test(route.request().url()) ? route.fallback() : route.abort()));
    await setting(one, "Listeyi yenile");
    await key("ok");
    await sees("Sağlayıcı yanıt vermiyor");
    await page.waitForTimeout(200);
    await open();
    // Arkada oynayan yayının bilgisi
    assert.equal((await facts())["Son yayın"], "HLS · 1920×1080 · H264 · AACL 2 kanal");
    asked.length = 0;
    await key("ok");
    await sees("Program bilgisi geliyor.");
    assert.deepEqual(asked, ["2", "1", "3"]);
    assert.deepEqual((await lines()).map((line) => line.replace(/^\d+ \S+ \d\d:\d\d · /, "")), [
      "Film ve dizi listesi · film_dizi_okunamadi", "Yayın listesi · unreachable", "Canlı yayın · PLAYER_ERROR_CONNECTION_FAILED · 2 kez", "Program bilgisi · unreachable · 6 kez",
    ]);
    assert.doesNotMatch(await text(), /TRT|Deneme Kanalı|Logosuz|Ulusal|Ana Haber|Profil 1|https?:|localhost|:\d{4}|kullanici|parola|DUID/);
    // Olaylar yukarı ve aşağıyla gezilir, tek odak kalır
    for (const wanted of ["film_dizi_okunamadi", "unreachable", "CONNECTION_FAILED", "unreachable · 6 kez", "unreachable · 6 kez"]) {
      await key("down");
      await focused(wanted);
    }
    await shot("99-tanilama");
    // Açıkken gelen olay görünür, odak kendi satırında kalır
    await tv(() => window.tv.cut());
    await page.waitForFunction(() => document.querySelector(".tanilama:not([hidden]) .olay").textContent.includes("CONNECTION_FAILED"));
    await focused("unreachable · 6 kez");
    for (let i = 0; i < 4; i++) await key("up");
    await focused("CONNECTION_FAILED");
    await key("up");
    await focused("Program bilgisini sına");

    // Kapanıp açılınca durur; yedeğe girmez
    await later(31_000);
    await page.waitForTimeout(200);
    await page.unroute(`${PANEL}/player_api.php*`);
    await one.open();
    await homeReady(one);
    await open();
    assert.ok((await lines()).some((line) => line.includes("film_dizi_okunamadi")), await text());
    assert.equal((await facts())["Son yayın"], "Bu açılışta yayın açılmadı");
    assert.ok(sent.length > 0);
    assert.doesNotMatch(sent.join("\n"), /gunluk|PLAYER_ERROR|okunamadi|unreachable/);

    // Her şeyi sil onu da siler
    await key("back");
    await setting(one, "Her şeyi sil");
    await key("ok");
    await key("right");
    await Promise.all([page.waitForNavigation(), key("ok")]);
    await one.approve("kullanici");
    await homeReady(one);
    await open();
    await sees("Kayıtlı sorun yok");
    await one.close();
  }

  /** Beklenmeyen hata ekranı uygulamanın dışındadır; `sees` ve `text` onu görmez. */
  const crashed = async (one, ...wanted) => {
    await one.page.waitForFunction(() => document.querySelector(".cokme")).catch(async () => assert.fail(`hata ekranı gelmedi: ${await one.text()}`));
    const shown = await one.page.evaluate(() => document.body.innerText);
    for (const text of wanted) assert.ok(shown.includes(text), `${text}\n${shown}`);
    assert.doesNotMatch(shown, SECRET);
  };
  const isCrashed = (one) => one.page.evaluate(() => document.querySelector(".cokme") !== null);

  /** Açılış tamamlanamazsa boş ekran yerine nedeni görünür; yeniden başlatmak yetmezse kayıtlar silinebilir. */
  async function crashing() {
    const one = await atHome("kullanici");
    const { page, key, focused, sees, shot } = one;
    await archived(one);
    await page.waitForTimeout(300);
    // Çözülen ama içi bozuk kayıt
    await page.evaluate(async () => {
      const wait = (request) => new Promise((resolve, reject) => { request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error); });
      const database = await wait(indexedDB.open("vitv"));
      const store = () => database.transaction("kayit", "readwrite").objectStore("kayit");
      const key = await wait(store().get("anahtar"));
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const data = await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: new TextEncoder().encode("liste") }, key, new TextEncoder().encode(JSON.stringify({ at: 1, account: {}, categories: { adres: "http://panel.example/live/kullanici/parola" } })));
      await wait(store().put({ iv, data }, "liste"));
      database.close();
    });
    await one.open();
    await crashed(one, "ViTV bir sorunla karşılaştı", "Hata kodu: TypeError");
    await focused("Yeniden başlat");
    await shot("A0-beklenmeyen-hata");
    // Tek düğme vardır; öteki tuşlar bir şey yapmaz
    for (const name of ["right", "down", "left", "up", "back"]) await key(name);
    await focused("Yeniden başlat");
    assert.ok(!(await page.evaluate(() => document.body.innerText)).includes("Kayıtları sil"));
    assert.deepEqual(await journalled(one, "uygulama TypeError"), ["uygulama TypeError"]);

    // Yeniden başlayınca da çökerse kayıtları silmek önerilir
    await Promise.all([page.waitForNavigation(), key("ok")]);
    await crashed(one, "ViTV bir sorunla karşılaştı", "Kayıtları sil ve yeniden başlat");
    await focused("Yeniden başlat");
    await shot("A1-yeniden-cokme");
    await key("right");
    await focused("Kayıtları sil ve yeniden başlat");
    await key("ok");
    await crashed(one, "Kayıtlar silinsin mi?", "Sunucudaki yedek silinmez");
    await focused("Vazgeç");
    await shot("A2-kayitlari-sil");
    await key("back");
    await crashed(one, "ViTV bir sorunla karşılaştı");
    await focused("Kayıtları sil ve yeniden başlat");
    await key("ok");
    await key("ok"); // Vazgeç
    await focused("Kayıtları sil ve yeniden başlat");
    await key("ok");
    await key("right");
    await focused("Sil");
    await Promise.all([page.waitForNavigation(), key("ok")]);
    await sees("Hesabı telefondan gönderin");
    assert.equal(await isCrashed(one), false);
    assert.ok(!(await storedKeys(one)).some((name) => ["hesap", "liste", "arsiv", "gunluk"].includes(name)));
    await one.approve("kullanici");
    await homeReady(one);

    // Uygulama daha TV'ye ulaşamadan çökerse; iletideki adres görünmez
    await page.addInitScript((address) => Object.defineProperty(window, "webapis", { get() { throw new Error(address); } }), `${PANEL}/live/kullanici/parola/1.ts`);
    await one.open();
    await crashed(one, "ViTV bir sorunla karşılaştı", "Hata kodu: Error");
    await focused("Yeniden başlat");
    await one.close();

    // Depo hiç yanıt vermezse boş ekranda beklenmez
    const stuck = await newTv();
    await stuck.page.addInitScript(() => { IDBFactory.prototype.open = () => ({}); });
    await stuck.open();
    // Açılırken Ana Ekran'a çıkılıp dakikalar sonra dönüldü: arada geçen süre sayılmaz
    await stuck.later(10 * 60_000);
    assert.equal(await isCrashed(stuck), false);
    await stuck.page.clock.runFor(21_000);
    await crashed(stuck, "Hata kodu: STARTUP_TIMEOUT");
    await stuck.focused("Yeniden başlat");
    await stuck.close();
  }

  /** Kasadaki işlemler bu sürerken bekler; `free` bırakır. */
  const holdStore = (one) => one.page.evaluate(async () => {
    const database = await new Promise((resolve) => { const opening = indexedDB.open("vitv"); opening.onsuccess = () => resolve(opening.result); });
    const store = database.transaction("kayit", "readwrite").objectStore("kayit");
    window.held = true;
    const spin = () => { if (window.held) store.get("yok").onsuccess = spin; };
    spin();
  });
  const accountLeft = async (one) => (await storedKeys(one)).includes("hesap");

  /** Silme bitmeden yeniden başlanmaz, bitmezse söylenir: hesap sessizce TV'de kalmaz. */
  async function wiping() {
    const one = await atHome("kullanici");
    const { page, key, focused, sees, shot } = one;
    const fall = async () => {
      await page.evaluate(() => { document.getElementById("app").inert = true; });
      await key("down");
      await page.clock.runFor(6_000);
      await crashed(one, "ViTV bir sorunla karşılaştı");
    };
    const toErase = async () => {
      await key("right");
      await key("ok");
      await key("right");
      await focused("Sil");
    };
    await archived(one);
    await fall();
    await Promise.all([page.waitForNavigation(), key("ok")]);
    await homeReady(one);
    await archived(one);
    await fall();
    await toErase();
    // Yavaş depo: yeniden basmak silmeyi yarıda kesmez
    await holdStore(one);
    await key("ok");
    await focused("Siliniyor");
    await shot("A3-siliniyor");
    await key("ok");
    await key("back");
    await page.waitForTimeout(300);
    await focused("Siliniyor");
    // Hiç bitmezse söylenir
    await page.clock.runFor(16_000);
    await crashed(one, "Kayıtlar silinemedi");
    await focused("Yeniden dene");
    await shot("A4-silinemedi");
    assert.equal(await page.evaluate(() => { window.held = false; return true; }), true);
    await Promise.all([page.waitForNavigation(), key("ok")]);
    await sees("Hesabı telefondan gönderin");
    assert.equal(await accountLeft(one), false);

    // Ayarlar'daki "Her şeyi sil" de başaramazsa söyler
    await one.approve("kullanici");
    await homeReady(one);
    await page.evaluate(() => { IDBObjectStore.prototype.clear = () => { throw new DOMException("x", "QuotaExceededError"); }; });
    await setting(one, "Her şeyi sil");
    await key("ok");
    await key("right");
    await key("ok");
    await crashed(one, "Hata kodu: ERASE_FAILED");
    await Promise.all([page.waitForNavigation(), key("ok")]);
    await homeReady(one);
    await one.close();
  }

  /** Tek bir kayıt okunamıyorsa ötekilerle sürer; depo hiç açılamıyorsa nedeni yazar ve silme yine depoya uygulanır. */
  async function unreadable() {
    const one = await newTv();
    const { page, key, sees } = one;
    /** Adı burada yazan kayıtlar okunamaz. */
    await page.addInitScript(() => {
      const get = IDBObjectStore.prototype.get;
      IDBObjectStore.prototype.get = function (name) { if ((sessionStorage.getItem("okunmaz") ?? "").split(" ").includes(name)) throw new DOMException("x", "DataError"); return get.call(this, name); };
    });
    const unread = (names) => page.evaluate((value) => sessionStorage.setItem("okunmaz", value), names);
    await one.open();
    await one.approve("kullanici");
    await homeReady(one);
    await archived(one);
    await page.waitForTimeout(300);
    await unread("arsiv");
    await one.open();
    await homeReady(one);
    await archived(one);
    await unread("anahtar");
    await one.open();
    await sees("Kayıtlı bilgiler açılamadı, hesabı yeniden gönderin.");
    await one.approve("kullanici");
    await homeReady(one);
    await setting(one, "Her şeyi sil");
    assert.equal(await accountLeft(one), true);
    await key("ok");
    await key("right");
    await Promise.all([page.waitForNavigation(), key("ok")]);
    await sees("Hesabı telefondan gönderin");
    assert.deepEqual(await storedKeys(one), []);
    await one.close();
  }

  /** Açık kategori sayfası listeden kalkarsa odak "Geri dön"dedir; hata ekranı çıkmaz. */
  async function emptied() {
    let renamed = false;
    const one = await atHome("buyuk-arsiv", (page) => page.route(/action=get_vod_categories/, async (route) => {
      const list = await (await route.fetch()).json();
      await route.fulfill({ json: renamed ? list.map((group) => ({ ...group, category_name: `Yeni ${group.category_name}` })) : list });
    }));
    const { page, key, focused, sees, later, shot } = one;
    await archived(one);
    await tab(one, "Filmler");
    await focused("Uydurma Film");
    for (let i = 0; i < 20; i++) await key("right");
    await focused("Devamını gör");
    await key("ok");
    await sees("Film Rafı 1 · 100 film");
    renamed = true;
    await later(12 * 3_600_000);
    await sees("Bu kategoride bir şey kalmadı");
    await focused("Geri dön");
    await shot("A5-bosalan-kategori");
    for (const name of ["down", "left", "yellow"]) await key(name);
    await page.clock.runFor(5_000);
    assert.equal(await isCrashed(one), false);
    await focused("Geri dön");
    await key("ok");
    await focused("Uydurma Film");
    await sees("Yeni Film Rafı 1");
    await one.close();
  }

  /** Altta kalan oynatıcının yayını kapandıysa Geri boş ekrana değil listeye götürür; numara yazısı hata sayılmaz. */
  async function idlePlayer() {
    const one = await atHome("kullanici", withPosters);
    const { page, key, focused, sees, tv, playing } = one;
    const calm = async () => {
      await page.clock.runFor(5_000);
      assert.equal(await isCrashed(one), false, await page.evaluate(() => document.body.innerText));
      assert.equal((await one.focus()).length, 1);
    };
    await archived(one);
    await toLive(one);
    await focused("TRT 1");
    // Kanal → üstünde liste → arama → film; geri dönerken oynatıcı boştur
    await key("ok");
    await playing("/1.m3u8");
    await page.waitForFunction(() => document.body.classList.contains("oynuyor"));
    await key("left");
    await focused("1 TRT 1");
    await key("blue");
    await focused("Kanal, film, dizi ara");
    await page.fill(".ekran:not([hidden]) input", "traktör");
    await page.evaluate(() => document.activeElement.dispatchEvent(new KeyboardEvent("keydown", { keyCode: 65376, bubbles: true, cancelable: true })));
    await focused("Köyün Traktörü");
    await key("ok");
    await focused("Oynat");
    await key("ok");
    await filming(one, ".mkv");
    for (const wanted of ["Oynat", "Köyün Traktörü", "1 TRT 1", "1 TRT 1"]) {
      await key("back");
      await focused(wanted);
    }
    await calm();
    await key("back");
    await homeReady(one);

    // Açılamayan kanalda olmayan bir numara yazılır
    await tv(() => { window.tv.refuse = "/live/"; });
    await toLive(one);
    await key("ok");
    for (let i = 0; i < 12 && !(await one.text()).includes("Listeye dön"); i++) await page.clock.runFor(1_000);
    await focused("Yeniden dene");
    await key("9");
    await key("9");
    await page.clock.runFor(1_600);
    await sees("Bu numarada kanal yok");
    await page.clock.runFor(1_900);
    assert.equal(await isCrashed(one), false);
    await calm();
    await focused("Yeniden dene");
    await tv(() => { window.tv.refuse = undefined; });
    await key("back");

    // Yetişkin kanalı, üstünde açılan listeden kapatılır
    const ADULT = "Yetişkin kategorilerini göster";
    await setting(one, "Kategoriler");
    await key("ok");
    await seek(one, ADULT);
    await key("ok");
    await key("right");
    await key("ok");
    await focused(`${ADULT} Açık`);
    await key("back");
    await tab(one, "Canlı TV");
    await key("left");
    await seek(one, "Yetişkin");
    await key("right");
    await focused("7 Gece Denemesi");
    await key("ok");
    await playing("/7.m3u8");
    await page.waitForFunction(() => document.body.classList.contains("oynuyor"));
    await key("left");
    await focused("7 Gece Denemesi");
    await key("green");
    for (let i = 0; i < 8 && !(await one.focus())[0]?.includes("Bütün kategoriler"); i++) await key("down");
    await key("ok");
    await seek(one, ADULT);
    await key("left");
    await focused(`${ADULT} Kapalı`);
    await key("back");
    await key("back");
    await calm();
    await one.close();
  }

  /** Oynarken Ana Ekran'a çıkılınca bekleyen yedek uygulanır; yetişkinler kapandıysa dönünce o yayın ve ayrıntısı açılmaz. */
  async function adultAsleep() {
    const { one, remote, gate } = await withOwnBackup("kullanici", withPosters);
    const { page, key, focused, tv, later, text, playing } = one;
    const set = async (on) => remote("profil-", setPref("adult", on));
    /** Yedek okunmaya başlar, yanıtı oynatma başlayana kadar gelmez. */
    const readSlowly = async () => {
      let open;
      gate.wait = new Promise((resolve) => (open = resolve));
      await later(5 * 60_000 + 1_000);
      await hide(tv, true);
      await hide(tv, false);
      return open;
    };
    const away = async (open) => {
      open();
      gate.wait = undefined;
      await page.waitForTimeout(200);
      assert.equal(await tv(() => window.tv.state), "PLAYING"); // oynarken uygulanmaz
      const opened = await tv(() => window.tv.opened.length);
      await hide(tv, true);
      await page.waitForTimeout(200);
      await hide(tv, false);
      await homeReady(one);
      await page.waitForFunction(() => document.querySelector(".ana").checkVisibility());
      assert.deepEqual(await tv(() => [window.tv.state, window.tv.opened.length]), ["NONE", opened]);
      assert.doesNotMatch(await text(), /Gece/);
    };
    const allowed = async () => {
      await set(true);
      (await readSlowly())();
      gate.wait = undefined;
      await page.waitForTimeout(300);
    };
    await archived(one);
    await toLive(one);
    await focused("TRT 1");
    await key("yellow"); // profilin kaydı sunucuda oluşsun
    await later(30_000);
    await allowed();

    await tab(one, "Filmler");
    for (let i = 0; i < 6 && !(await one.focus())[0]?.includes("Gece Filmi"); i++) await key("down");
    await focused("Gece Filmi");
    await key("ok");
    await focused("Oynat");
    await set(false);
    let open = await readSlowly();
    await key("ok");
    await filming(one, ".mp4");
    await away(open);

    await allowed();
    await tab(one, "Canlı TV");
    await key("left");
    await seek(one, "Yetişkin");
    await key("right");
    await focused("7 Gece Denemesi");
    await set(false);
    open = await readSlowly();
    await key("ok");
    await playing("/7.m3u8");
    await page.waitForFunction(() => document.body.classList.contains("oynuyor"));
    await away(open);
    await one.close();
  }

  /** Çalışırken çıkan hata günlüğe düşer; ekran yalnızca odak kalmadıysa değişir. */
  async function focusless() {
    const one = await linked("kullanici");
    const { page, key, focused, tv, playing, later, expected } = one;
    const fail = () => page.evaluate((address) => {
      queueMicrotask(() => { throw new RangeError(address); });
      void Promise.reject(new DOMException(address, "AbortError"));
    }, "http://panel.example/live/gizli");
    const failed = async () => {
      await page.waitForTimeout(100);
      expected(/sayfa hatası: .*panel\.example/);
      expected(/sayfa hatası: .*panel\.example/);
    };
    await focused("TRT 1");
    // Liste açıkken: odak yerinde, ekran aynı
    await fail();
    await failed();
    await later(5_000);
    assert.equal(await isCrashed(one), false);
    await focused("TRT 1");
    // Yayın sürerken ekranda zaten odak yoktur
    await key("ok");
    await playing("/1.m3u8");
    await blank(one);
    await fail();
    await failed();
    await later(31_000);
    await journalled(one, "uygulama RangeError", "uygulama AbortError");
    await key("red"); // işlevi olmayan tuş da bir şey değiştirmez
    await key("back");
    await later(5_000);
    await focused("TRT 1");
    assert.deepEqual([await isCrashed(one), await tv(() => window.tv.state), await tv(() => window.tv.opened.length)], [false, "PLAYING", 1]);

    // Odak kaybolursa kumanda işe yaramaz: önce ana sayfaya dönülür, yayın kapanır
    await setting(one, "Hakkında");
    await key("ok");
    await focused("Kapat");
    await page.evaluate(() => document.querySelectorAll(".odak").forEach((el) => el.classList.remove("odak")));
    await key("down");
    await page.clock.runFor(1_000);
    assert.equal(await page.evaluate(() => document.querySelector(".hakkinda")?.checkVisibility()), true);
    await page.clock.runFor(1_500);
    await homeReady(one);
    await focused("İzle");
    assert.deepEqual([await isCrashed(one), await tv(() => window.tv.state)], [false, "NONE"]);
    await later(31_000);
    await journalled(one, "uygulama NO_FOCUS");

    // O da odaksızsa hata ekranı gelir
    await page.evaluate(() => { document.getElementById("app").inert = true; });
    await key("down");
    await page.clock.runFor(2_500);
    assert.equal(await isCrashed(one), false);
    await page.clock.runFor(2_500);
    await crashed(one, "ViTV bir sorunla karşılaştı", "Hata kodu: NO_FOCUS");
    await focused("Yeniden başlat");
    assert.equal(await tv(() => window.tv.state), "NONE");
    assert.equal(await page.evaluate(() => document.getElementById("app").checkVisibility()), false);
    await journalled(one, "uygulama NO_FOCUS");
    await Promise.all([page.waitForNavigation(), key("ok")]);
    await homeReady(one);
    assert.equal(await isCrashed(one), false);

    // Saniyede bir yinelenen hata denetimi erteleyemez
    await page.evaluate(() => { document.getElementById("app").inert = true; });
    for (let i = 0; i < 6; i++) {
      await page.evaluate(() => void Promise.reject(new DOMException("x", "AbortError")));
      await page.waitForTimeout(20);
      expected(/sayfa hatası/);
      await page.clock.runFor(900);
    }
    await crashed(one, "Hata kodu: AbortError");
    await one.close();
  }

  /** Uzun bir akşam: kanallar, filmler, profiller ve raflar; sayfa ağırlaşmaz. */
  async function longEvening() {
    const one = await newTv();
    const { page, key, focused, tv } = one;
    await withPosters(page);
    // Açık zamanlayıcılar sayılır; saatin taklidi önceden yüklenmiştir
    await page.addInitScript(() => {
      const open = new Map();
      window.openTimers = () => [...open.values()].sort();
      for (const [set, clear, once] of [["setTimeout", "clearTimeout", true], ["setInterval", "clearInterval", false]]) {
        const [real, stop] = [window[set], window[clear]];
        window[set] = (work, ms, ...rest) => {
          const id = real(() => { if (once) open.delete(id); work(...rest); }, ms);
          open.set(id, `${set} ${ms}`);
          return id;
        };
        window[clear] = (id) => { open.delete(id); stop(id); };
      }
    });
    await one.open();
    await one.approve("buyuk-arsiv");
    await homeReady(one);
    await archived(one);
    await tv(() => { window.tv.delay = 0; window.tv.seekDelay = 0; });
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Performance.enable");
    const run = (ms) => page.clock.runFor(ms);
    const press = (name, times = 1) => tv(([keyCode, count]) => {
      for (let i = 0; i < count; i++) document.body.dispatchEvent(new KeyboardEvent("keydown", { keyCode, bubbles: true, cancelable: true }));
    }, [KEYS[name], times]);
    const playingNow = () => page.waitForFunction(() => window.tv.state === "PLAYING" && document.body.classList.contains("oynuyor"));

    async function channels(count) {
      await tab(one, "Canlı TV");
      await page.waitForSelector(".canli .kanal");
      await press("ok");
      for (let i = 0; i < count; i++) {
        await press("next");
        await run(600);
      }
      await playingNow();
      await press("back");
      await tab(one, "Ana sayfa");
      await homeReady(one);
    }
    async function films(count) {
      await tab(one, "Filmler");
      await focused("Uydurma Film");
      for (let i = 0; i < count; i++) {
        await press("ok");
        await focused("Oynat");
        await press("ok");
        await run(400);
        await playingNow();
        await press("back", 2);
        await focused("Uydurma Film");
        await press(i % 20 < 10 ? "right" : "left");
      }
      await press("back");
      await homeReady(one);
    }
    async function profiles(count) {
      for (let i = 0; i < count; i++) {
        await toPeople(one);
        await press(i % 2 ? "left" : "right");
        await press("ok");
        await homeReady(one);
      }
    }
    async function wandering(steps) {
      await tab(one, "Diziler");
      await page.waitForFunction(() => [...document.querySelectorAll(".raf-ekrani .odak")].some((el) => el.checkVisibility())); // raflar son yerini hatırlar
      // Her 25 adımda durulur; afişler o zaman yüklenir
      for (let i = 0; i < steps / 25; i++) {
        await press(["right", "down", "left", "down", "right", "up", "left", "up"][i % 8], 25);
        await run(300);
      }
      await tab(one, "Ana sayfa");
      await homeReady(one);
    }
    const measure = async () => {
      await run(10_000);
      await page.waitForTimeout(200);
      for (let i = 0; i < 2; i++) await cdp.send("HeapProfiler.collectGarbage");
      const { metrics } = await cdp.send("Performance.getMetrics");
      const of = (name) => metrics.find((metric) => metric.name === name).value;
      return { nodes: of("Nodes"), listeners: of("JSEventListeners"), heapMb: of("JSHeapUsedSize") / 1e6, timers: await tv(() => window.openTimers()), drawn: await tv(() => document.querySelectorAll("*").length) };
    };
    /** Ekranların hepsi bir kez açılınca oluşanlar sızıntı değildir. */
    await toPeople(one);
    await addPerson(one, "Ayşe");
    await press("left", 3);
    await press("ok");
    await homeReady(one);
    const evening = async (scale) => {
      await channels(200 * scale);
      await films(50 * scale);
      await profiles(20 * scale);
      await wandering(2_000 * scale);
    };
    await evening(0.1);
    const before = await measure();
    await evening(1);
    const after = await measure();
    const brief = ({ timers, heapMb, ...rest }) => JSON.stringify({ ...rest, heapMb: Math.round(heapMb * 10) / 10, timers: timers.length });
    console.log(`uzun akşam: önce ${brief(before)}, sonra ${brief(after)}`);
    assert.ok(after.nodes <= before.nodes * 1.2, `öğe: ${before.nodes} → ${after.nodes}`);
    assert.ok(after.listeners <= before.listeners + 10, `dinleyici: ${before.listeners} → ${after.listeners}`);
    assert.ok(after.heapMb <= before.heapMb + 20, `bellek: ${before.heapMb} → ${after.heapMb} MB`);
    assert.deepEqual(after.timers, before.timers);
    await one.close();
  }

  /** Yalnızca bu denemenin yedek sunucusu; öteki TV'nin yazdığı buradan verilir. */
  async function withOwnBackup(username, prepare = async () => {}) {
    const one = await newTv(out, { backup: true });
    const parts = new Map();
    /** `wait` verilince okuma yanıtları onu bekler. */
    const gate = {};
    await one.page.route(`${SITE}/tv/yedek/**`, async (route) => {
      const name = route.request().url().split("/").at(-1);
      const { surum = 0, veri = null } = parts.get(name) ?? {};
      if (route.request().method() === "GET") {
        await gate.wait;
        return route.fulfill({ json: { surum, veri } });
      }
      const sent = route.request().postDataJSON();
      if (sent.surum !== surum) return route.fulfill({ status: 409, json: { hata: "eski" } });
      parts.set(name, { surum: surum + 1, veri: sent.veri });
      await route.fulfill({ json: { surum: surum + 1 } });
    });
    await prepare(one.page);
    await one.open();
    await one.approve(username);
    await homeReady(one);
    /** Parçayı öteki TV değiştirir; bu TV uygulamaya dönünce okur. `change`: eski parçadan yenisi. */
    const remote = async (wanted, change) => {
      for (let i = 0; i < 60 && ![...parts.keys()].some((name) => name.startsWith(wanted)); i++) await one.page.waitForTimeout(50);
      const name = [...parts.keys()].find((key) => key.startsWith(wanted)) ?? wanted;
      const { surum = 0, veri } = parts.get(name) ?? {};
      parts.set(name, { surum: surum + 1, veri: change(veri, await one.tv(() => Date.now())) });
    };
    const reread = async () => {
      await one.later(5 * 60_000 + 1_000);
      const read = one.page.waitForResponse((reply) => reply.request().method() === "GET" && reply.url().includes("/tv/yedek/profil-"));
      await hide(one.tv, true);
      await hide(one.tv, false);
      await read;
      await one.page.waitForTimeout(150);
    };
    return { one, parts, remote, reread, gate };
  }
  const setPref = (name, value) => (part, at) => ({ ...part, prefs: { ...part.prefs, [name]: { value, at } } });

  /** Yetişkin kategorileri öteki TV'den kapatılınca açık kalan ekranı da kapanır; başka değişiklik ekranı değiştirmez. */
  async function adultShut() {
    const { one, remote, reread } = await withOwnBackup("kullanici", withPosters);
    const { page, key, focused, later, text, sees } = one;
    const at = () => page.evaluate(() => [...document.querySelectorAll("#app > .ekran")].filter((el) => el.checkVisibility()).map((el) => el.className.replace("ekran ", "")).join());
    await archived(one);
    await setting(one, "Altyazı görünümü"); // profil kaydı oluşsun
    await toPeople(one);
    await key("ok");
    await homeReady(one);
    const adult = async (on) => {
      await remote("profil-", setPref("adult", on));
      await reread();
    };
    await toLive(one);
    await focused("TRT 1");
    await key("yellow");
    await later(30_000);
    await adult(true);
    await sees("Yetişkin"); // ekran değişmedi, kategori geldi
    assert.match(await at(), /^canli/);

    // Ayrıntı
    await tab(one, "Filmler");
    await key("ok");
    await focused("Oynat");
    await remote("profil-", setPref("audio", "tr"));
    await reread();
    assert.match(await at(), /^ayrinti/);
    await focused("Oynat");
    await adult(false);
    await homeReady(one);
    assert.match(await at(), /ana/);
    await adult(true);
    assert.match(await at(), /ana/);

    // Arama sonuçları silinir; sonradan dönünce de eskisi görünmez
    await key("blue");
    await focused("Kanal, film, dizi ara");
    await page.fill(".ekran:not([hidden]) input", "gece");
    await page.evaluate(() => document.activeElement.dispatchEvent(new KeyboardEvent("keydown", { keyCode: 65376, bubbles: true, cancelable: true })));
    await sees("Gece Filmi");
    await adult(false);
    await homeReady(one);
    assert.match(await at(), /ana/);
    await key("blue");
    await focused("Kanal, film, dizi ara");
    assert.equal(await page.evaluate(() => document.querySelector(".ekran:not([hidden]) input").value), "");
    assert.doesNotMatch(await text(), /Gece|Bulunamadı/);
    await one.close();
  }

  /** Yedekten iki profil gelip seçilmeden kategori sayfasında kırmızı tuş bir şey gizlemez. */
  async function unchosen() {
    const { one, remote, reread } = await withOwnBackup("buyuk-arsiv");
    const { page, key, focused, sees, text } = one;
    await archived(one);
    await tab(one, "Filmler");
    await focused("Uydurma Film");
    for (let i = 0; i < 20; i++) await key("right");
    await focused("Devamını gör");
    await key("ok");
    await sees("Film Rafı 1 · 100 film");
    const person = (id, name) => ({ id, name, color: "red", made: 1, at: 1 });
    await remote("ortak", () => ({ v: 1, settings: {}, profiles: [person("a1", "Ayşe"), person("b2", "Ali")] }));
    await reread();
    await sees("Film Rafı 1 · 100 film");
    await key("red");
    await page.waitForTimeout(100);
    await sees("Film Rafı 1 · 100 film");
    assert.equal(await undoShown(one), false);
    assert.doesNotMatch(await text(), /gizlendi/);
    // Seçince yine gizlenir
    await key("back");
    await key("back");
    await sees("Kim izliyor?");
    await key("ok");
    await homeReady(one);
    await tab(one, "Filmler");
    for (let i = 0; i < 21; i++) await key("right");
    await focused("Devamını gör");
    await key("ok");
    await key("red");
    await sees("“Film Rafı 1” gizlendi");
    await one.close();
  }

  /** Sağlayıcının bir süre göndermediği kategori, o sırada başkası taşınsa da dönünce elle sıradaki yerindedir. */
  async function absentGroup() {
    /** Bu kategori listeden kalkmış. */
    let missing;
    const one = await linked("kullanici", (page) => page.route(/action=get_live_(categories|streams)/, async (route) => {
      const list = await (await route.fetch()).json();
      await route.fulfill({ json: list.filter(({ category_id }) => category_id !== missing) });
    }));
    const { key, focused, later, page } = one;
    const order = async () => (await groupNames(one)).slice(2).join(" ");
    const becomes = async (wanted) => {
      for (let i = 0; i < 60 && (await order()) !== wanted; i++) await page.waitForTimeout(50);
      assert.equal(await order(), wanted);
    };
    await choosing(one, { "Profil 1": { "sort-live": "manual", "manual-live": ["Çocuk & Aile", "Haber", "Spor", "Ulusal Kanallar"].map((name) => refId(name)) } });
    await toLive(one);
    await becomes("Çocuk & Aile Haber Spor Ulusal Kanallar");
    missing = "4";
    await later(12 * 3_600_000);
    await becomes("Haber Spor Ulusal Kanallar");
    await focused("5 Haber Denemesi");
    await key("green");
    for (let i = 0; i < 5 && !(await one.focus())[0]?.includes("aşağı taşı"); i++) await key("down");
    await focused("“Haber” aşağı taşı");
    await key("ok");
    await key("back");
    await becomes("Spor Haber Ulusal Kanallar");
    missing = undefined;
    await later(12 * 3_600_000);
    await becomes("Çocuk & Aile Spor Haber Ulusal Kanallar");
    await one.close();
  }

  /** Son bölümü biten dizi, sağlayıcı onu yenileyince "devam et"e döner; yeni bölümü yoksa ayrıntı açılır ve yine çıkar. */
  async function newEpisode() {
    /** Sağlayıcı bölümleri o an boş gönderiyor. */
    let empty = false;
    const { one, remote, reread } = await withOwnBackup("kullanici", async (page) => {
      await withPosters(page);
      await page.route(/action=get_series(&|$)/, async (route) => {
        const now = Math.round((await page.evaluate(() => Date.now())) / 1_000);
        await route.fulfill({ json: (await (await route.fetch()).json()).map((series) => ({ ...series, last_modified: String(now - 3_600) })) });
      });
      await page.route(/action=get_series_info/, (route) => (empty ? route.fulfill({ json: { info: {}, episodes: {} } }) : route.continue()));
    });
    const { page, key, focused, later } = one;
    const continued = () => page.evaluate(() => document.querySelector(".ana .raf-adi").textContent === "İzlemeye devam et");
    const account = accountTag({ kind: "xtream", base: PANEL, username: "kullanici", password: "" });
    /** Dizinin verilen bölümü iki saat önce, o günkü son bölüm olarak bitmiş. */
    const finished = async (id, episode, series = ["d1", "Pioneer One"]) => {
      await remote("profil-", (part, now) => ({
        ...part, progress: [{ account, id: series[0], name: series[1], category: "", at: now - 2 * 3_600_000, ms: 99, total: 100, over: true, episode: { id, season: 1, episode, ext: "mp4" } }],
      }));
      await reread();
    };
    await archived(one);
    await toLive(one);
    await focused("TRT 1");
    await key("yellow"); // profilin kaydı sunucuda oluşsun
    await later(30_000);
    await tab(one, "Ana sayfa");
    await homeReady(one);
    await finished("101", 1);
    assert.equal(await continued(), true);
    await key("down");
    await focused("Pioneer One");
    await key("ok");
    await filming(one, "/102.mp4");
    await key("back");
    await focused("Pioneer One");

    await later(20 * 60_000); // bellekteki ayrıntı eskisin
    await finished("102", 2);
    for (const wanted of [true, false]) {
      empty = wanted;
      await focused("Pioneer One");
      await key("ok");
      await page.waitForSelector(".ayrinti:not([hidden])");
      await key("back");
      await homeReady(one);
      // Bölümler okunamadıysa yeni bölüm olmadığı da bilinmez
      assert.equal(await continued(), wanted);
    }
    // Diziler sekmesinden açılınca da
    await finished("201", 1, ["d2", "Köy Günlükleri"]);
    assert.equal(await continued(), true);
    await tab(one, "Diziler");
    assert.ok((await shelfNames(one)).includes("İzlemeye devam et"));
    await focused("Köy Günlükleri");
    await key("ok");
    await focused("1 Sabah");
    await key("back");
    await focused("Pioneer One"); // raf kalktı, odak sonrakinin başında
    assert.ok(!(await shelfNames(one)).includes("İzlemeye devam et"));
    await one.close();
  }

  /** Ayarlar: yedek, hesabı değiştirme ve silme, her şeyi silme. */
  async function managing() {
    await mobile.erase();
    const one = await newTv(out, { backup: true });
    const { page, key, sees, focused, later, shot, tv, text } = one;
    await one.open();
    await one.approve("kullanici");
    await toLive(one);
    await focused("TRT 1");
    await key("yellow");
    await saved(one, () => later(30_000));
    await setting(one, "Yedek");
    assert.match((await one.focus())[0], /^Yedek \d+ \S+ \d\d:\d\d$/);
    assert.doesNotMatch(await text(), /Açılışta/); // tek profil
    await key("ok");
    await sees("Yedek güncel");
    await shot("75-ayarlar-yedek");

    // Kaldırılan TV: yeniden bağlanır, hesap değişmez
    for (const { id } of await mobile.tvs()) await mobile.remove(id);
    await key("ok");
    await focused("Yedek Kaldırıldı");
    await key("ok");
    await sees("Yalnızca yedeği bağla");
    await shot("76-yedegi-bagla");
    assert.ok((await mobile.backupOnly(await one.code())).id);
    await later(3_000);
    await page.waitForFunction(() => /Yedek\s*\d+ \S+ \d\d:\d\d/.test(document.querySelector(".ayarlar")?.innerText ?? ""));
    await focused("Yedek");

    // Açılışta sorma
    await toPeople(one);
    await addPerson(one, "Ayşe");
    await key("back");
    await setting(one, "Açılışta kim izliyor diye sor");
    await key("ok");
    await page.waitForTimeout(200);
    await one.open();
    await sees("Kim izliyor?");
    await focused("Profil 1");
    await key("ok");
    await sees("Favori kanallar");

    // Hesabı sil: vazgeçilir, sonra silinir; favoriler kalır
    await setting(one, "Hesabı sil");
    await key("ok");
    await sees("TV’deki IPTV hesabı ve kanal listesi silinir. Favoriler ve profiller kalır.");
    await shot("77-hesabi-sil");
    await key("back");
    await focused("Hesabı sil");
    await key("ok");
    await key("right");
    await key("ok");
    await sees("Hesabı telefondan gönderin");
    await page.waitForTimeout(200);
    assert.deepEqual((await storedKeys(one)).filter((name) => ["hesap", "liste", "arsiv"].includes(name)), []);
    await one.open();
    await sees("Hesabı telefondan gönderin");
    await one.approve("kullanici");
    await sees("Favori kanallar");

    // Her şeyi sil: süren yayın kapanır, kasada eski kayıt kalmaz; yedek durur
    await toLive(one);
    await key("ok");
    await one.playing("/1.m3u8");
    await key("back");
    const before = (await mobile.tvs()).length;
    await setting(one, "Her şeyi sil");
    await key("ok");
    await sees("Sunucudaki yedek silinmez");
    await key("right");
    await Promise.all([page.waitForNavigation(), key("ok")]);
    await sees("Hesabı telefondan gönderin");
    await page.waitForTimeout(300);
    assert.deepEqual((await storedKeys(one)).sort(), ["acik", "anahtar", "cihaz", "ortak", "profiller"]);
    assert.equal((await mobile.tvs()).length, before - 1);
    assert.equal(await tv(() => window.tv.opened.length), 0);
    await one.approve("kullanici");
    await sees("Kim izliyor?");
    await key("ok");
    await sees("Favori kanallar");
    await one.close();
  }

  /** Yeni kurulan TV'de yedekten iki profil gelirse hangisi olduğu sorulur. */
  async function whoWatches() {
    await mobile.erase();
    const first = await newTv(out, { backup: true });
    await first.open();
    await first.approve("kullanici");
    await homeReady(first);
    await toPeople(first);
    await addPerson(first, "Ayşe");
    await saved(first, () => first.key("ok"), "ortak");
    await homeReady(first);
    await toLive(first);
    await first.focused("TRT 1");
    await first.key("yellow");
    await saved(first, () => first.later(30_000));
    await first.close();

    const one = await newTv(out, { backup: true });
    await one.open();
    await one.approve("kullanici");
    await one.sees("Kim izliyor?");
    await one.key("back");
    await one.sees("ViTV’den çıkılsın mı?");
    await one.key("back");
    await one.key("right");
    await one.focused("Ayşe");
    await one.key("ok");
    await homeReady(one);
    await one.sees("Favori kanallar");
    await one.close();
  }

  /** Yedek okunamadan yapılan değişiklik eskisini ezmez; sunucu yokken uygulama çalışır. */
  async function backupTroubles() {
    await mobile.erase();
    const first = await newTv(out, { backup: true });
    await first.open();
    await first.approve("kullanici");
    await toLive(first);
    await first.focused("TRT 1");
    await first.key("yellow");
    await saved(first, () => first.later(30_000));
    await first.close();

    const one = await newTv(out, { backup: true });
    const { page, key, focused, later, sees } = one;
    await page.route(`${SITE}/tv/yedek/**`, () => {}); // yanıt hiç gelmez
    await one.open();
    await one.approve("kullanici");
    await sees("Favorileriniz ve kaldığınız yerler geliyor");
    await one.shot("70-yedek-geliyor");
    await later(8_000);
    await homeReady(one);
    await toLive(one);
    await focused("TRT 1");
    await key("down");
    await focused("Deneme Kanalı");
    await key("yellow");
    await later(30_000); // istek zaman aşımına uğrar
    assert.equal((await favouriteNames(one)).join(), "Deneme Kanalı");
    await page.unrouteAll();
    await saved(one, () => later(60_000));
    for (let i = 0; i < 40 && (await favouriteNames(one)).length < 2; i++) await page.waitForTimeout(50);
    assert.deepEqual((await favouriteNames(one)).sort(), ["Deneme Kanalı", "TRT 1"]);
    // Ana Ekran'a çıkınca 30 saniye beklenmez
    await key("down");
    await key("yellow");
    await saved(one, () => hide(one.tv, true));
    await hide(one.tv, false);
    // Telefondan kaldırılan TV çalışmayı sürdürür
    for (const { id } of await mobile.tvs()) await mobile.remove(id);
    await key("yellow");
    await Promise.all([page.waitForResponse((reply) => reply.status() === 401), later(30_000)]);
    await tab(one, "Ana sayfa");
    await homeReady(one);
    await focused("Ayrıntılar");
    await one.close();
  }
  const favouriteNames = (one) => one.page.evaluate(() => [...document.querySelectorAll(".kanal")].filter((row) => row.querySelector(".yildiz")?.checkVisibility()).map((row) => row.querySelector(".ad").textContent));

  const started = Date.now();
  const times = [];
  const failures = [];
  const timed = async (trial) => {
    const from = Date.now();
    // Biri kırılınca ötekiler de koşar; hepsi birden görünür.
    await trial().catch((error) => failures.push(`${trial.name}: ${error.stack.split("\n").filter((line) => !/node_modules|async timed|Promise.all/.test(line)).slice(0, 14).join("\n")}`));
    times.push([trial.name, Math.round((Date.now() - from) / 1000)]);
  };
  // Yalnızca adı verilenler: node uygulama.cjs bigList troubles
  const only = process.argv.slice(2);
  const chosen = (...all) => all.filter(({ name }) => only.length === 0 || only.includes(name));
  // Her deneme kendi TV'siyle çalışır; "aldım" sayımı ötekilerle karışmasın diye ilk ikisi sırayla biter.
  const first = chosen(wholeWay, lostAnswer);
  // Sunucu aynı anda en çok beş kod bekletir; bir iki tanesi bırakılmış kodlara kalır.
  const queue = chosen(measures, places, searchingTitles, bigTitles, homePage, plainHome, quickStart, watching, nextEpisodes, filmTroubles, details, longSeries, shelves, onlyChannels, bigShelves, listening, otherAccount, otherWays, brokenNet, favourites, controls, guide, logos, searching, bigSearch, zapping, plainRemote, troubles, firstFailure, bigList, shrinking, lateNetwork, slowLogos, slowStart, brokenStore, people, ownCategories, hidingByKey, hidingPlayed, sortingByKey, hidingInBigList, groupSettings, adultCategories, manyGroups, tuning, about, journal, diagnosis, crashing, wiping, unreadable, emptied, idlePlayer, adultAsleep, focusless, longEvening, adultShut, unchosen, newEpisode, absentGroup, adultPlaying);
  const mine = queue.splice(0).filter((_, i) => i % PARTS === PART - 1);
  queue.push(...mine);
  if (PART === PARTS) for (const trial of first) await timed(trial);
  // Yedek sunucuda tektir; bu denemeler başka TV yokken, sırayla koşar.
  if (PART === 1) for (const trial of chosen(restoring, restoringGroups, backupTroubles, whoWatches, twoTvs, managing)) await timed(trial);
  await Promise.all([1, 2, 3].map(async () => {
    for (let trial = queue.shift(); trial; trial = queue.shift()) await timed(trial);
  }));
  assert.equal(failures.length, 0, `\n${failures.join("\n\n")}`);
  console.log(`${Math.round((Date.now() - started) / 1000)} sn (en uzunları: ${times.sort((a, b) => b[1] - a[1]).slice(0, 4).map((one) => one.join(" ")).join(", ")})`);
}

finish(run);
