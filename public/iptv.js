import { $, busy, confirmed, connect, moment, say, signIn } from "/ortak.js";

{
  const show = (id, visible) => { $(id).hidden = !visible; };
  const chosen = (name) => document.querySelector(`input[name=${name}]:checked`)?.value;
  const nameOf = ({ kind, host, user }) => [kind === "xtream" ? "Xtream" : "M3U", host, user].filter(Boolean).join(" · ");

  const POLL_MS = 3_000;

  let signedIn = false;
  let accounts = [];
  // Kodu bulunan TV: { kod, ad }. Gönderilen her zaman budur, alanda o an yazan değil.
  let found;
  // Gönderilmiş, TV'nin alması beklenen hesap: { id, zaman, onlyBackup }.
  let sent;
  let polling;

  const call = connect({
    expired: () => {
      openStage("giris");
      say("giris-durumu", signedIn ? "Oturumun süresi doldu, yeniden giriş yapın." : "", "hata");
      signedIn = false;
      $("parola").focus();
    },
    unready: () => openStage("ayarsiz"),
  });

  function openStage(name) {
    for (const id of ["yukleniyor", "ayarsiz", "giris", "ayarlar"]) show(id, id === name);
    show("kod-formu", name === "ayarlar");
  }

  // Kod

  /** QR kodu adresin # bölümünde taşır. Sunucu yanıtlayana kadar orada kalır: girişte sayfa yenilenirse kaybolmasın. */
  function takeHash() {
    const code = /^#([a-z0-9]{8})$/i.exec(location.hash)?.[1];
    if (!code) {
      clearHash();
      return false;
    }
    $("kod").value = code;
    forgetTv();
    return true;
  }

  function clearHash() {
    if (location.hash) history.replaceState(null, "", location.pathname);
  }

  /** Açık onay da kapanır: başka bir TV için verilmişti. Gönderilmiş hesabın sonucu ekranda kalır. */
  function forgetTv() {
    if (found) say("gonder-durumu", "");
    found = undefined;
    if ($("onay").open) $("onay").close("hayir");
    show("gonder-formu", false);
    show("gonder", Boolean($("gonder-durumu").textContent));
    say("kod-durumu", "");
  }

  async function findTv() {
    const kod = $("kod").value;
    const result = await busy($("kod-bul"), "Aranıyor…", () => call("tv/kod", { kod }));
    // Yanıt beklenirken başka bir kod yazılmış ya da okutulmuş olabilir.
    if (kod !== $("kod").value || result.status === 401) return;
    if (result.status === 200) clearHash();
    if (!result.ok) return say("kod-durumu", result.text, "hata");
    // Kod TV'dekiyle karşılaştırılır, o yüzden TV'deki gibi yazılır.
    found = { kod: kod.replace(/[\s-]/g, "").toUpperCase(), ad: result.data.ad };
    sent = undefined;
    clearTimeout(polling);
    say("gonder-durumu", "");
    $("tv-adi").textContent = found.ad;
    $("tv-kodu").textContent = found.kod;
    drawAccounts();
    show("gonder-formu", true);
    show("gonder", true);
  }

  // Hesap

  function drawAccounts() {
    $("kayitli-hesaplar").replaceChildren(...accounts.map((account) => {
      const label = document.createElement("label");
      const radio = document.createElement("input");
      radio.type = "radio";
      radio.name = "hesap";
      radio.value = `kayitli:${account.id}`;
      label.append(radio, ` ${nameOf(account)}`);
      return label;
    }));
    // Kullanılan hesap sunucudan ilk sırada gelir.
    document.querySelector("input[name=hesap]").checked = true;
    drawChoice();
  }

  function drawChoice() {
    show("yeni-hesap", chosen("hesap") === "yeni");
    show("xtream-alanlari", chosen("tur") === "xtream");
    show("m3u-alanlari", chosen("tur") === "m3u");
  }

  function typedSource() {
    const kind = chosen("tur");
    const [server, username, password, url] = ["sunucu", "kullanici", "sifre", "liste"].map((id) => $(id).value.trim());
    const source = kind === "xtream" ? { kind, server, username, password } : { kind, url };
    return Object.values(source).every(Boolean) ? source : undefined;
  }

  async function send() {
    const tv = found;
    const choice = chosen("hesap");
    const onlyBackup = choice === "yedek";
    const account = accounts.find(({ id }) => choice === `kayitli:${id}`);
    const source = account ? { saved: account.id } : typedSource();
    say("gonder-durumu", "");
    if (!onlyBackup && !source) return say("gonder-durumu", "Bütün alanları doldurun.", "hata");

    $("onay-evet").className = "ana";
    const check = `TV’nizde ${tv.kod} yazmıyorsa göndermeyin.`;
    const sure = onlyBackup
      ? await confirmed("Yedek bağlansın mı?", `${tv.ad} yedeği okuyup yazabilir. TV’deki hesap değişmez. ${check}`, "Gönder")
      : await confirmed("Hesap gönderilsin mi?", `${account ? nameOf(account) : "Yazdığınız hesap"} şifresiyle birlikte ${tv.ad} adlı TV’ye gönderilir. ${check}`, "Gönder");
    if (!sure || tv !== found) return;

    const result = await busy($("gonder-dugmesi"), "Gönderiliyor…", () => call("tv/gonder", { kod: tv.kod, ...(onlyBackup ? { yalnizYedek: true } : { kaynak: source }) }));
    if (tv !== found || result.status === 401) return;
    if (result.status === 0) return say("gonder-durumu", "Yanıt alınamadı, hesap gönderilmiş olabilir. TV’ye bakın; kod hâlâ görünüyorsa yeniden deneyin.", "hata");
    if (!result.ok) return say("gonder-durumu", result.text, "hata");
    for (const id of ["kod", "sunucu", "kullanici", "sifre", "liste"]) $(id).value = "";
    forgetTv();
    sent = { ...result.data, onlyBackup };
    say("gonder-durumu", "Gönderildi, TV’nin alması bekleniyor.");
    show("gonder", true);
    follow();
  }

  /** TV hesabı alana ya da süre dolana kadar sorar. */
  function follow() {
    clearTimeout(polling);
    polling = setTimeout(async () => {
      const asked = sent;
      const result = await call("tv/durum");
      // Oturum düştüyse girişten sonra sürer.
      if (asked !== sent || result.status === 401) return;
      if (result.ok) draw(result.data);
      if (result.ok && settle(result.data)) return;
      follow();
    }, POLL_MS);
  }

  /** Gönderilen hesabın sonucu belli olduysa yazar. */
  function settle({ tvler, bekleyen, verilen }) {
    const linked = tvler.some(({ id, baglandi }) => id === sent.id && baglandi >= sent.zaman);
    if (!linked && bekleyen.includes(sent.id)) return false;
    if (linked) say("gonder-durumu", sent.onlyBackup ? "TV yedeğe bağlandı." : "TV hesabı aldı.", "iyi");
    else if (verilen.some(({ id, zaman }) => id === sent.id && zaman >= sent.zaman)) {
      say("gonder-durumu", "Hesap TV’ye ulaştı ama TV bağlandığını bildirmedi. TV’nizde hesap yoksa IPTV şifrenizi değiştirin.", "hata");
    }
    else say("gonder-durumu", `${sent.onlyBackup ? "TV yedeğe bağlanmadı." : "TV hesabı almadı."} TV’de yeni kod alıp yeniden deneyin.`, "hata");
    sent = undefined;
    return true;
  }

  // Bağlı TV'ler ve yedek

  let drawn;

  function draw(data) {
    accounts = data.hesaplar;
    // Değişmeyen liste yeniden çizilmez; klavye odağı yerinde kalsın.
    const seen = JSON.stringify([data.tvler, data.yedek]);
    if (seen === drawn) return;
    drawn = seen;
    show("tv-yok", data.tvler.length === 0);
    show("tv-listesi", data.tvler.length > 0);
    $("tv-listesi").replaceChildren(...data.tvler.map((tv) => {
      const row = document.createElement("li");
      const about = document.createElement("div");
      const name = document.createElement("b");
      name.textContent = tv.ad;
      const notes = [tv.yedek ? `Son yedek ${moment.format(tv.yedek)}` : "Henüz yedeklenmedi", `Bağlandı ${moment.format(tv.baglandi)}`];
      about.append(name, ...notes.map((text) => {
        const note = document.createElement("small");
        note.textContent = text;
        return note;
      }));
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = "Kaldır";
      button.setAttribute("aria-label", `Kaldır: ${tv.ad}`);
      button.addEventListener("click", () => remove(tv, button));
      row.append(about, button);
      return row;
    }));
    $("son-yedek").textContent = data.yedek ? `Son yedek ${moment.format(data.yedek)}` : "Henüz yedek yok.";
    $("yedek-sil").disabled = !data.yedek;
  }

  async function remove(tv, button) {
    $("onay-evet").className = "tehlike";
    if (!(await confirmed(`${tv.ad} kaldırılsın mı?`, "TV’nin yedek yetkisi kesilir. TV’deki IPTV hesabı silinmez; onu TV’de Ayarlar’dan silin.", "Kaldır"))) return;
    const result = await busy(button, "Kaldırılıyor…", () => call("tv/kaldir", { id: tv.id }));
    await report("tv-durumu", result, "TV kaldırıldı.");
  }

  $("yedek-sil").addEventListener("click", async () => {
    $("onay-evet").className = "tehlike";
    const text = "Favoriler, profiller ve kalınan yerler sunucudan silinir. TV’deki kayıtlar kalır; bağlı TV sonraki değişiklikte yeniden yedekler. Stremio eklentisi etkilenmez.";
    if (!(await confirmed("Yedek silinsin mi?", text, "Sil"))) return;
    const result = await busy($("yedek-sil"), "Siliniyor…", () => call("tv/yedek-sil", {}));
    await report("yedek-durumu", result, "Yedek silindi.");
  });

  async function report(id, result, text) {
    if (result.status === 401) return;
    if (!result.ok) return say(id, result.text, "hata");
    const fresh = await call("tv/durum");
    if (fresh.ok) draw(fresh.data);
    say(id, text, "iyi");
  }

  async function load() {
    const result = await call("tv/durum");
    if (!result.ok) {
      if (result.status !== 401 && result.status !== 503) {
        openStage("yukleniyor");
        $("yukleniyor").textContent = `${result.text} Sayfayı yenileyerek yeniden deneyebilirsiniz.`;
      }
      return;
    }
    signedIn = true;
    openStage("ayarlar");
    draw(result.data);
    if (sent && !settle(result.data)) follow();
    if ($("kod").value && !found) findTv();
  }

  // Olaylar

  signIn(call, load);
  $("kod-formu").addEventListener("submit", (event) => {
    event.preventDefault();
    findTv();
  });
  $("kod").addEventListener("input", () => {
    clearHash();
    forgetTv();
  });
  $("gonder-formu").addEventListener("submit", (event) => {
    event.preventDefault();
    send();
  });
  $("gonder-formu").addEventListener("change", drawChoice);
  $("goster").addEventListener("change", () => { $("sifre").type = $("goster").checked ? "text" : "password"; });
  addEventListener("hashchange", () => {
    if (takeHash() && signedIn) findTv();
  });

  takeHash();
  load();
}
