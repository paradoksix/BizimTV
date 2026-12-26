/**
 * Deneme hesabı kaydı. Kendi bilgisayarınızda çalışır: node kayit.mjs
 * Node 20 ya da üstü yeter, başka kurulum istemez.
 *
 * Bilgileri sorar, diske yazmaz. Yanıtları sunucu adı, kullanıcı adı ve şifre ayıklanmış olarak
 * "kayit" klasörüne koyar. Yalnızca kayit/ozet.json paylaşılabilir; içinde sayı ve alan adı vardır.
 */
import { mkdir, writeFile } from "node:fs/promises";
import { createInterface } from "node:readline";
import { Writable } from "node:stream";
import { pathToFileURL } from "node:url";

const MAX_ITEMS = 200;
const MAX_LINES = 400;
const TIMEOUT_MS = 60_000;

const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Bir değerin adreslerde ve JSON'da alabileceği yazımlar. */
function spellings(value) {
  const encoded = encodeURIComponent(value);
  const forms = [value, encoded, encoded.replaceAll("%20", "+"), JSON.stringify(value).slice(1, -1), Buffer.from(value).toString("base64")];
  return [...new Set(forms)].sort((a, b) => b.length - a.length);
}

/**
 * @param {string} text
 * @param {{ host: string, username: string, password: string, otherHosts?: string[] }} secrets
 *   otherHosts: sağlayıcının yanıtlarda adresin dışında, yalın yazdığı sunucu adları
 */
