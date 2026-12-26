"use strict";
{
  const $ = (id) => document.getElementById(id);
  const show = (id, visible) => { $(id).hidden = !visible; };

  // Sınanmış ama henüz kaydedilmemiş kaynak yalnızca burada, bellekte durur.
  let pendingSource;
  let categories = [];
  let home = [];
  let discover = new Set();
  let dirty = false;
  // Kayıtlı profilin son hâli; başarısız bir sınamadan sonra buna dönülür.
  let saved;

  function say(id, text, kind = "") {
    $(id).textContent = text;
    $(id).dataset.tur = kind;
  }

  /** Sunucudan gelen her yanıtı {ok, status, body} biçimine getirir; ağ hatası da bir yanıttır. */
  async function call(path, body) {
    try {
      const reply = await fetch(`/api/${path}`, body === undefined ? {} : {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await reply.json();
      if (reply.status === 401 && path !== "giris") {
        openLogin(path === "durum" ? "" : "Oturumun süresi doldu, yeniden giriş yapın.");
        return { ok: false, status: 401, text: "" };
      }
      if (reply.status === 503) openStage("ayarsiz");
      return { ok: reply.ok && !data.hata, status: reply.status, data, text: data.metin ?? "Bir şeyler ters gitti, yeniden deneyin.", retry: reply.headers.get("retry-after") };
    } catch {
      return { ok: false, status: 0, text: "Sunucuya ulaşılamadı, yeniden deneyin." };
    }
  }

  async function busy(button, label, work) {
    const before = button.textContent;
    button.disabled = true;
    button.textContent = label;
    try {
      return await work();
    } finally {
      button.textContent = before;
      button.disabled = false;
    }
  }

  function openStage(name) {
    show("yukleniyor", name === "yukleniyor");
    for (const id of ["ayarsiz", "giris", "ayarlar"]) show(id, id === name);
  }

  function openLogin(message) {
    openStage("giris");
    say("giris-durumu", message, message ? "hata" : "");
    $("parola").focus();
  }

  function confirmed(title, text, action) {
    $("onay-basligi").textContent = title;
    $("onay-metni").textContent = text;
    $("onay-evet").textContent = action;
    $("onay").returnValue = "";
    $("onay").showModal();
    return new Promise((resolve) => {
      $("onay").addEventListener("close", () => resolve($("onay").returnValue === "evet"), { once: true });
    });
  }

  const day = new Intl.DateTimeFormat("tr-TR", { day: "2-digit", month: "2-digit", year: "numeric" });
  const moment = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });

  const second = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", second: "2-digit" });

  function describe(account) {
    if (account.status !== "active") return "Liste okundu";
    return [
      "Hesap etkin",
      account.expiresAt ? `bitiş ${day.format(account.expiresAt)}` : "süresiz",
      ...(account.maxConnections ? [`aynı anda ${account.maxConnections} yayın`] : []),
    ].join(" · ");
  }

  const ERRORS = {
    auth: "Kullanıcı adı ya da şifre yanlış", expired: "Hesabın süresi dolmuş", disabled: "Hesap etkin değil",
    refused: "Sağlayıcı bağlantıyı reddetti", unreachable: "Sağlayıcı yanıt vermiyor",
    bad_response: "Sağlayıcı anlaşılmayan bir yanıt verdi", too_large: "Liste çok büyük", empty: "Listede canlı kanal yok",
  };

  // Kategoriler

  function draw() {
    const rows = categories.map(({ id, name, count }) => {
      const row = document.createElement("tr");
      row.dataset.ad = plain(name);
      const title = document.createElement("th");
      title.scope = "row";
      const size = document.createElement("small");
      size.textContent = ` ${count.toLocaleString("tr-TR")} kanal`;
      title.append(name, size);
      row.append(title, tick(name, "Ana sayfada", home.includes(id), (on) => {
        home = on ? [...home, id] : home.filter((other) => other !== id);
      }), tick(name, "Keşfet'te", discover.has(id), (on) => {
        if (on) discover.add(id); else discover.delete(id);
      }));
      return row;
    });
    $("satirlar").replaceChildren(...rows);
    $("kategori-sayisi").textContent = `${categories.length} kategori`;
    filter();
  }

  function tick(name, column, checked, change) {
    const cell = document.createElement("td");
    const label = document.createElement("label");
    const box = document.createElement("input");
    box.type = "checkbox";
    box.checked = checked;
    box.setAttribute("aria-label", `${name}: ${column}`);
    box.addEventListener("change", () => {
      change(box.checked);
      dirty = true;
      say("kayit-durumu", "");
      refreshChoice();
    });
    label.append(box);
    cell.append(label);
    return cell;
  }

  const plain = (text) => text.toLocaleLowerCase("tr").replaceAll("ı", "i").normalize("NFD").replace(/\p{M}/gu, "");

  function filter() {
    const wanted = plain($("ara").value.trim());
    for (const row of $("satirlar").children) row.hidden = !row.dataset.ad.includes(wanted);
  }

  function selection() {
    const known = new Map(categories.map(({ id, name }) => [id, { id, name }]));
    return {
      home: home.flatMap((id) => known.get(id) ?? []),
      discover: categories.filter(({ id }) => discover.has(id)).map(({ id, name }) => ({ id, name })),
    };
  }

  let measuring;
  function refreshChoice() {
    const chosen = selection();
    $("onizleme").replaceChildren(...chosen.home.map(({ name }) => {
      const row = document.createElement("div");
      const title = document.createElement("span");
      title.textContent = name;
      row.append(title, document.createElement("i"));
      return row;
    }));
    $("kaydet").disabled = true;
    clearTimeout(measuring);
    measuring = setTimeout(async () => {
      const result = await call("boyut", { selection: chosen });
      if (!result.data?.max) return say("kayit-durumu", result.text, "hata");
      const share = result.data.bytes / result.data.max;
      $("yer").value = share;
      $("yer-orani").textContent = `%${Math.ceil(share * 100)}`;
      if (result.data.hata) say("kayit-durumu", result.data.metin, dirty ? "hata" : "");
      $("kaydet").disabled = Boolean(result.data.hata) || !(dirty || pendingSource);
    }, 300);
  }

  function openCategories(list, chosen) {
    categories = list;
    home = chosen.home.map(({ id }) => id);
    discover = new Set(chosen.discover.map(({ id }) => id));
    show("kategoriler", true);
    draw();
    refreshChoice();
  }

  // Durum

  function openAddress(token) {
    show("kur", true);
    $("kur-baglantisi").href = `stremio://${location.host}/${token}/manifest.json`;
    $("adres").value = `${location.origin}/${token}/manifest.json`;
    say("adres-durumu", "");
  }

  const RESULTS = { acildi: "Açıldı", yeniden: "Yeniden bağlandı", geri: "Geri çevrildi", durdu: "Çok sık kesildi, bırakıldı", devretti: "Başka cihaz açtı, bırakıldı" };

  function deviceOf({ client, agent }) {
    if (client === "probe") return "Stremio yan isteği";
    if (client === "mpv") return "Bilgisayar";
    return /tizen|smart-?tv|samsung/i.test(agent) ? "TV" : "Diğer";
  }

  function drawOpenings(openings) {
    show("acilislar", openings.length > 0);
    $("acilis-listesi").replaceChildren(...openings.map((opening) => {
      const row = document.createElement("li");
      const title = document.createElement("b");
      title.textContent = opening.channel;
      const what = document.createElement("small");
      what.textContent = `${second.format(opening.at)} · ${deviceOf(opening)} · ${RESULTS[opening.result]}`;
      const agent = document.createElement("small");
      agent.textContent = opening.agent;
      row.append(title, what, ...(opening.agent ? [agent] : []));
      return row;
    }));
  }

  function openForm(open) {
    show("kaynak-formu", open);
    show("kaynak-ozeti", !open);
    say("kaynak-durumu", "");
  }

  async function load() {
    const result = await call("durum");
    if (!result.ok) {
      if (result.status !== 401 && result.status !== 503) {
        openStage("yukleniyor");
        $("yukleniyor").textContent = `${result.text} Sayfayı yenileyerek yeniden deneyebilirsiniz.`;
      }
      return;
    }
    const { source, account, lastError, fetchedAt, categories: list, selection: chosen, token, openings } = result.data;
    pendingSource = undefined;
    dirty = false;
    saved = source ? { list, chosen } : undefined;
    openStage("ayarlar");
    openForm(!source);
    show("bakim", Boolean(source));
    show("kur", Boolean(source));
    show("kategoriler", Boolean(source));
    drawOpenings(source ? openings : []);
    if (!source) {
      $("kaynak-adi").textContent = $("kaynak-hesabi").textContent = $("adres").value = "";
      return;
    }

    $("kaynak-adi").textContent = [source.kind === "xtream" ? "Xtream" : "M3U", source.host, source.user].filter(Boolean).join(" · ");
    const read = `son yenileme ${moment.format(fetchedAt)}`;
    $("kaynak-hesabi").textContent = lastError ? `${ERRORS[lastError] ?? "Liste yenilenemedi"} · ${read}` : `${describe(account)} · ${read}`;
    show("tek-baglanti", account?.maxConnections === 1);
    openAddress(token);
    openCategories(list, chosen);
  }

  // Olaylar

  $("giris-formu").addEventListener("submit", async (event) => {
    event.preventDefault();
    const result = await busy(event.submitter, "Giriş yapılıyor…", () => call("giris", { parola: $("parola").value }));
    if (result.ok) {
      $("parola").value = "";
      say("giris-durumu", "");
      return load();
    }
    const minutes = Math.ceil(Number(result.retry) / 60);
    say("giris-durumu", {
      401: "Parola yanlış.",
      429: `Çok fazla yanlış deneme oldu. ${minutes} dakika sonra yeniden deneyin.`,
    }[result.status] ?? result.text, "hata");
  });

  for (const radio of document.getElementsByName("tur")) {
    radio.addEventListener("change", () => {
      show("xtream-alanlari", radio.value === "xtream");
      show("m3u-alanlari", radio.value === "m3u");
    });
  }

  $("goster").addEventListener("change", () => { $("sifre").type = $("goster").checked ? "text" : "password"; });

  $("acilis-guncelle").addEventListener("click", async () => {
    // Yalnızca bu bölüm yenilenir; kaydedilmemiş seçim silinmez.
    const result = await busy($("acilis-guncelle"), "Alınıyor…", () => call("durum"));
    if (result.ok) drawOpenings(result.data.openings);
  });

  $("kaynak-degistir").addEventListener("click", () => openForm(true));

  $("kaynak-formu").addEventListener("submit", async (event) => {
    event.preventDefault();
    const source = document.querySelector("input[name=tur]:checked").value === "xtream"
      ? { kind: "xtream", server: $("sunucu").value, username: $("kullanici").value, password: $("sifre").value }
      : { kind: "m3u", url: $("liste").value };
    say("kaynak-durumu", "Sağlayıcıya bağlanılıyor, büyük listelerde bir dakika sürebilir.");
    const result = await busy($("sina"), "Sınanıyor…", () => call("sina", { source }));
    if (!result.ok) {
      // Önceki başarılı sınama ekranda kalsaydı, Kaydet yazılandan başka bir kaynağı kaydederdi.
      pendingSource = undefined;
      dirty = false;
      show("kategoriler", Boolean(saved));
      if (saved) openCategories(saved.list, saved.chosen);
      return say("kaynak-durumu", result.text, "hata");
    }
    pendingSource = source;
    say("kaynak-durumu", `${describe(result.data.account)}. Kategorileri seçip kaydedin.`, "iyi");
    openCategories(result.data.categories, result.data.defaults);
  });

  $("ara").addEventListener("input", filter);

  $("kaydet").addEventListener("click", async () => {
    say("kayit-durumu", "");
    const result = await busy($("kaydet"), "Kaydediliyor…", () => call("kaydet", { source: pendingSource, selection: selection() }));
    if (!result.ok) return say("kayit-durumu", result.text, "hata");
    for (const id of ["sunucu", "kullanici", "sifre", "liste"]) $(id).value = "";
    await load();
    say("kayit-durumu", "Kaydedildi. Şimdi TV’de Addons → Sync addons’a basın.", "iyi");
    $("kur").scrollIntoView({ block: "nearest" });
  });

  $("kopyala").addEventListener("click", async () => {
    $("adres").select();
    const copied = await navigator.clipboard.writeText($("adres").value).then(() => true, () => false);
    say("adres-durumu", copied ? "Adres kopyalandı." : "Kopyalanamadı; adresi seçip elle kopyalayın.", copied ? "iyi" : "hata");
  });

  $("yenile").addEventListener("click", async () => {
    if (dirty || pendingSource) return say("bakim-durumu", "Önce seçiminizi kaydedin; yenileme kaydedilmemiş seçimi siler.", "hata");
    const result = await busy($("yenile"), "Yenileniyor…", () => call("yenile", {}));
    if (result.status === 401) return;
    await load();
    say("bakim-durumu", result.ok ? "Liste yenilendi." : result.text, result.ok ? "iyi" : "hata");
  });

  $("adres-degistir").addEventListener("click", async () => {
    if (!(await confirmed("Bağlantı değişsin mi?", "Eski adres hemen çalışmaz olur. Eklentiyi Stremio’dan kaldırıp yeni adresle yeniden kurmanız gerekir.", "Değiştir"))) return;
    const result = await call("adres", {});
    if (!result.ok) return say("bakim-durumu", result.text, "hata");
    openAddress(result.data.token);
    say("bakim-durumu", "Yeni bağlantı hazır. Eklentiyi Stremio’da yeniden kurun.", "iyi");
  });

  $("sil").addEventListener("click", async () => {
    if (!(await confirmed("Her şey silinsin mi?", "IPTV bilgileri, kanal listesi ve seçimler silinir. TV’deki eklenti çalışmaz olur.", "Sil"))) return;
    const result = await call("sil", {});
    if (!result.ok) return say("bakim-durumu", result.text, "hata");
    await load();
    say("kaynak-durumu", "Silindi. Yeniden kurmak için kaynağınızı girin.", "iyi");
  });

  load();
}
