// Kurulum sayfasını gerçek tarayıcıda, yerel Worker ve uydurma sağlayıcıyla dener.
// Playwright bu ortamda önceden kuruludur, projenin bağımlılığı değildir.
const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const { mkdtempSync, mkdirSync } = require("node:fs");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
const { chromium } = require("playwright");

const SITE = "http://localhost:8799";
const PANEL = "http://localhost:8800";
const SHOTS = process.env.E2E_SHOTS;
const key = Buffer.from("0123456789abcdef0123456789abcdef").toString("base64");

const children = [];
function start(command, args) {
  const child = spawn(command, args, { stdio: ["ignore", "pipe", "pipe"], detached: true, env: { ...process.env, WRANGLER_SEND_METRICS: "false" } });
  child.log = "";
  for (const stream of [child.stdout, child.stderr]) stream.on("data", (chunk) => (child.log += chunk));
  children.push(child);
  return child;
}
function stopAll() {
  for (const child of children) {
    try { process.kill(-child.pid, "SIGTERM"); } catch {}
  }
}
async function ready(url, child) {
  for (let i = 0; i < 100; i++) {
    if (await fetch(url).then(() => true, () => false)) return;
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error(`${url} açılmadı\n${child.log}`);
}

async function run() {
  await ready(`${PANEL}/_sayac`, start("node", ["mock/serve.ts", "8800"]));
  const state = mkdtempSync(join(tmpdir(), "bizimtv-e2e-"));
  await ready(SITE, start("npx", [
    "wrangler", "dev", "--port", "8799", "--persist-to", state, "--show-interactive-dev-session=false",
    "--var", "SETUP_PASSWORD:deneme-parola", "--var", `CONFIG_KEY:${key}`,
  ]));

  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  page.setDefaultTimeout(10_000);
  const problems = [];
  page.on("pageerror", (error) => problems.push(`sayfa hatası: ${error.message}`));
  page.on("console", (message) => {
    // 401 yanıtını ve açılmayan logoyu tarayıcı kendiliğinden yazar; beklenen durumlardır.
    if (message.type() === "error" && !message.location().url.includes("/api/gorsel?") && !/status of 401|ERR_FAILED/.test(message.text())) problems.push(message.text());
  });
  const shot = async (name) => {
    if (!SHOTS) return;
    mkdirSync(SHOTS, { recursive: true });
    await page.screenshot({ path: join(SHOTS, `${name}.png`), fullPage: true });
  };
  const visible = (text) => page.getByText(text, { exact: false }).filter({ visible: true }).first().waitFor({ timeout: 10_000 });
  const fillSource = async (user, password) => {
    await page.getByLabel("Sunucu").fill(PANEL);
    await page.getByLabel("Kullanıcı adı").fill(user);
    await page.getByLabel("Şifre", { exact: true }).fill(password);
    await page.getByRole("button", { name: "Bağlantıyı sına" }).click();
  };

  // Başlıklar
  const headers = (await fetch(SITE)).headers;
  assert.match(headers.get("content-security-policy") ?? "", /default-src 'none'/);
  assert.equal(headers.get("referrer-policy"), "no-referrer");
  assert.equal(headers.get("x-robots-tag"), "noindex");
  assert.equal(headers.get("cache-control"), "no-store");
  const font = await fetch(`${SITE}/yazi/bricolage-grotesque-latin.woff2`);
  assert.equal(font.headers.get("cache-control"), "public, max-age=31536000, immutable");

  // Giriş
  await page.goto(SITE);
  assert.equal(await page.evaluate(() => document.fonts.load("16px 'Bricolage Grotesque'").then((faces) => faces.length > 0)), true);
  await page.getByLabel("Kurulum parolası").fill("yanlis-parola");
  await page.getByRole("button", { name: "Giriş yap" }).click();
  await visible("Parola yanlış");
  await shot("1-giris");
  await page.getByLabel("Kurulum parolası").fill("deneme-parola");
  await page.getByRole("button", { name: "Giriş yap" }).click();

  // Durum okunamazsa sayfa boş kalmaz
  await page.route("**/api/durum", (route) => route.abort());
  await page.reload();
  await visible("Sunucuya ulaşılamadı");
  await page.unroute("**/api/durum");
  await page.reload();

  // Kaynak; başarısız sınama, önceki başarılı sınamayı kaydedilebilir bırakmaz
  await page.getByLabel("Sunucu").waitFor();
  await visible("Kurulum üç adımda biter");
  assert.equal(await page.getByRole("navigation", { name: "Bölümler" }).isVisible(), false);
  await fillSource("buyuk", "parola");
  await visible("200 kategori");
  const kind = (name) => page.getByRole("radio", { name, exact: true });
  assert.equal(await kind("Film").isVisible(), false); // arşivi olmayan kaynak
  await fillSource("kullanici", "yanlis");
  await visible("Kullanıcı adı ya da şifre yanlış");
  assert.equal(await page.getByRole("button", { name: "Kaydet", exact: true }).isVisible(), false);
  await fillSource("kullanici", "parola");
  await visible("Hesap etkin");
  const box = (category, column) => page.getByRole("checkbox", { name: `${category}: ${column}`, exact: true });
  assert.equal(await box("Yetişkin", "Keşfet'te").isChecked(), false);
  assert.equal(await box("Haber", "Keşfet'te").isChecked(), true);
  assert.equal(await box("Spor", "Ana sayfada").isChecked(), false);

  // Kategoriler
  const save = page.getByRole("button", { name: "Kaydet", exact: true });
  assert.equal(await save.isDisabled(), true);
  await visible("Ana sayfa için en az bir kategori seçin");
  await box("Spor", "Ana sayfada").check();
  await box("Çocuk & Aile", "Ana sayfada").check();
  await page.getByLabel("Kategori ara").fill("cocuk");
  assert.equal(await box("Spor", "Ana sayfada").isVisible(), false);
  assert.equal(await box("Çocuk & Aile", "Ana sayfada").isVisible(), true);
  await page.getByLabel("Kategori ara").fill("olmayan");
  await visible("Bu adla kategori yok");
  await page.getByLabel("Kategori ara").fill("");
  assert.equal(await page.getByText("Bu adla kategori yok").isVisible(), false);
  // Film ve dizi rafları; işaretler sekme değişince durur, aynı adlı raflar karışmaz
  await kind("Film").check();
  await visible("3 kategori");
  assert.equal(await box("Spor", "Ana sayfada").count(), 0);
  assert.equal(await box("Yerli", "Keşfet'te").isChecked(), true);
  assert.equal(await box("Yetişkin Filmler", "Keşfet'te").isChecked(), false);
  assert.match(await page.locator("#satirlar").innerText(), /Klasikler\s+2 film/);
  await box("Yerli", "Ana sayfada").check();
  await kind("Dizi").check();
  assert.equal(await box("Yerli", "Ana sayfada").isChecked(), false);
  assert.match(await page.locator("#satirlar").innerText(), /Yerli\s+2 dizi/);
  await kind("Canlı").check();
  assert.equal(await box("Spor", "Ana sayfada").isChecked(), true);
  assert.deepEqual(await page.locator("#onizleme span").allInnerTexts(), ["Spor", "Çocuk & Aile", "Yerli – Film"]);
  await visible("Ana sayfada 3 / 10 satır");
  // Görseller kaydetmeden önce de gelir; logosu olmayan ve açılmayan kanal ilk harfiyle durur
  const tiles = (row) => page.locator("#onizleme > div", { hasText: row }).locator("i");
  const loaded = (row, count) => page.waitForFunction(([name, wanted]) => {
    const line = [...document.querySelectorAll("#onizleme > div")].find((one) => one.querySelector("span").textContent === name);
    return line && line.querySelectorAll("canvas").length === wanted;
  }, [row, count]);
  await loaded("Spor", 2);
  // Kırmızı zeminli dikey karttan yalnızca sarı logo kalır; kare de zeminsizdir, logo kesilmez
  assert.deepEqual(await tiles("Spor").first().evaluate((tile) => {
    const { width, height, offsetHeight } = tile.firstChild;
    return [width, height, [...tile.firstChild.getContext("2d").getImageData(8, 4, 1, 1).data], getComputedStyle(tile).backgroundColor, offsetHeight <= tile.offsetHeight];
  }), [16, 8, [255, 209, 92, 255], "rgba(0, 0, 0, 0)", true]);
  await box("Ulusal Kanallar", "Ana sayfada").check();
  await loaded("Ulusal Kanallar", 1);
  await page.waitForFunction(() => document.querySelector("#onizleme").innerText.includes("D"));
  assert.deepEqual(await tiles("Ulusal Kanallar").allInnerTexts(), ["", "D", "L"]);
  await box("Ulusal Kanallar", "Ana sayfada").uncheck();
  // Kaydet, uzun listede de ekranda kalır
  await page.locator("#satirlar tr").first().scrollIntoViewIfNeeded();
  assert.equal(await save.evaluate((button) => button.getBoundingClientRect().bottom <= innerHeight), true);
  await page.waitForFunction(() => !document.querySelector("#kaydet").disabled);
  await kind("Film").check();
  await shot("2-kategoriler");
  await save.click();

  // Kurulum bağlantısı
  const link = page.getByRole("link", { name: "Stremio'da kur" });
  await link.waitFor();
  const href = await link.getAttribute("href");
  assert.match(href, /^stremio:\/\/localhost:8799\/[\w-]{43}\/manifest\.json$/);
  const address = await page.getByLabel("Eklenti adresi").inputValue();
  const manifest = await (await fetch(address)).json();
  assert.deepEqual(manifest.catalogs.slice(0, 3).map((c) => [c.type, c.name]), [["tv", "Spor"], ["tv", "Çocuk & Aile"], ["movie", "Yerli"]]);
  await visible("Sync addons");
  // Bölüm çubuğu yalnızca ekrandaki bölümlere götürür
  const bar = page.getByRole("navigation", { name: "Bölümler" });
  assert.deepEqual(await bar.getByRole("link").allInnerTexts(), ["Kaynak", "Kategoriler", "Film ve diziler", "TV’ye ekleme", "Oynatma", "Bakım"]);
  await bar.getByRole("link", { name: "Bakım" }).click();
  await page.locator("#bolum-cubugu a[aria-current]", { hasText: "Bakım" }).waitFor();
  await shot("3-kayitli");

  // Yeniden açınca bilgiler görünmez, seçim durur
  await page.reload();
  await box("Spor", "Ana sayfada").waitFor();
  assert.equal(await box("Spor", "Ana sayfada").isChecked(), true);
  assert.equal(await box("Haber", "Ana sayfada").isChecked(), false);
  await visible("ku***");
  await loaded("Spor", 2);
  assert.doesNotMatch(await page.locator("body").innerText(), /kullanici/);
  assert.deepEqual(await page.locator("#sunucu, #kullanici, #sifre, #liste").evaluateAll((all) => all.map((i) => i.value)), ["", "", "", ""]);

  // Eşleştirmenin ilerleyişi ve denetlenmesi. Katalog gerçek bir site olduğu için yanıtı burada uydurulur.
  const status = await (await page.request.get(`${SITE}/api/durum`)).json();
  assert.equal(status.library.titles, 6);
  const progress = (library) => page.route("**/api/durum", (route) => route.fulfill({ json: { ...status, library } }));
  await progress({ titles: 3, matched: 1, waiting: 1 });
  await page.reload();
  await visible("Eşleşen: 1 / 3 · Eşleştirme sürüyor, 1 ad kaldı");
  await page.unroute("**/api/durum");
  await progress({ titles: 3, matched: 2, waiting: 0 });
  await page.reload();
  await visible("Eşleşen: 2 / 3 · Bitti; 1 ad eşleşmedi");
  assert.equal(await page.getByText("Eşleştirme sürüyor").isVisible(), false);
  // 25 eşleşen, 12 eşleşmeyen: liste sayfa sayfa gezilir, yapım adları sonradan dolar
  const film = (i) => ({ kind: "movie", name: `Uydurma Film ${i} [TR Dublaj]`, state: "eslesti", imdb: `tt00${1000 + i}` });
  await page.route("**/api/eslesme-listesi", (route) => route.fulfill({ json: { liste: [
    ...Array.from({ length: 25 }, (_, i) => film(i + 1)),
    ...Array.from({ length: 12 }, (_, i) => ({ kind: "movie", name: `<b>Köyün Traktörü ${i + 1}</b>`, state: i % 2 ? "bulunamadi" : "bilgi-yok" })),
    { kind: "movie", name: "Sırada Bekleyen", state: "bekliyor" },
  ] } }));
  const asked = [];
  await page.route("**/api/eslesmeler", (route) => {
    const { yapimlar } = route.request().postDataJSON();
    asked.push(yapimlar.length);
    return route.fulfill({ json: { adlar: Object.fromEntries(yapimlar.map(({ imdb }) => [imdb, `Found ${imdb} (1968)`])) } });
  });
  const matched = page.locator("#eslesenler li");
  const unmatched = page.locator("#eslesmeyenler li");
  const pager = page.getByRole("navigation", { name: "Sayfalar" });
  const [back, next] = ["Geri", "İleri"].map((name) => pager.getByRole("button", { name }));
  const jump = pager.getByRole("combobox", { name: "Sayfa" });
  const size = page.getByLabel("Sayfa başına");
  const seenRows = async () => [await matched.count(), await unmatched.count(), await jump.locator("option:checked").innerText()];
  await page.getByRole("button", { name: "Eşleşmeleri denetle" }).click();
  await visible("Found tt001001 (1968)");
  assert.match(await matched.first().innerText(), /Uydurma Film 1 \[TR Dublaj\]\s+Found tt001001 \(1968\)/);
  assert.equal(await matched.first().locator("a").getAttribute("href"), "https://www.imdb.com/title/tt001001/");
  await visible("<b>Köyün Traktörü 1</b>");
  assert.equal(await page.getByText("Sırada Bekleyen").count(), 0);
  await visible("Eşleşenler (25)");
  await visible("Eşleşmeyenler (12)");
  assert.deepEqual(await seenRows(), [10, 10, "1 / 3"]);
  assert.deepEqual([await back.isDisabled(), await next.isDisabled()], [true, false]);
  // Sayfa değiştirici listeye ortalı, sayfa boyu sağa yaslıdır
  for (const width of [340, 390, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    const place = await page.evaluate(() => {
      const [list, turner, sizer] = ["#eslesenler", "#sayfalar", "#sayfa-boyu"].map((id) => document.querySelector(id).getBoundingClientRect());
      return [Math.abs((list.left + list.right) / 2 - (turner.left + turner.right) / 2), Math.abs(list.right - sizer.right), sizer.top - list.bottom];
    });
    assert.ok(place[0] <= 1 && place[1] <= 1 && place[2] > 0, `${width} genişlikte sayfa değiştirici kaymış: ${place}`);
  }
  await shot("6-eslesmeler-masaustu");
  await page.setViewportSize({ width: 390, height: 844 });
  await shot("6-eslesmeler");
  // Küçülür, büyür
  const summary = page.locator("#ornekler summary");
  await summary.click();
  assert.deepEqual([await matched.first().isVisible(), await jump.isVisible()], [false, false]);
  await summary.click();
  assert.equal(await matched.first().isVisible(), true);
  await next.click();
  assert.deepEqual(await seenRows(), [10, 2, "2 / 3"]);
  await jump.selectOption({ label: "3 / 3" });
  assert.deepEqual(await seenRows(), [5, 0, "3 / 3"]);
  await visible("Bu sayfada eşleşmeyen yok");
  assert.equal(await next.isDisabled(), true);
  await page.waitForFunction(() => {
    const { top } = document.querySelector("#ornekler").getBoundingClientRect();
    return top >= 0 && top < innerHeight / 2;
  });
  await visible("Found tt001025 (1968)");
  await back.click();
  assert.deepEqual(await seenRows(), [10, 2, "2 / 3"]);
  // Sayfa boyu değişince bakılan yapım ekranda kalır
  assert.deepEqual(await size.locator("option").allInnerTexts(), ["10", "20", "50", "100"]);
  await jump.selectOption({ label: "3 / 3" });
  await size.selectOption("20");
  assert.deepEqual(await seenRows(), [5, 0, "2 / 2"]);
  await size.selectOption("100");
  assert.deepEqual(await seenRows(), [25, 12, "1 / 1"]);
  assert.deepEqual([await back.isDisabled(), await next.isDisabled()], [true, true]);
  assert.ok(asked.every((count) => count <= 25));
  assert.equal(asked.reduce((sum, count) => sum + count, 0), 25); // gelen ad yeniden sorulmaz
  await page.unroute("**/api/durum");
  await page.unroute("**/api/eslesmeler");
  await page.unroute("**/api/eslesme-listesi");
  await page.reload();
  await box("Spor", "Ana sayfada").waitFor();

  // Tek bağlantı uyarısı ve son açılışlar
  await visible("Bu hesap aynı anda tek yayın verir");
  assert.equal(await page.getByRole("heading", { name: "Son açılışlar" }).isVisible(), false);
  const open = (file, headers) => fetch(address.replace("manifest.json", `yayin/${file}`), { headers, redirect: "manual" });
  await open("x1.ts", { "user-agent": "Mozilla/5.0 (SMART-TV; Linux; Tizen 9.0)" });
  await open("x4.ts?s=deneme01&n=1", { "user-agent": "libmpv" });
  await open("x4.ts", { "user-agent": "node-fetch/1.0", range: "bytes=0-0" });
  await page.reload();
  await page.getByRole("heading", { name: "Son açılışlar" }).waitFor();
  const openings = () => page.locator("#acilislar li").allInnerTexts();
  const seen = await openings();
  assert.equal(seen.length, 3);
  assert.match(seen[0], /ŞİMŞEK SPOR HD[^]*Stremio yan isteği · Geri çevrildi/);
  assert.match(seen[1], /ŞİMŞEK SPOR HD[^]*Bilgisayar · Açıldı[^]*libmpv/);
  assert.match(seen[2], /TRT 1[^]*TV · Açıldı[^]*Tizen 9\.0/);
  await open("x4.ts?s=deneme01&n=2", { "user-agent": "libmpv" });
  await page.getByRole("button", { name: "Güncelle" }).click();
  await visible("Yeniden bağlandı");
  await shot("5-acilislar");

  // Yalnızca seçim değişikliği
  await box("Çocuk & Aile", "Ana sayfada").uncheck();
  await box("Haber", "Ana sayfada").check();
  await page.waitForFunction(() => !document.querySelector("#kaydet").disabled);
  await save.click();
  await visible("Kaydedildi");
  const changed = await (await fetch(address)).json();
  assert.deepEqual([changed.version, ...changed.catalogs.slice(0, 2).map((c) => c.name)], ["1.0.2", "Spor", "Yerli"]);
  assert.equal(changed.catalogs[2].name, "Haber");

  // Oynatma ayarları
  const firstStream = async () => (await (await fetch(address.replace("manifest.json", "stream/tv/bizimtv%3Ax1.json"))).json()).streams[0].description;
  assert.equal(await firstStream(), "HLS");
  assert.equal(await page.getByLabel("Program saatleri").inputValue(), "0");
  await page.getByRole("radio", { name: "TS" }).check();
  await page.getByLabel("Program saatleri").selectOption({ label: "1 saat 30 dakika ileri" });
  await page.getByLabel("Filmlerde gömülü altyazıyı dene").check();
  await page.getByRole("button", { name: "Oynatmayı kaydet" }).click();
  await visible("Oynatma ayarları kaydedildi");
  assert.equal(await firstStream(), "TS");
  await page.reload();
  await box("Spor", "Ana sayfada").waitFor();
  assert.equal(await page.getByRole("radio", { name: "TS" }).isChecked(), true);
  assert.equal(await page.getByLabel("Program saatleri").inputValue(), "90");
  assert.equal(await page.getByLabel("Filmlerde gömülü altyazıyı dene").isChecked(), true);
  await shot("7-oynatma");
  // Sağlayıcı tek biçim veriyorsa seçim kapalıdır ve o biçim seçili görünür; kayıtlı tercih değişmez
  await page.route("**/api/durum", async (route) => {
    const reply = await route.fetch();
    const body = await reply.json();
    await route.fulfill({ response: reply, json: { ...body, account: { ...body.account, formats: ["m3u8"] } } });
  });
  await page.reload();
  await visible("Sağlayıcınız yalnızca HLS veriyor");
  assert.equal(await page.getByRole("radio", { name: "HLS" }).isDisabled(), true);
  assert.equal(await page.getByRole("radio", { name: "HLS" }).isChecked(), true);
  await page.locator("#oynatma").scrollIntoViewIfNeeded();
  await shot("9-tek-bicim");
  await page.getByRole("button", { name: "Oynatmayı kaydet" }).click();
  await visible("Oynatma ayarları kaydedildi");
  assert.equal(await firstStream(), "TS");
  await page.unroute("**/api/durum");
  await page.reload();
  await box("Spor", "Ana sayfada").waitFor();

  // Yenileme kaydedilmemiş seçimi silmez
  await box("Ulusal Kanallar", "Ana sayfada").check();
  await page.getByRole("button", { name: "Listeyi yenile" }).click();
  await visible("Önce seçiminizi kaydedin");
  assert.equal(await box("Ulusal Kanallar", "Ana sayfada").isChecked(), true);
  await box("Ulusal Kanallar", "Ana sayfada").uncheck();
  await page.reload();
  await box("Spor", "Ana sayfada").waitFor();

  // Yenileme ve adres değiştirme
  await page.getByRole("button", { name: "Listeyi yenile" }).click();
  await visible("Liste yenilendi");
  await page.getByRole("button", { name: "Bağlantıyı değiştir" }).click();
  await page.getByRole("button", { name: "Vazgeç" }).click();
  assert.equal((await fetch(address)).status, 200);
  await page.getByRole("button", { name: "Bağlantıyı değiştir" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Değiştir" }).click();
  await visible("Yeni bağlantı hazır");
  assert.equal((await fetch(address)).status, 404);

  // Düzenleme formu dolu açılır, şifre gelmez; değişmeyen hesap şifresiz sınanır
  await page.getByRole("button", { name: "Kaynağı düzenle" }).click();
  assert.deepEqual(await page.locator("#sunucu, #kullanici, #sifre").evaluateAll((all) => all.map((i) => i.value)), [PANEL, "kullanici", ""]);
  await page.getByRole("button", { name: "Bağlantıyı sına" }).click();
  await visible("Hesap etkin · bitiş");
  await page.getByLabel("Kullanıcı adı").fill("html");
  await page.getByRole("button", { name: "Bağlantıyı sına" }).click();
  await visible("şifreyi de yazın");
  // İkinci kaynak eklenir, öncekine tek düğmeyle dönülür
  await page.getByLabel("Şifre", { exact: true }).fill("parola");
  await page.getByRole("button", { name: "Bağlantıyı sına" }).click();
  await visible("<img src=x");
  await box("<img src=x onerror=window.bozuldu=1>", "Ana sayfada").check();
  await page.waitForFunction(() => !document.querySelector("#kaydet").disabled);
  await save.click();
  await visible("Kayıtlı diğer kaynaklar");
  await shot("8-kaynaklar");
  await page.getByRole("button", { name: /^Bu kaynağa geç/ }).click();
  await visible("Kaynak değişti");
  await loaded("Spor", 2);
  assert.equal(await box("Spor", "Ana sayfada").isChecked(), true);
  await page.getByRole("button", { name: /^Kaldır/ }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Kaldır" }).click();
  await visible("Kaynak kaldırıldı");
  assert.equal(await page.getByText("Kayıtlı diğer kaynaklar").isVisible(), false);

  // Tam eşleşme listesi
  const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Tam listeyi indir" }).click()]);
  const lines = require("node:fs").readFileSync(await download.path(), "utf8").split("\r\n");
  assert.equal(lines.length, 7);
  assert.match(lines[1], /^[^\t]+\tFilm\t[^\t]+\t(tt\d+)?$/);

  // Çok kategorili kaynak ve HTML içeren ad
  await page.getByRole("button", { name: "Yeni kaynak ekle" }).click();
  await fillSource("buyuk", "parola");
  await box("Büyük Kategori 199", "Keşfet'te").waitFor();
  await visible("200 kategori");
  await fillSource("html", "parola");
  await visible("<img src=x");
  assert.equal(await page.evaluate(() => window.bozuldu), undefined);

  // Silme
  await page.getByRole("button", { name: "Her şeyi sil" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Sil" }).click();
  await visible("Silindi");
  assert.equal(await page.getByRole("heading", { name: "Oynatma" }).isVisible(), false);
  assert.equal(await page.getByRole("heading", { name: "Son açılışlar" }).isVisible(), false);
  assert.equal(await page.getByRole("button", { name: "Eşleşmeleri denetle" }).isVisible(), false);
  assert.equal(await page.getByRole("link", { name: "Stremio'da kur" }).isVisible(), false);

  // Yatay taşma yok, masaüstü
  for (const width of [340, 390, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    assert.ok(overflow <= 0, `${width} genişlikte ${overflow} px taşma`);
    const lefts = await page.locator("h1, header p, #kaynak h2").evaluateAll((all) => all.map((e) => Math.round(e.getBoundingClientRect().left)));
    assert.equal(new Set(lefts).size, 1, `${width} genişlikte sol kenarlar farklı: ${lefts}`);
  }
  await fillSource("kullanici", "parola");
  await visible("Hesap etkin");
  await box("Spor", "Ana sayfada").check();
  await box("Haber", "Ana sayfada").check();
  await kind("Film").check();
  await shot("4-masaustu");

  assert.deepEqual(problems, []);
  await browser.close();
}

run().then(
  () => { stopAll(); console.log("e2e: tamam"); process.exit(0); },
  (error) => { console.error(error); for (const child of children) console.error(child.log.slice(-1500)); stopAll(); process.exit(1); },
);
