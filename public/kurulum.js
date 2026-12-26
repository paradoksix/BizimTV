import { bareLogo } from "/logo.js";

{
  const $ = (id) => document.getElementById(id);
  const show = (id, visible) => {
    $(id).hidden = !visible;
    // Bölüm çubuğu yalnızca ekranda olan bölümleri gösterir.
    const link = document.querySelector(`#bolum-cubugu a[href="#${id}"]`);
    if (link) link.hidden = !visible;
    if (id === "kategoriler") {
      show("bolum-cubugu", visible);
      show("baslangic", !visible);
    }
  };

  // Sınanmış ama henüz kaydedilmemiş kaynak yalnızca burada, bellekte durur.
  let pendingSource;
  let categories = [];
  let home = [];
  let discover = new Set();
  let dirty = false;
  // Tabloda gösterilen tür: "tv", "movie" ya da "series".
  let shown = "tv";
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
    show("kaynak", name === "ayarlar");
    if (name !== "ayarlar") drawScreen([]);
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

  const KINDS = { tv: { label: "Canlı", unit: "kanal" }, movie: { label: "Film", unit: "film" }, series: { label: "Dizi", unit: "dizi" } };
  const typeOf = ({ kind }) => kind ?? "tv";

  function draw() {
    const listed = categories.filter((category) => typeOf(category) === shown);
    const rows = listed.map(({ id, name, count }) => {
      const row = document.createElement("tr");
      row.dataset.ad = plain(name);
      const title = document.createElement("th");
      title.scope = "row";
      const size = document.createElement("small");
      size.textContent = ` ${count.toLocaleString("tr-TR")} ${KINDS[shown].unit}`;
      title.append(name, size);
      row.append(title, tick(name, "Ana sayfada", home.includes(id), (on) => {
        home = on ? [...home, id] : home.filter((other) => other !== id);
      }), tick(name, "Keşfet'te", discover.has(id), (on) => {
        if (on) discover.add(id); else discover.delete(id);
      }));
      return row;
    });
    $("satirlar").replaceChildren(...rows);
    $("kategori-sayisi").textContent = `${listed.length} kategori`;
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
    const rows = [...$("satirlar").children];
    for (const row of rows) row.hidden = !row.dataset.ad.includes(wanted);
    show("bos-arama", rows.length > 0 && rows.every((row) => row.hidden));
  }

  function selection() {
    const refs = new Map(categories.map(({ id, name, kind }) => [id, { id, name, kind }]));
    return {
      home: home.flatMap((id) => refs.get(id) ?? []),
      discover: [...refs.values()].filter(({ id }) => discover.has(id)),
    };
  }

  const MAX_ROWS = 10;
  let onScreen;
  // Kategori kimliğine göre kareler ve onlarla çizilen satırlar. Kaynak değişince ikisi de boşalır.
  let tiles = new Map();
  let drawn = new Map();

  function forgetTiles(known = {}) {
    tiles = new Map(Object.entries(known));
    drawn = new Map();
  }

  /** Afiş olduğu gibi, logo zeminsiz çizilir. */
  function drawTile({ name, image }, poster) {
    const tile = document.createElement("i");
    const letter = () => { tile.textContent = (/[\p{L}\p{N}]/u.exec(name)?.[0] ?? "").toLocaleUpperCase("tr"); };
    if (!image) letter();
    else {
      const picture = new Image();
      picture.alt = "";
      picture.addEventListener("error", letter);
      picture.addEventListener("load", () => tile.append(poster ? picture : bareLogo(picture)));
      picture.src = `/api/gorsel?adres=${encodeURIComponent(image)}`;
    }
    return tile;
  }

  /** Satır bir kez çizilir; her işarette görseller yeniden istenmesin. */
  function rowOf({ id, name, kind }) {
    if (!drawn.has(id)) {
      const row = document.createElement("div");
      const title = document.createElement("span");
      title.textContent = kind ? `${name} – ${KINDS[kind].label}` : name;
      const line = document.createElement("div");
      line.className = kind ? "kareler afis" : "kareler";
      row.append(title, line);
      drawn.set(id, row);
    }
    const row = drawn.get(id);
    if (tiles.has(id) && !row.lastChild.firstChild) row.lastChild.append(...tiles.get(id).map((tile) => drawTile(tile, Boolean(kind))));
    return row;
  }

  /** TV'deki satırlar. Yeni işaretlenen satırın ekranı yanarak açılır. */
  function drawScreen(rows) {
    const before = onScreen;
    onScreen = new Set(rows.map(({ id }) => id));
    $("onizleme").replaceChildren(...rows.map((ref) => {
      const row = rowOf(ref);
      row.classList.toggle("yeni", Boolean(before?.size) && !before.has(ref.id));
      return row;
    }));
    // Çok satırda adlar karelerin yanına geçer; TV telefonda ekranı kaplamaz.
    $("onizleme").classList.toggle("sik", rows.length > 3);
    $("satir-sayisi").textContent = rows.length ? `Ana sayfada ${rows.length} / ${MAX_ROWS} satır` : "";
    $("satir-sayisi").dataset.tur = rows.length > MAX_ROWS ? "hata" : "";
    fetchTiles(rows);
  }

  /** Eksik satırların karelerini alır. Alınamazsa satır boş karelerle kalır, sonraki işarette yeniden denenir. */
  async function fetchTiles(rows) {
    const missing = rows.slice(0, MAX_ROWS).filter(({ id }) => !tiles.has(id));
    if (missing.length === 0) return;
    const target = tiles;
    const result = await call("onizleme", { kategoriler: missing.map(({ id }) => id) });
    if (!result.ok || target !== tiles) return;
    for (const [id, line] of Object.entries(result.data.previews)) if (!tiles.has(id)) tiles.set(id, line);
    for (const ref of missing) rowOf(ref);
  }

  let measuring;
  function refreshChoice() {
    const chosen = selection();
    drawScreen(chosen.home);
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

  /** `previews`: kaydedilmemiş kaynağın kareleri. Kayıtlı kaynağınkiler gerektikçe istenir. */
  function openCategories(list, chosen, previews) {
    forgetTiles(previews);
    categories = list;
    home = chosen.home.map(({ id }) => id);
    discover = new Set(chosen.discover.map(({ id }) => id));
    const present = new Set(list.map(typeOf));
    if (!present.has(shown)) shown = "tv";
    for (const radio of document.getElementsByName("bolum")) {
      radio.checked = radio.value === shown;
      radio.parentElement.hidden = !present.has(radio.value);
    }
    show("bolumler", present.size > 1);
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

  const RESULTS = { acildi: "Açıldı", yeniden: "Yeniden bağlandı", geri: "Geri çevrildi", izin: "İzin verildi", durdu: "Çok sık kesildi, bırakıldı", devretti: "Başka cihaz açtı, bırakıldı" };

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

  const POLL_MS = 20_000;
  let polling;

  /** Eşleştirme arka planda sürer; bitene kadar sayılar kendiliğinden tazelenir. */
  function drawLibrary(library) {
    clearTimeout(polling);
    show("eslesme", Boolean(library));
    if (!library) return;
    const number = (value) => value.toLocaleString("tr-TR");
    $("eslesme-sayisi").textContent = `Eşleşen: ${number(library.matched)} / ${number(library.titles)}`
      + (library.waiting > 0 ? ` · Eşleştirme sürüyor, ${number(library.waiting)} ad kaldı`
        : library.titles > library.matched ? ` · Bitti; ${number(library.titles - library.matched)} ad eşleşmedi` : " · Bitti");
    if (library.waiting > 0) polling = setTimeout(() => pollLibrary(library), POLL_MS);
  }

  async function pollLibrary(before) {
    if (document.hidden) return drawLibrary(before);
    const result = await call("durum");
    if (result.status !== 401) drawLibrary(result.ok ? result.data.library : before);
  }

  // Eşleşme listesi. Bir kez alınır, burada sayfalanır.
  let matches = { matched: [], unmatched: [] };
  let page = 0;
  /** IMDb numarasına göre bulunan yapımın adı. */
  const titleNames = new Map();
  const NAMES_AT_ONCE = 25;

  function drawMatches() {
    const size = Number($("sayfa-boyu").value);
    const count = Math.max(1, Math.ceil(Math.max(matches.matched.length, matches.unmatched.length) / size));
    page = Math.min(page, count - 1);
    const [found, missing] = [matches.matched, matches.unmatched].map((all) => all.slice(page * size, (page + 1) * size));
    $("eslesen-basligi").textContent = `Eşleşenler (${matches.matched.length.toLocaleString("tr-TR")})`;
    $("eslesmeyen-basligi").textContent = `Eşleşmeyenler (${matches.unmatched.length.toLocaleString("tr-TR")})`;
    $("eslesenler").replaceChildren(...found.map(({ name, imdb }) => {
      const row = document.createElement("li");
      const link = document.createElement("a");
      link.href = `https://www.imdb.com/title/${imdb}/`;
      link.target = "_blank";
      link.rel = "noreferrer";
      link.dataset.imdb = imdb;
      link.textContent = titleNames.get(imdb) ?? imdb;
      row.append(name, link);
      return row;
    }));
    $("eslesmeyenler").replaceChildren(...missing.map(({ name }) => {
      const row = document.createElement("li");
      row.textContent = name;
      return row;
    }));
    for (const [list, note, rows] of [["eslesenler", "eslesen-yok", found], ["eslesmeyenler", "eslesmeyen-yok", missing]]) {
      show(list, rows.length > 0);
      show(note, rows.length === 0);
    }
    if ($("sayfa").length !== count) {
      $("sayfa").replaceChildren(...Array.from({ length: count }, (_, i) => new Option(`${i + 1} / ${count}`, String(i))));
    }
    $("sayfa").value = String(page);
    $("sayfa-geri").disabled = page === 0;
    $("sayfa-ileri").disabled = page === count - 1;
    nameTitles(found);
  }

  /** Bulunan yapımların adlarını katalogdan küçük gruplarla doldurur; sayfa değişince bırakır. */
  async function nameTitles(rows) {
    const wanted = [...new Map(rows.filter(({ imdb }) => !titleNames.has(imdb)).map(({ kind, imdb }) => [imdb, { kind, imdb }])).values()];
    const first = $("eslesenler").firstChild;
    for (let i = 0; i < wanted.length; i += NAMES_AT_ONCE) {
      const result = await call("eslesmeler", { yapimlar: wanted.slice(i, i + NAMES_AT_ONCE) });
      if (!result.ok) return;
      for (const [imdb, title] of Object.entries(result.data.adlar)) titleNames.set(imdb, title);
      for (const link of $("eslesenler").querySelectorAll("a")) link.textContent = titleNames.get(link.dataset.imdb) ?? link.dataset.imdb;
      if ($("eslesenler").firstChild !== first) return;
    }
  }

  function turnTo(next) {
    page = next;
    drawMatches();
    $("ornekler").scrollIntoView();
  }

  const FORMAT_NAMES = { m3u8: "HLS", ts: "TS" };

  /** 90 → "1 saat 30 dakika ileri" */
  function shiftName(minutes) {
    if (minutes === 0) return "Kaydırma yok";
    const size = Math.abs(minutes);
    const parts = [size >= 60 && `${Math.floor(size / 60)} saat`, size % 60 && `${size % 60} dakika`].filter(Boolean);
    return `${parts.join(" ")} ${minutes > 0 ? "ileri" : "geri"}`;
  }
  for (let minutes = 12 * 60; minutes >= -12 * 60; minutes -= 30) $("kaydirma").add(new Option(shiftName(minutes), String(minutes)));

  // Kayıtlı biçim tercihi. Sağlayıcı tek biçim verirken ekranda o görünür, tercih olduğu gibi kalır.
  let preferred;

  function openPlayback({ order, guideShiftMin, fileSubtitles }, formats) {
    // Sağlayıcı biçim bildirmediyse ikisi de sunulur.
    const only = formats.length === 1 ? FORMAT_NAMES[formats[0]] : undefined;
    preferred = order;
    $("bicimler").disabled = Boolean(only);
    $("bicim-notu").textContent = only
      ? `Sağlayıcınız yalnızca ${only} veriyor.`
      : "Kanallar sık takılıyorsa ötekini deneyin. İkisi de kanal sayfasında görünmeye devam eder.";
    document.querySelector(`input[name=bicim][value=${only?.toLowerCase() ?? order}]`).checked = true;
    $("kaydirma").value = String(guideShiftMin);
    $("dosya-altyazisi").checked = fileSubtitles === true;
    say("oynatma-durumu", "");
  }

  // Düzenlenen kayıtlı kaynak; yeni eklenirken yoktur.
  let editing;
  let sources = [];

  /** `source` verilirse form onun bilgileriyle açılır. Şifre sunucudan gelmez. */
  function openForm(open, source) {
    editing = source;
    const kind = source?.kind ?? "xtream";
    for (const radio of document.getElementsByName("tur")) radio.checked = radio.value === kind;
    showKind(kind);
    $("sunucu").value = kind === "xtream" ? source?.server ?? "" : "";
    $("kullanici").value = source?.username ?? "";
    $("sifre").value = $("liste").value = "";
    $("sifre-notu").textContent = kind === "xtream"
      ? "Şifre güvenlik için gösterilmez. Değişmediyse boş bırakın; sunucu ya da kullanıcı adı değişirse yeniden yazın."
      : "Liste adresi güvenlik için gösterilmez. Değişmediyse boş bırakın.";
    show("sifre-notu", Boolean(source));
    show("form-kapat", Boolean(saved));
    show("kaynak-formu", open);
    $("kaynak").classList.toggle("duzenleniyor", open);
    show("kaynak-ozeti", !open);
    say("kaynak-durumu", "");
  }

  function showKind(kind) {
    show("xtream-alanlari", kind === "xtream");
    show("m3u-alanlari", kind === "m3u");
  }

  /** Formdaki kaynak. Düzenlerken gizli bilgi boşsa ve gerisi aynıysa kayıtlı olan kullanılır. */
  function typedSource() {
    const kind = document.querySelector("input[name=tur]:checked").value;
    const [server, username, password, url] = ["sunucu", "kullanici", "sifre", "liste"].map((id) => $(id).value.trim());
    if (editing?.kind === kind) {
      const same = kind === "m3u" ? !url : !password && server === editing.server && username === editing.username;
      if (same) return { saved: editing.id };
    }
    return kind === "xtream" ? { kind, server, username, password } : { kind, url };
  }

  function drawSources() {
    const others = sources.filter(({ active }) => !active);
    show("kayitli-kaynaklar", others.length > 0);
    $("kaynak-listesi").replaceChildren(...others.map((source) => {
      const row = document.createElement("li");
      const name = [source.kind === "xtream" ? "Xtream" : "M3U", source.host, source.user].filter(Boolean).join(" · ");
      const buttons = document.createElement("div");
      buttons.className = "yan-yana";
      const button = (label, work) => {
        const made = document.createElement("button");
        made.type = "button";
        made.textContent = label;
        made.setAttribute("aria-label", `${label}: ${name}`);
        made.addEventListener("click", () => work(made));
        return made;
      };
      buttons.append(button("Bu kaynağa geç", (made) => switchTo(source, made)), button("Kaldır", () => forget(source, name)));
      row.append(name, buttons);
      return row;
    }));
  }

  async function switchTo(source, button) {
    say("gecis-durumu", "Kaynağa geçiliyor, büyük listelerde bir dakika sürebilir.");
    const result = await busy(button, "Geçiliyor…", () => call("kaydet", { source: { saved: source.id } }));
    if (!result.ok) return say("gecis-durumu", result.text, "hata");
    await load();
    say("gecis-durumu", "Kaynak değişti. Şimdi TV’de Addons → Sync addons’a basın.", "iyi");
  }

  async function forget(source, name) {
    if (!(await confirmed("Kaynak kaldırılsın mı?", `${name} listeden silinir. Yeniden kullanmak için bilgilerini yazmanız gerekir.`, "Kaldır"))) return;
    const result = await call("unut", { id: source.id });
    if (!result.ok) return say("gecis-durumu", result.text, "hata");
    sources = sources.filter((other) => other !== source);
    drawSources();
    say("gecis-durumu", "Kaynak kaldırıldı.", "iyi");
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
    const { source, account, lastError, fetchedAt, categories: list, selection: chosen, token, openings, library, settings, sources: known } = result.data;
    sources = known;
    pendingSource = undefined;
    dirty = false;
    saved = source ? { list, chosen } : undefined;
    openStage("ayarlar");
    openForm(!source);
    drawSources();
    say("gecis-durumu", "");
    show("bakim", Boolean(source));
    show("kur", Boolean(source));
    show("kategoriler", Boolean(source));
    // M3U listesinde tek adres vardır, program bilgisi yoktur.
    show("oynatma", source?.kind === "xtream");
    openPlayback(settings, account?.formats ?? []);
    drawOpenings(source ? openings : []);
    drawLibrary(source ? library : undefined);
    show("ornekler", false);
    say("eslesme-durumu", "");
    if (!source) {
      $("kaynak-adi").textContent = $("kaynak-hesabi").textContent = $("adres").value = "";
      return;
    }

    $("kaynak-adi").textContent = [source.kind === "xtream" ? "Xtream" : "M3U", source.host, source.user].filter(Boolean).join(" · ");
    const read = `son yenileme ${moment.format(fetchedAt)}`;
    $("kaynak-hesabi").textContent = lastError ? `${ERRORS[lastError] ?? "Liste yenilenemedi"} · ${read}` : `${describe(account)} · ${read}`;
    $("kaynak-hesabi").dataset.tur = lastError ? "hata" : "";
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
    radio.addEventListener("change", () => showKind(radio.value));
  }

  $("goster").addEventListener("change", () => { $("sifre").type = $("goster").checked ? "text" : "password"; });

  $("acilis-guncelle").addEventListener("click", async () => {
    // Yalnızca bu bölüm yenilenir; kaydedilmemiş seçim silinmez.
    const result = await busy($("acilis-guncelle"), "Alınıyor…", () => call("durum"));
    if (result.ok) drawOpenings(result.data.openings);
  });

  $("kaynak-ekle").addEventListener("click", () => openForm(true));
  $("kaynak-duzenle").addEventListener("click", async () => {
    const active = sources.find((source) => source.active);
    const result = await busy($("kaynak-duzenle"), "Açılıyor…", () => call("kaynak", { id: active.id }));
    if (!result.ok) return say("gecis-durumu", result.text, "hata");
    openForm(true, { ...active, ...result.data });
  });
  $("form-kapat").addEventListener("click", () => {
    if (pendingSource) return load();
    openForm(false);
  });

  $("kaynak-formu").addEventListener("submit", async (event) => {
    event.preventDefault();
    const source = typedSource();
    if (editing && source.kind === "xtream" && !source.password) {
      return say("kaynak-durumu", "Sunucu ya da kullanıcı adı değişti; şifreyi de yazın.", "hata");
    }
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
    openCategories(result.data.categories, result.data.defaults, result.data.previews);
  });

  $("ara").addEventListener("input", filter);

  for (const radio of document.getElementsByName("bolum")) {
    radio.addEventListener("change", () => {
      shown = radio.value;
      draw();
    });
  }

  $("eslesme-denetle").addEventListener("click", async () => {
    say("eslesme-durumu", "");
    const result = await busy($("eslesme-denetle"), "Liste alınıyor…", () => call("eslesme-listesi", {}));
    if (!result.ok) return say("eslesme-durumu", result.text, "hata");
    const asked = result.data.liste.filter(({ state }) => state !== "bekliyor");
    if (asked.length === 0) {
      show("ornekler", false);
      return say("eslesme-durumu", "Henüz sorulan ad yok, birkaç dakika sonra yeniden deneyin.");
    }
    matches = { matched: asked.filter(({ imdb }) => imdb), unmatched: asked.filter(({ imdb }) => !imdb) };
    page = 0;
    drawMatches();
    show("ornekler", true);
    $("ornekler").open = true;
  });

  $("sayfa-geri").addEventListener("click", () => turnTo(page - 1));
  $("sayfa-ileri").addEventListener("click", () => turnTo(page + 1));
  $("sayfa").addEventListener("change", () => turnTo(Number($("sayfa").value)));
  let pageSize = Number($("sayfa-boyu").value);
  $("sayfa-boyu").addEventListener("change", () => {
    // Ekrandaki ilk yapımın bulunduğu sayfada kalınır.
    const first = page * pageSize;
    pageSize = Number($("sayfa-boyu").value);
    turnTo(Math.floor(first / pageSize));
  });

  const STATES = { eslesti: "Eşleşti", bulunamadi: "Katalogda bulunamadı", "bilgi-yok": "Sağlayıcı bilgi vermedi", bekliyor: "Henüz sorulmadı" };

  $("eslesme-indir").addEventListener("click", async () => {
    say("eslesme-durumu", "");
    const result = await busy($("eslesme-indir"), "Hazırlanıyor…", () => call("eslesme-listesi", {}));
    if (!result.ok) return say("eslesme-durumu", result.text, "hata");
    const lines = result.data.liste.map(({ kind, name, state, imdb }) =>
      [STATES[state], KINDS[kind].label, name.replace(/\s+/g, " "), imdb ?? ""].join("\t"));
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob(["\ufeff" + ["Durum\tTür\tAd\tIMDb", ...lines].join("\r\n")], { type: "text/plain" }));
    link.download = "bizimtv-eslesmeler.txt";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
    say("eslesme-durumu", "Liste indirildi: bizimtv-eslesmeler.txt", "iyi");
  });

  $("kaydet").addEventListener("click", async () => {
    say("kayit-durumu", "");
    const result = await busy($("kaydet"), "Kaydediliyor…", () => call("kaydet", { source: pendingSource, selection: selection() }));
    if (!result.ok) return say("kayit-durumu", result.text, "hata");
    for (const id of ["sunucu", "kullanici", "sifre", "liste"]) $(id).value = "";
    const first = !saved;
    await load();
    say("kayit-durumu", "Kaydedildi. Şimdi TV’de Addons → Sync addons’a basın.", "iyi");
    // İlk kurulumda sıradaki iş eklentiyi eklemektir; sonraki kayıtlarda sayfa yerinde kalır.
    if (first) $("kur").scrollIntoView();
  });

  $("oynatma-formu").addEventListener("submit", async (event) => {
    event.preventDefault();
    say("oynatma-durumu", "");
    const order = $("bicimler").disabled ? preferred : document.querySelector("input[name=bicim]:checked").value;
    const result = await busy(event.submitter, "Kaydediliyor…", () => call("ayarlar", {
      order, guideShiftMin: Number($("kaydirma").value), fileSubtitles: $("dosya-altyazisi").checked,
    }));
    if (result.status === 401) return;
    if (result.ok) preferred = order;
    say("oynatma-durumu", result.ok ? "Oynatma ayarları kaydedildi." : result.text, result.ok ? "iyi" : "hata");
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

  // Bölüm çubuğunda bakılan bölüm işaretlenir.
  const links = [...document.querySelectorAll("#bolum-cubugu a")];
  function markSection() {
    if ($("bolum-cubugu").hidden) return;
    const shownLinks = links.filter((link) => link.offsetParent);
    const line = $("bolum-cubugu").getBoundingClientRect().bottom + 40;
    const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2 && window.scrollY > 0;
    const passed = shownLinks.filter((link) => $(link.hash.slice(1)).getBoundingClientRect().top <= line);
    const current = (atEnd ? shownLinks.at(-1) : passed.at(-1)) ?? shownLinks[0];
    if (current.hasAttribute("aria-current")) return;
    for (const link of links) {
      if (link === current) link.setAttribute("aria-current", "true"); else link.removeAttribute("aria-current");
    }
    $("bolum-cubugu").scrollTo({ left: current.offsetLeft - 20 });
  }
  let marking;
  addEventListener("scroll", () => {
    cancelAnimationFrame(marking);
    marking = requestAnimationFrame(markSection);
  }, { passive: true });

  load().then(markSection);
}
