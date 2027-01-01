// ViTV'yi Chromium 120'de, yerel sunucu ve uydurma sağlayıcıyla, yalnızca kumanda tuşlarıyla kullanır.
//   node tv/test/tarayici/uygulama.cjs     E2E_SHOTS=<klasör> ekran görüntülerini yazar
const assert = require("node:assert/strict");
const { mkdirSync, mkdtempSync } = require("node:fs");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
const jsQR = require("jsqr").default ?? require("jsqr");
const { chromium } = require("playwright");
const { finish, serve } = require("../../../test/e2e/sunucu.cjs");

const SITE = "http://localhost:8811";
const PANEL = "http://localhost:8812";
const KEYS = { up: 38, down: 40, left: 37, right: 39, ok: 13, back: 10009, done: 65376, cancel: 65385 };
const SECRET = /\bparola\b|kullanici|localhost|8811|8812/;

/** Kullanıcının telefonu: `/iptv` sayfasının istekleri. */
async function phone() {
  const login = await fetch(`${SITE}/api/giris`, { method: "POST", headers: { "content-type": "application/json", origin: SITE }, body: JSON.stringify({ parola: "deneme-parola" }) });
  const cookie = login.headers.get("set-cookie").split(";")[0];
  const ask = async (path, body) => (await fetch(`${SITE}/api/tv/${path}`, body
    ? { method: "POST", headers: { "content-type": "application/json", origin: SITE, cookie }, body: JSON.stringify(body) }
    : { headers: { cookie } })).json();
  return {
    send: (kod, username) => ask("gonder", { kod, kaynak: { kind: "xtream", server: PANEL, username, password: "parola" } }),
    backupOnly: (kod) => ask("gonder", { kod, yalnizYedek: true }),
    tvs: async () => (await ask("durum")).tvler,
  };
}