export function redact(text, { host, username, password, otherHosts = [] }) {
  let out = text;
  const named = [password, username, host, ...otherHosts].map((value, i) => [value, ["parola", "kullanici"][i] ?? "sunucu.example"]);
  for (const [value, instead] of named) {
    if (!value) continue;
    for (const form of spellings(value)) out = out.replace(new RegExp(escapeRegExp(form), "gi"), instead);
  }
  const hosts = new Map([["sunucu.example", "sunucu.example"]]);
  return out
    .replace(/(\b[a-z][a-z0-9+.-]*:\\?\/\\?\/)([^\s/"'<>\\:?#@]+)/gi, (_, scheme, name) => {
      const key = name.toLowerCase();
      if (!hosts.has(key)) hosts.set(key, `sunucu-${hosts.size}.example`);
      return scheme + hosts.get(key);
    })
    .replace(/\/(live|movie|series)\/[^/\s"]+\/[^/\s"]+\//gi, "/$1/kullanici/parola/")
    .replace(/(:\/\/[^/\s"]+)\/[^/\s"]+\/[^/\s"]+\/(\d+)(?=[."\s?]|$)/g, "$1/kullanici/parola/$2")
    .replace(/([?&]username=)[^&\s"]+/gi, "$1kullanici")
    .replace(/([?&](?:password|token)=)[^&\s"]+/gi, "$1parola")
    .replace(/\b\d{1,3}(?:\.\d{1,3}){3}\b/g, "192.0.2.1");
}

async function step(url, f) {
  const started = Date.now();
  try {
    const reply = await f(url, { headers: { "user-agent": "BizimTV/1.0" }, signal: AbortSignal.timeout(TIMEOUT_MS) });
    const text = await reply.text();
    return { text, info: { durum: reply.status, sure: Date.now() - started, bayt: Buffer.byteLength(text), tur: reply.headers.get("content-type") } };
  } catch (error) {
    // İletisi adresi içerebilir; yalnızca türü yazılır.
    return { info: { hata: error?.name ?? "Error", sure: Date.now() - started } };
  }
}

/** Yayın bitmez; yalnızca ilk parça okunur. */
async function playback(url, f) {
  const started = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15_000);
  try {
    const reply = await f(url, { headers: { "user-agent": "BizimTV/1.0" }, signal: controller.signal });
    const first = await reply.body?.getReader().read();
    return { durum: reply.status, sure: Date.now() - started, tur: reply.headers.get("content-type"), ilkParca: first?.value?.byteLength ?? 0, yonlendi: Boolean(reply.redirected) };
  } catch (error) {
    return { hata: error?.name ?? "Error", sure: Date.now() - started };
  } finally {
    clearTimeout(timer);
    controller.abort();
  }
}

function parsed(text) {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

/** Yalnızca metinleri ayıklar; şifre "20" gibi bir sayıysa istatistikler bozulmaz. */
function cleanStrings(value, clean) {
  if (typeof value === "string") return clean(value);
  if (Array.isArray(value)) return value.map((item) => cleanStrings(item, clean));
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, cleanStrings(item, clean)]));
  return value;
}

const listOf = (data) => (Array.isArray(data) ? data : data && typeof data === "object" ? Object.values(data) : []);

/**
 * @param {{ base: string, username: string, password: string }} account
 * @param {(url: string, init?: RequestInit) => Promise<Response>} [f]
 * @returns {Promise<{ summary: any, files: Record<string, string> }>}
 */
export async function record({ base, username, password }, f = fetch) {
  const { host, hostname, protocol } = new URL(base);
  const secrets = { host: hostname, username, password, otherHosts: [] };
  const login = new URLSearchParams({ username, password });
  const summary = { surum: 1, adimlar: {} };
  const files = {};
  const clean = (text) => redact(text, secrets);

  const api = async (name, action, extra = {}) => {
    const query = new URLSearchParams({ username, password, ...(action ? { action } : {}), ...extra });
    const { text, info } = await step(`${base}/player_api.php?${query}`, f);
    summary.adimlar[name] = info;
    if (text === undefined) return undefined;
    const data = parsed(text);
    if (data?.server_info?.url) secrets.otherHosts.push(String(data.server_info.url).replace(/^\w+:\/\/|[:/].*$/g, ""));
    // Karşılama iletisi sağlayıcının adını taşıyabilir.
    if (data?.user_info?.message) data.user_info.message = "";
    if (data === undefined) {
      info.json = false;
      files[`${name}.txt`] = clean(text.slice(0, 2_000));
      return undefined;
    }
    const isList = Array.isArray(data);
    if (isList) info.sayi = data.length;
    else if (Array.isArray(data?.epg_listings)) info.sayi = data.epg_listings.length;
    const sample = isList ? data[0] : data;
    if (sample && typeof sample === "object") info.alanlar = Object.keys(sample).filter((key) => !/^\d+$/.test(key));
    files[`${name}.json`] = clean(JSON.stringify(isList ? data.slice(0, MAX_ITEMS) : data, null, 1));
    return data;
  };

  const account = await api("hesap");
  const user = account?.user_info ?? {};
  summary.hesap = {
    durum: user.status,
    giris: user.auth,
    bicimler: user.allowed_output_formats,
    enCokBaglanti: user.max_connections,
    kalanSaat: user.exp_date ? Math.round((Number(user.exp_date) * 1000 - Date.now()) / 3_600_000) : null,
    sayisalAdres: /^\d+(\.\d+){3}$|^\[/.test(hostname),
    https: protocol === "https:",
    ozelPort: host !== hostname,
  };

  await api("canli-kategoriler", "get_live_categories");
  const live = listOf(await api("canli-kanallar", "get_live_streams"));
  await api("film-kategoriler", "get_vod_categories");
  const films = listOf(await api("filmler", "get_vod_streams"));
  await api("dizi-kategoriler", "get_series_categories");
  const series = listOf(await api("diziler", "get_series"));
  if (films[0]?.stream_id) await api("film-bilgisi", "get_vod_info", { vod_id: String(films[0].stream_id) });
  if (series[0]?.series_id) await api("dizi-bilgisi", "get_series_info", { series_id: String(series[0].series_id) });

  // Programı olan kanallar daha çok şey öğretir.
  const withGuide = live.filter((s) => s?.epg_channel_id).concat(live).slice(0, 3);
  for (const [i, stream] of withGuide.entries()) {
    await api(`program-${i + 1}`, "get_short_epg", { stream_id: String(stream.stream_id), limit: "4" });
  }

  const m3u = await step(`${base}/get.php?${login}&type=m3u_plus&output=ts`, f);
  summary.adimlar.m3u = m3u.info;
  if (m3u.text !== undefined) {
    m3u.info.sayi = m3u.text.split("#EXTINF").length - 1;
    m3u.info.filmDizi = (m3u.text.match(/\/(movie|series)\//g) ?? []).length;
    files["m3u.txt"] = clean(m3u.text.split("\n").slice(0, MAX_LINES).join("\n"));
  }
  const guide = await step(`${base}/xmltv.php?${login}`, f);
  summary.adimlar.xmltv = guide.info;
  if (guide.text !== undefined) {
    guide.info.sayi = guide.text.split("<programme").length - 1;
    files["xmltv.txt"] = clean(guide.text.slice(0, 200_000));
  }

  const id = live[0]?.stream_id;
  if (id) {
    const path = `${base}/live/${encodeURIComponent(username)}/${encodeURIComponent(password)}/${id}`;
    summary.adimlar["yayin-hls"] = await playback(`${path}.m3u8`, f);
    summary.adimlar["yayin-ts"] = await playback(`${path}.ts`, f);
  }
  return { summary: cleanStrings(summary, clean), files };
}

function ask(question, hidden = false) {
  const output = new Writable({
    write(chunk, encoding, done) {
      if (!output.muted) process.stdout.write(chunk, encoding);
      done();
    },
  });
  output.muted = false;
  const prompt = createInterface({ input: process.stdin, output, terminal: true });
  return new Promise((resolve) => {
    prompt.question(question, (answer) => {
      prompt.close();
      if (hidden) process.stdout.write("\n");
      resolve(answer.trim());
    });
    output.muted = hidden;
  });
}

async function main() {
  console.log("BizimTV deneme hesabı kaydı. Girdikleriniz diske yazılmaz.\n");
  const server = await ask("Sunucu (http://adres:port) ya da get.php bağlantısı: ");
  const url = new URL(/^https?:\/\//i.test(server) ? server : `http://${server}`);
  const base = url.origin + url.pathname.replace(/\/[^/]*\.php$/i, "").replace(/\/+$/, "");
  const username = url.searchParams.get("username") ?? (await ask("Kullanıcı adı: "));
  const password = url.searchParams.get("password") ?? (await ask("Şifre (yazarken görünmez): ", true));

  console.log("\nSağlayıcıdan okunuyor, birkaç dakika sürebilir…");
  const { summary, files } = await record({ base, username, password });
  await mkdir("kayit", { recursive: true });
  for (const [name, text] of Object.entries(files)) await writeFile(`kayit/${name}`, text);
  await writeFile("kayit/ozet.json", JSON.stringify(summary, null, 2));

  for (const [name, info] of Object.entries(summary.adimlar)) {
    console.log(`${(info.hata ?? String(info.durum)).padEnd(14)} ${name}${info.sayi === undefined ? "" : ` (${info.sayi})`}`);
  }
  console.log("\nBitti. Sohbete yalnızca kayit/ozet.json dosyasını yapıştırın; diğer dosyalar sizde kalsın.");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error("Kayıt tamamlanamadı:", error?.name ?? "Error");
    process.exitCode = 1;
  });
}
