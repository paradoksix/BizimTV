// ViTV sayfasını gerçek tarayıcıda dener; TV'nin isteklerini bu dosya gönderir.
const assert = require("node:assert/strict");
const { randomBytes } = require("node:crypto");
const { finish, openPage, serve } = require("./sunucu.cjs");

const SITE = "http://localhost:8797";
const PANEL = "http://localhost:8798";

/** Kendi anahtarıyla konuşan bir TV. */
function newTv(model) {
  const key = randomBytes(32).toString("base64url");
  const ask = async (method, path, body) => {
    const reply = await fetch(`${SITE}/tv/${path}`, {
      method,
      headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    return { status: reply.status, ...(await reply.json()) };
  };
  return {
    code: async () => (await ask("POST", "esles", { model })).kod,
    pairing: () => ask("GET", "esles"),
    taken: () => ask("DELETE", "esles"),
    read: () => ask("GET", "yedek/ortak"),
    write: (surum, veri) => ask("PUT", "yedek/ortak", { surum, veri }),
  };
}

async function run() {
  await serve({ site: SITE, panel: PANEL });
  const { browser, page, problems, shot, visible } = await openPage();
  const button = (name) => page.getByRole("button", { name, exact: true });
  const field = page.getByLabel("TV’deki kod");
  const dialog = page.getByRole("dialog");
  const choice = (name) => page.getByRole("radio", { name });
  const api = (path, body) => page.evaluate(async ([to, data]) => (await fetch(`/api/${to}`, {
    method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(data),
  })).json(), [path, body]);

  // Başlıklar
  const { headers } = await fetch(`${SITE}/iptv`);
  assert.match(headers.get("content-security-policy") ?? "", /default-src 'none'/);
  assert.equal(headers.get("referrer-policy"), "no-referrer");
  assert.equal(headers.get("x-robots-tag"), "noindex");
  assert.equal(headers.get("cache-control"), "no-store");
  assert.equal(headers.get("cross-origin-opener-policy"), "same-origin");

  // Sayfa sonucu 3 saniyede bir sorar; beklemek yerine saati ilerletilir
  await page.clock.install();
  const later = () => page.clock.fastForward(3_000);

  // QR, oturum kapalıyken okutulur: kod yenilenen sayfada ve girişten sonra da durur, bulununca adresten silinir
  const tv = newTv("QE55");
  const first = await tv.code();
  await page.goto(`${SITE}/iptv#${first}`);
  await page.getByLabel("Kurulum parolası").waitFor();
  assert.equal(await field.isVisible(), false);
  await page.reload(); // telefon, parola için başka uygulamaya geçince sayfayı yenileyebilir
  await page.getByLabel("Kurulum parolası").waitFor();
  await shot("iptv-1-giris");
  await page.getByLabel("Kurulum parolası").fill("deneme-parola");
  await button("Giriş yap").click();
  await visible("bağlanmak istiyor");
  assert.equal(await field.inputValue(), first);
  assert.equal(page.url(), `${SITE}/iptv`);
  await visible("QE55");
  await visible("TV’nizde şu an bu kod görünüyor mu?");
  assert.equal(await page.locator("#tv-kodu").innerText(), first);
  await visible("Bağlı TV yok");
  await visible("Henüz yedek yok");

  // Kayıtlı hesap yokken yazılan hesap gönderilir; eksik alan ve vazgeçme göndermez
  assert.equal(await choice("Başka hesap yaz").isChecked(), true);
  await visible("Hesap burada sınanmaz, TV bağlanınca dener.");
  await page.getByLabel("Sunucu").fill("http://panel.example:8080");
  await button("TV’ye gönder").click();
  await visible("Bütün alanları doldurun");
  await page.getByLabel("Kullanıcı adı").fill("kullanici");
  await page.getByLabel("Şifre", { exact: true }).fill("parola");
  await button("TV’ye gönder").click();
  await dialog.waitFor();
  assert.equal((await tv.pairing()).durum, "bekliyor");
  await visible(`TV’nizde ${first} yazmıyorsa göndermeyin.`);
  await shot("iptv-2-onay");
  await dialog.getByRole("button", { name: "Vazgeç" }).click();
  assert.equal((await tv.pairing()).durum, "bekliyor");
  await button("TV’ye gönder").click();
  await dialog.getByRole("button", { name: "Gönder", exact: true }).click();
  await visible("Gönderildi, TV’nin alması bekleniyor.");
  assert.equal(await button("TV’ye gönder").isVisible(), false);
  assert.equal(await field.inputValue(), "");
  assert.equal(await page.locator("#sifre").inputValue(), "");
  const { durum, kaynak } = await tv.pairing();
  assert.deepEqual([durum, kaynak], ["onay", { kind: "xtream", base: "http://panel.example:8080", username: "kullanici", password: "parola" }]);
  await tv.taken();
  await later();
  await visible("TV hesabı aldı.");
  await visible("Henüz yedeklenmedi");
  assert.equal(await page.getByText("Bağlı TV yok").isVisible(), false);

  // Sayfa açıkken okutulan yeni QR alanı yeniler; kayıtlı hesap şifresiz görünür
  const source = { kind: "xtream", server: PANEL, username: "kullanici", password: "parola" };
  const { categories } = await api("sina", { source });
  assert.ok((await api("kaydet", { source, selection: { home: [categories[0]], discover: [] } })).token);
  await page.reload();
  await field.waitFor();
  await page.evaluate((code) => { location.hash = code; }, await tv.code());
  await visible("bağlanmak istiyor");
  assert.match(await field.inputValue(), /^[A-Z2-9]{8}$/);
  assert.equal(page.url(), `${SITE}/iptv`);
  assert.equal(await choice("Xtream · localhost:8798 · ku***").isChecked(), true);
  assert.equal(await page.getByLabel("Sunucu").isVisible(), false);
  assert.doesNotMatch(await page.locator("body").innerText(), /kullanici|parola\b/);
  assert.deepEqual(await page.locator("input:not([type=radio])").evaluateAll((all) => all.map((one) => one.value).filter((value) => /^(kullanici|parola)$/.test(value))), []);
  await shot("iptv-3-kayitli-hesap");

  // Onay penceresi açıkken başka bir kod okutulursa eski onay yeni TV'ye uygulanmaz
  const other = newTv("QE65");
  await button("TV’ye gönder").click();
  await dialog.waitFor();
  await page.evaluate((code) => { location.hash = code; }, await other.code());
  await visible("QE65");
  assert.equal(await dialog.isVisible(), false);
  assert.deepEqual([(await tv.pairing()).durum, (await other.pairing()).durum], ["bekliyor", "bekliyor"]);

  // Elle, küçük harfle ve boşlukla yazılan kod
  const typed = await tv.code();
  await field.fill(`${typed.slice(0, 4)} ${typed.slice(4)}`.toLowerCase());
  assert.equal(await button("TV’ye gönder").isVisible(), false); // başka kodun formu açık kalmaz
  await button("TV’yi bul").click();
  await visible("bağlanmak istiyor");
  await button("TV’ye gönder").click();
  await dialog.getByRole("button", { name: "Gönder", exact: true }).click();
  await visible("Gönderildi");
  assert.equal((await tv.pairing()).kaynak.password, "parola");
  await tv.taken();
  await later();
  await visible("TV hesabı aldı.");

  // Yalnızca yedek
  await field.fill(await other.code());
  await field.press("Enter");
  await visible("QE65");
  await choice("Yalnızca yedeği bağla").check();
  await button("TV’ye gönder").click();
  await visible("TV’deki hesap değişmez");
  await dialog.getByRole("button", { name: "Gönder", exact: true }).click();
  await visible("Gönderildi");
  assert.equal((await other.pairing()).kaynak, null);
  await other.taken();
  await later();
  await visible("TV yedeğe bağlandı.");
  const { surum } = await other.write(0, { favoriler: [] });
  assert.ok(surum > 0);

  // TV'nin almadığı hesap
  await field.fill(await tv.code());
  await button("TV’yi bul").click();
  await button("TV’ye gönder").click();
  await dialog.getByRole("button", { name: "Gönder", exact: true }).click();
  await visible("Gönderildi");
  await tv.code(); // TV'de yeni kod istendi, onaylanan bırakıldı
  await later();
  await visible("TV hesabı almadı. TV’de yeni kod alıp yeniden deneyin.");

  // Hesabı alan ama bağlandığını bildirmeyen TV: "almadı" denmez
  await field.fill(await tv.code());
  await button("TV’yi bul").click();
  await button("TV’ye gönder").click();
  await dialog.getByRole("button", { name: "Gönder", exact: true }).click();
  await visible("Gönderildi");
  assert.equal((await tv.pairing()).durum, "onay");
  await tv.code();
  await later();
  await visible("Hesap TV’ye ulaştı ama TV bağlandığını bildirmedi. TV’nizde hesap yoksa IPTV şifrenizi değiştirin.");

  // Yanıtı yolda kaybolan gönderme: hesap gitmiş olabilir
  await field.fill(await tv.code());
  await button("TV’yi bul").click();
  await page.route("**/api/tv/gonder", async (route) => {
    await route.fetch();
    await route.abort();
  }, { times: 1 });
  await button("TV’ye gönder").click();
  await dialog.getByRole("button", { name: "Gönder", exact: true }).click();
  await visible("Yanıt alınamadı, hesap gönderilmiş olabilir. TV’ye bakın; kod hâlâ görünüyorsa yeniden deneyin.");
  assert.equal((await tv.pairing()).durum, "onay");

  // Yanlış kod
  await field.fill("AAAAAAAA");
  await button("TV’yi bul").click();
  await visible("Bu kod geçerli değil ya da süresi doldu");
  // Yarım kalan formun iletisi, başka kod yazılınca ekranda kalmaz
  await field.fill(await tv.code());
  await button("TV’yi bul").click();
  await choice("Başka hesap yaz").check();
  await choice("M3U bağlantısı").check();
  assert.deepEqual([await page.getByLabel("Liste adresi").isVisible(), await page.getByLabel("Sunucu").isVisible()], [true, false]);
  await button("TV’ye gönder").click();
  await visible("Bütün alanları doldurun");
  await choice("Xtream hesabı").check();
  await field.fill("ABC");
  assert.equal(await page.getByText("Bütün alanları doldurun").isVisible(), false);
  assert.equal(await page.getByRole("heading", { name: "Hesabı gönder" }).isVisible(), false);
  await button("TV’yi bul").click();
  await visible("Kod 8 karakterdir");

  // TV'nin adı düz metindir, işaret taşıyamaz
  const odd = newTv('<img src=x onerror="document.title=1"><b>TV</b>');
  await field.fill(await odd.code());
  await button("TV’yi bul").click();
  await visible("img srcx onerrordocument");
  await choice("Yalnızca yedeği bağla").check();
  await button("TV’ye gönder").click();
  await dialog.getByRole("button", { name: "Gönder", exact: true }).click();
  await visible("Gönderildi");
  await odd.taken();
  await later();
  await visible("TV yedeğe bağlandı.");
  assert.equal(await page.locator("main img").count(), 0);

  await page.reload();
  await visible("Son yedek");
  for (const scheme of ["light", "dark"]) {
    await page.emulateMedia({ colorScheme: scheme });
    await field.fill(await tv.code());
    await button("TV’yi bul").click();
    await visible("bağlanmak istiyor");
    await choice("Başka hesap yaz").check();
    await shot(`iptv-4-${scheme}`);
    for (const width of [340, 390, 1280]) {
      await page.setViewportSize({ width, height: 844 });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      assert.ok(overflow <= 0, `${width} genişlikte ${overflow} px taşma`);
      const small = await page.locator("button:visible, input:not([type=checkbox], [type=radio]):visible, fieldset label:visible")
        .evaluateAll((all) => all.filter((one) => one.getBoundingClientRect().height < 44).map((one) => one.textContent || one.id));
      assert.deepEqual(small, [], `${width} genişlikte küçük denetimler`);
    }
    await shot(`iptv-5-masaustu-${scheme}`);
    await page.setViewportSize({ width: 390, height: 844 });
  }

  // Kaldırılan TV yedeğe ulaşamaz
  await button("Kaldır: QE65").click();
  await visible("TV’nin yedek yetkisi kesilir. TV’deki IPTV hesabı silinmez; onu TV’de Ayarlar’dan silin.");
  assert.equal((await other.read()).status, 200);
  await dialog.getByRole("button", { name: "Kaldır", exact: true }).click();
  await visible("TV kaldırıldı.");
  assert.equal(await button("Kaldır: QE65").count(), 0);
  assert.deepEqual(await other.read(), { status: 401, hata: "tanimsiz" });

  // Yedek öteki TV için durur, sonra silinir
  assert.equal((await tv.read()).surum, surum);
  await button("Yedeği sil").click();
  await visible("bağlı TV sonraki değişiklikte yeniden yedekler. Stremio eklentisi etkilenmez.");
  await dialog.getByRole("button", { name: "Sil", exact: true }).click();
  await visible("Yedek silindi.");
  await visible("Henüz yedek yok");
  assert.deepEqual(await tv.read(), { status: 200, surum: 0, veri: null });

  // Süresi dolan oturum: yazılan kod kaybolmaz
  await field.fill(await tv.code());
  await page.context().clearCookies();
  await button("TV’yi bul").click();
  await visible("Oturumun süresi doldu");
  await page.getByLabel("Kurulum parolası").fill("deneme-parola");
  await button("Giriş yap").click();
  await visible("bağlanmak istiyor");

  await page.getByRole("link", { name: "Stremio eklentisinin ayarları ayrı sayfadadır" }).click();
  await visible("BizimTV");
  assert.equal(page.url(), `${SITE}/`);

  assert.deepEqual(problems, []);
  await browser.close();
}

finish(run);