async function run() {
  const { build } = await import("../../derle.mjs");
  const out = mkdtempSync(join(tmpdir(), "vitv-"));
  build({ server: SITE, out });
  const measured = mkdtempSync(join(tmpdir(), "vitv-olcum-"));
  build({ server: SITE, out: measured, trial: true });
  await serve({ site: SITE, panel: PANEL });
  const mobile = await phone();

  const launch = { executablePath: process.env.TIZEN9 ?? "/usr/local/bin/tizen9-chromium", viewport: { width: 1920, height: 1080 }, args: ["--no-sandbox", "--disable-web-security", "--allow-file-access-from-files"] };
  /** Boş bir TV: kaydı olmayan yeni uygulama. */
  async function newTv(folder = out) {
    const context = await chromium.launchPersistentContext("", launch);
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
    const key = (name, repeat = false) => page.evaluate(([keyCode, held]) => (document.activeElement ?? document.body).dispatchEvent(new KeyboardEvent("keydown", { keyCode, repeat: held, bubbles: true, cancelable: true })), [KEYS[name], repeat]);
    const text = () => page.evaluate(() => document.getElementById("app").innerText);
    /** Ekranda metin görünene kadar bekler; her ekranda tam bir odak olduğunu da denetler. */
    const sees = async (wanted, { secret = false } = {}) => {
      await page.waitForFunction((value) => document.getElementById("app").innerText.includes(value), wanted).catch(async () => assert.fail(`ekranda yok: ${wanted}\n${await text()}`));
      if (!secret) assert.doesNotMatch(await text(), SECRET);
    };
    const focus = () => page.evaluate(() => [...document.querySelectorAll(".odak")].filter((el) => el.checkVisibility() && !el.closest("[inert]")).map((el) => el.innerText.replace(/\s+/g, " ").trim()));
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
    const shot = async (name) => {
      if (!process.env.E2E_SHOTS) return;
      mkdirSync(process.env.E2E_SHOTS, { recursive: true });
      await page.waitForTimeout(400);
      await page.screenshot({ path: join(process.env.E2E_SHOTS, `tv-${name}.png`) });
    };
    const code = async () => {
      await page.waitForFunction(() => /\b[A-Z2-9]{4} [A-Z2-9]{4}\b/.test(document.getElementById("app").innerText));
      return /\b([A-Z2-9]{4}) ([A-Z2-9]{4})\b/.exec(await text()).slice(1).join("");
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
    return { page, open, later, approve, key, text, sees, focus, focused, tv, playing, shot, code, close };
  }

  /** Hesabı telefondan alan ve listesi açılan TV. */
  async function linked(username, prepare = async () => {}) {
    const one = await newTv();
    await prepare(one.page);
    await one.open();
    await one.approve(username);
    await one.page.waitForSelector(".kanal").catch(async () => assert.fail(`liste gelmedi: ${await one.text()}`));
    return one;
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
    await sees("Ulusal Kanallar");
    await focused("TRT 1");
    assert.doesNotMatch(await one.text(), /Yetişkin|Gece Denemesi/);
    await page.waitForFunction(() => document.querySelectorAll(".kanal canvas").length >= 1);
    await shot("2-canli");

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
    assert.equal(await tv(() => window.tv.saver.at(-1)), 0);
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

    // Yayın koparsa nedeni yazar, yeniden denenir
    await tv(() => window.tv.cut());
    await sees("Yayın kesildi. Hesap başka bir cihazda açılmış olabilir.");
    await sees("PLAYER_ERROR_CONNECTION_FAILED");
    await focused("Yeniden dene");
    assert.deepEqual(await tv(() => [window.tv.state, window.tv.saver.at(-1)]), ["NONE", 1]);
    await shot("6-koptu");
    await key("ok");
    await playing("/8.m3u8");

    // Ana Ekran'a çıkınca yayın kapanır, dönünce açılır
    const hide = (hidden) => tv((value) => { Object.defineProperty(document, "hidden", { value, configurable: true }); document.dispatchEvent(new Event("visibilitychange")); }, hidden);
    await hide(true);
    assert.equal(await tv(() => window.tv.state), "NONE");
    await tv(() => { window.tv.online = false; }); // TV uyanınca ağ hemen gelmez
    await hide(false);
    await sees("Açılıyor");
    await page.waitForTimeout(300);
    assert.equal(await tv(() => window.tv.state), "NONE");
    await tv(() => { window.tv.online = true; });
    await playing("/8.m3u8");

    // Yeniden açılış: kod istenmez; tutan biçim hatırlanır
    await one.open();
    await focused("TRT 1");
    assert.deepEqual((await mobile.tvs()).map(({ ad }) => ad), ["QE55U8000F"]);

    // HLS açılmazsa TS denenir ve hatırlanır
    await tv(() => { window.tv.refuse = ".m3u8"; });
    await key("ok");
    await playing("/1.ts");
    await one.open();
    await focused("TRT 1");
    await key("ok");
    await playing("/1.ts");
    assert.equal(await tv(() => window.tv.opened.length), 1);

    // Çıkış sorusu; çıkarken yayın kapanır
    await key("back");
    await key("back");
    await sees("ViTV’den çıkılsın mı?");
    await focused("Vazgeç");
    await shot("7-cikis");
    await key("back");
    await focused("TRT 1");
    await key("back");
    await key("right");
    await key("ok");
    assert.deepEqual(await tv(() => [window.tv.exited, window.tv.state]), [1, "NONE"]);
    await one.close();
  }

  /** Açılırken vazgeçme, açılmayan yayın, sessiz yayın. */
  async function troubles() {
    const one = await linked("kullanici");
    const { key, sees, focused, tv, playing, page } = one;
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
    await key("right");
    await focused("Listeye dön");
    await key("ok");
    await focused("TRT 1");
    await tv(() => { window.tv.refuse = undefined; window.tv.tracks = ["VIDEO"]; });
    await key("ok");
    await playing("/1.m3u8");
    await sees("TV bu yayının sesini çalamıyor.");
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
    await one.focused("TRT 1");
    assert.equal((await mobile.tvs()).length, before);
    await page.unrouteAll();
    await one.open();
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
    await key("done");
    await shot("8-kumandayla");
    await key("down");
    await key("ok");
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
    const hide = (hidden) => tv((value) => { Object.defineProperty(document, "hidden", { value, configurable: true }); document.dispatchEvent(new Event("visibilitychange")); }, hidden);
    await key("ok");
    await playing("/1.m3u8");
    await hide(true);
    await tv(() => { window.tv.online = false; });
    await hide(false);
    await sees("Açılıyor");
    await key("back");
    await focused("TRT 1");
    await tv(() => { window.tv.online = true; });
    await page.waitForTimeout(600);
    assert.deepEqual(await tv(() => [window.tv.state, window.tv.opened.length]), ["NONE", 1]);

    await page.route(`${PANEL}/**`, (route) => route.abort());
    await one.open();
    await sees("Sağlayıcı yanıt vermiyor. Son liste:");
    await focused("TRT 1");
    await page.unrouteAll();
    await one.later(60_000);
    for (let i = 0; i < 40 && (await text()).includes("yanıt vermiyor"); i++) await page.waitForTimeout(50);
    assert.doesNotMatch(await text(), /yanıt vermiyor/);
    await focused("TRT 1");
    await one.close();
  }

  /** Ölçüm derlemesi yalnızca sayı verir. */
  async function measures() {
    const one = await newTv(measured);
    await one.open();
    await one.approve("buyuk-arsiv");
    await one.page.waitForSelector(".kanal");
    const result = await one.page.evaluate(() => window.olc({ rows: 20, steps: 2, posters: 6 }));
    assert.deepEqual(Object.keys(result).sort(), ["acilisMs", "afisFetch", "afisImg", "afisSayisi", "bosBellekMb", "isikAcik", "isikKapali", "kaydirmaAcik", "kaydirmaKapali"]);
    for (const name of ["isikAcik", "isikKapali", "kaydirmaAcik", "kaydirmaKapali"]) assert.ok(result[name].kareSn > 0 && result[name].enUzunMs > 0, name);
    assert.equal(result.afisSayisi, 6);
    for (const name of ["afisFetch", "afisImg"]) assert.ok(result[name].ms >= 0 && result[name].acilmayan <= 6, name);
    assert.match(JSON.stringify(result), /^[{}"\w:,.[\]-]+$/);
    assert.doesNotMatch(JSON.stringify(result), SECRET);
    // Kumandayla başlar, sonucu ekranda durur
    for (let i = 0; i < 6; i++) await one.key("right");
    await one.page.getByText("Ölçülüyor").waitFor();
    await one.close();
  }

  async function shrinking() {
    const one = await newTv();
    const { page, later, key, focused } = one;
    await one.open();
    await one.approve("kullanici");
    await focused("TRT 1");
    await key("down");
    await key("down");
    await focused("3 Logosuz Kanal");
    /** Sonraki yenilemede bu kanallar listeden kalkar. */
    const drop = async (...ids) => {
      await page.unrouteAll();
      await page.route(/get_live_streams/, async (route) => {
        const reply = await route.fetch();
        await route.fulfill({ json: (await reply.json()).filter(({ stream_id }) => !ids.includes(stream_id)) });
      });
      await later(12 * 3_600_000);
    };
    await drop(3);
    await focused("2 Deneme Kanalı");
    await drop(1, 2, 3);
    await focused("1 ŞİMŞEK SPOR HD");
    await one.close();
  }

  const started = Date.now();
  // Yalnızca adı verilenler: node uygulama.cjs bigList troubles
  const only = process.argv.slice(2);
  const chosen = (...all) => all.filter(({ name }) => only.length === 0 || only.includes(name));
  // Her deneme kendi TV'siyle çalışır; "aldım" sayımı ötekilerle karışmasın diye ilk ikisi sırayla biter.
  for (const trial of chosen(wholeWay, lostAnswer)) await trial();
  await Promise.all(chosen(troubles, otherWays, firstFailure, bigList, shrinking, lateNetwork, measures).map((trial) => trial()));
  console.log(`${Math.round((Date.now() - started) / 1000)} sn`);
}

finish(run);
