/**
 * Uydurma IPTV sağlayıcısı. Testlerde, yerelde ve TV provasında aynı kod çalışır.
 * Davranışı kullanıcı adı belirler, şifre hep "parola"dır:
 *   kullanici, suresi-dolmus, kapali, yavas, bozuk, reddet, bos, buyuk, tek-kategori, html,
 *   arsivsiz (canlı kanallar var, film ve dizi istekleri 500 döner), yarim-arsiv (yalnızca dizi istekleri 500 döner),
 *   apisiz (API 404 döner, get.php çalışır), genis-arsiv (100 film, iki yayın hakkı),
 *   buyuk-arsiv (20.000 kanal, 4.000 film, 2.000 dizi; her dizi beş sezon),
 *   on-dakika (saat başından itibaren on dakika etkin, on dakika süresi dolmuş, sırayla)
 */

interface Stream {
  stream_id: number;
  name: string;
  category_id: string;
  stream_icon: string;
  is_adult: string;
  epg_channel_id: string | null;
}

const CATEGORIES = [
  { category_id: "1", category_name: "Ulusal Kanallar" },
  { category_id: "2", category_name: "Spor" },
  { category_id: "3", category_name: "Haber" },
  { category_id: "4", category_name: "Çocuk & Aile" },
  { category_id: "5", category_name: "Yetişkin" },
  { category_id: "6", category_name: "Spor" },
];

/** Logolar da panelden gelir: iki saydam şekil ve kırmızı zeminli dikey bir kart. `yok.png` bulunamaz, `buyuk.png` sınırdan büyüktür. */
const LOGOS = [
  "iVBORw0KGgoAAAANSUhEUgAAADAAAAAwCAMAAABg3Am1AAAACVBMVEUAAAD/0VwUMlovCEPIAAAAAXRSTlMAQObYZgAAAIZJREFUeNrtlkEOgDAIBLv8/9EmxouC0CG1J/fanZC0wHaMFdIlZJ6EFAjaM0RChFJRvyckRkiQoIDECAkSFPAnduqViO0REvrtpojI/E9iAWCWEnWBoETh9yV+YOZa8cPt7qWZ9sYDxEf0+63BF9mG3crXPQ8UHlk8FBuxy4O98XVofE4qHUldB63ynTecAAAAAElFTkSuQmCC",
  "iVBORw0KGgoAAAANSUhEUgAAACAAAAAwCAMAAABHcohdAAAABlBMVEXIFCj/0VzsXE7pAAAAGklEQVR42mNgGAWjYJACRjQwUhWMglEwSAAAkj8AgbZs418AAAAASUVORK5CYII=",
  "iVBORw0KGgoAAAANSUhEUgAAADAAAAAwCAMAAABg3Am1AAAACVBMVEUAAAD/0VwUMlovCEPIAAAAAXRSTlMAQObYZgAAAKVJREFUeNrF1tEKhSAQRVGd///oCLM0Z8azIajntQk8XLul/PWYUc8KM1Y0b5X6WqnXitErxeyrUb87q9XnheezwvfxHpGPzir2fpF5r8j9usfOv89q7+dC8WOh+WcP1fez0v1VAD+8gvizYL4U6nuh+1YQfxbM33PIPt8j/skRH+8RXxvU+3vkVx/16x7y9S37eQ/9E0T8s4f+GaW+FeyvAPUfPgcAKwX6q2JzVAAAAABJRU5ErkJggg==",
];
const logo = (id: number) => `/logo/${id % LOGOS.length}.png`;
const TRT = "https://tv-trt1.medya.trt.com.tr/master.m3u8";
const MUX = "https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8";
const APPLE = "http://devstreaming-cdn.apple.com/videos/streaming/examples";

const channel = (stream_id: number, name: string, category_id: string, stream_icon = logo(stream_id)): Stream => ({
  stream_id,
  name,
  category_id,
  stream_icon,
  is_adult: category_id === "5" ? "1" : "0",
  epg_channel_id: null,
});

const STREAMS = [
  channel(1, "TRT 1", "1"),
  channel(2, "Deneme Kanalı", "1", "/logo/yok.png"),
  channel(3, "Logosuz Kanal", "1", ""),
  channel(4, "ŞİMŞEK SPOR HD", "2"),
  channel(5, "Haber Denemesi", "3"),
  channel(6, "Çizgi Kuşağı", "4"),
  channel(7, "Gece Denemesi", "5"),
  channel(8, "Spor Yedek", "6"),
];

const big = (() => {
  let cached: { categories: typeof CATEGORIES; streams: Stream[] } | undefined;
  return () =>
    (cached ??= {
      categories: Array.from({ length: 200 }, (_, i) => ({ category_id: String(i), category_name: `Büyük Kategori ${i}` })),
      streams: Array.from({ length: 20_000 }, (_, i) => channel(i + 1, `Uydurma Kanal ${i} ğüşıöç HD`, String(i % 200))),
    });
})();

/** 20.000 kanalın hepsi tek kategoride. */
const flat = () => ({ categories: CATEGORIES.slice(0, 1), streams: big().streams.map((s) => ({ ...s, category_id: "1" })) });

/** Kategori adı sayfada metin olarak kalmalıdır. */
const html = () => ({
  categories: [{ category_id: "1", category_name: "<img src=x onerror=window.bozuldu=1>" }],
  streams: [channel(1, "TRT 1", "1")],
});

export const VIDEO = "https://raw.githubusercontent.com/mediaelement/mediaelement-files/master/big_buck_bunny.mp4";
const POSTER = "https://images.metahub.space/poster/small/tt0063350/img";

const film = (stream_id: number, name: string, category_id: string, added: number, extra: object = {}) => ({
  stream_id, name, category_id, added: String(added), stream_type: "movie", stream_icon: POSTER, container_extension: "mp4", ...extra,
});

const ARCHIVE = {
  get_vod_categories: [
    { category_id: "10", category_name: "Klasikler" },
    { category_id: "11", category_name: "Yerli" },
    { category_id: "12", category_name: "Yetişkin Filmler" },
    { category_id: "13", category_name: "Boş Raf" },
  ],
  get_vod_streams: [
    film(1, "Yaşayan Ölülerin Gecesi (1968) [TR Dublaj]", "10", 100),
    film(2, "Yaşayan Ölülerin Gecesi (1968) [Altyazılı]", "10", 200),
    film(3, "Köyün Traktörü", "11", 300, { stream_icon: "/yok.png", container_extension: "mkv" }),
    film(4, "Yılsız Film", "11", 400),
    film(5, "Gece Filmi (2001)", "12", 500),
  ],
  get_series_categories: [{ category_id: "20", category_name: "Yerli" }],
  get_series: [
    { series_id: 1, name: "Pioneer One", category_id: "20", cover: "", releaseDate: "2010-06-16", last_modified: "100" },
    { series_id: "2", name: "Köy Günlükleri", category_id: "20", cover: POSTER, releaseDate: "", last_modified: "200" },
  ],
};

/** TV'de bellek ve gezinme denemesi için. Afişler /afis/N.jpg adresindedir (mock/prova.ts). */
const hugeArchive = (() => {
  let cached: Record<string, object[]> | undefined;
  const shelves = (from: number, count: number, name: string) =>
    Array.from({ length: count }, (_, i) => ({ category_id: String(from + i), category_name: `${name} ${i + 1}` }));
  return () =>
    (cached ??= {
      get_vod_categories: shelves(1000, 40, "Film Rafı"),
      get_vod_streams: Array.from({ length: 4_000 }, (_, i) =>
        film(i + 1, `Uydurma Film ${i + 1} ğüşıöç (${1960 + (i % 60)})`, String(1000 + (i % 40)), i, { stream_icon: `/afis/${i + 1}.jpg` })),
      get_series_categories: shelves(2000, 20, "Dizi Rafı"),
      get_series: Array.from({ length: 2_000 }, (_, i) => ({
        series_id: i + 1, name: `Uydurma Dizi ${i + 1}`, category_id: String(2000 + (i % 20)), cover: `/afis/${4_001 + i}.jpg`, releaseDate: "", last_modified: String(i),
      })),
    });
})();

const FILM_INFO: Record<string, object> = {
  "3": { plot: "Bir köy, bir traktör.", genre: "Komedi, Dram", cast: "Uydurma Oyuncu, Öteki Oyuncu", releasedate: "2016-03-01", tmdb_id: "", backdrop_path: [POSTER] },
  "4": { releasedate: "1968-10-04", tmdb_id: "10331" },
};

const episode = (id: string, episode_num: number | string, title: string) => ({ id, episode_num, title, container_extension: "mp4" });
const SERIES_INFO: Record<string, object> = {
  "1": { info: { releaseDate: "2010-06-16" }, episodes: { "1": [episode("101", "1", "Earthfall"), episode("102", 2, "The Man From Mars")] } },
  "2": { info: { plot: "Bir köyün günleri." }, episodes: [[{ ...episode("201", 1, "Sabah"), season: 1 }]] },
};

/** Beş sezon, yirmi dörder bölüm. */
const LONG_SERIES = {
  info: { plot: "Hiç bitmeyen uydurma bir dizi. ".repeat(40), genre: "Dram", cast: "Uydurma Oyuncu", releaseDate: "1999-01-01" },
  episodes: Object.fromEntries([1, 2, 3, 4, 5].map((season) => [season, Array.from({ length: 24 }, (_, i) => episode(String(season * 100 + i + 1), i + 1, `Uydurma Bölüm ${season}-${i + 1}`))])),
};

/** Arşiv yanıtı; bilinmeyen istekte undefined. */
function archive(username: string, query: URLSearchParams, origin: string): unknown {
  const action = query.get("action") ?? "";
  if (username === "buyuk-arsiv" && action in ARCHIVE) {
    return hugeArchive()[action]!.map((item) => {
      const { stream_icon, cover } = item as { stream_icon?: string; cover?: string };
      return { ...item, ...(stream_icon ? { stream_icon: origin + stream_icon } : {}), ...(cover ? { cover: origin + cover } : {}) };
    });
  }
  if (action === "get_vod_info") return { info: FILM_INFO[query.get("vod_id") ?? ""] ?? [], movie_data: {} };
  if (action === "get_series_info" && username === "buyuk-arsiv") return LONG_SERIES;
  if (action === "get_series_info") return SERIES_INFO[query.get("series_id") ?? ""] ?? [];
  if (!(action in ARCHIVE)) return undefined;
  if (username === "genis-arsiv" && action === "get_vod_streams") {
    return Array.from({ length: 100 }, (_, i) => film(i + 1, `Uydurma Film ${i} (2001)`, "10", i));
  }
  return ["kullanici", "genis-arsiv", "yarim-arsiv"].includes(username) ? ARCHIVE[action as keyof typeof ARCHIVE] : [];
}

/** Sunucu adına göre tutulur: yan yana koşan test dosyaları birbirini etkilemesin. */
const failing = new Set<string>();
const listRequests = new Map<string, number>();

const base64 = (text: string) => btoa(String.fromCharCode(...new TextEncoder().encode(text)));

/** Birer saatlik programlar; süren programın sırası 2'dir. */
const PROGRAMMES = ["Gece Filmi", "Sabah Haberleri", "Ana Haber", "Yerli Dizi: Çığ", "Gece Kuşağı", "Belgesel"];

function programmes(): object[] {
  const hour = 3600;
  const start = Math.floor(Date.now() / 1000 / hour - 2) * hour;
  return PROGRAMMES.map((title, i) => ({
    title: base64(title),
    start_timestamp: String(start + i * hour),
    stop_timestamp: String(start + (i + 1) * hour),
  }));
}

function account(username: string): object {
  const day = 86_400;
  const now = Math.floor(Date.now() / 1000);
  const block = 600;
  const timed = username === "on-dakika";
  const expired = username === "suresi-dolmus" || (timed && Math.floor(now / block) % 2 === 1);
  return {
    user_info: {
      auth: 1,
      username,
      status: expired ? "Expired" : username === "kapali" ? "Banned" : "Active",
      exp_date: String(expired ? now - day : timed ? (Math.floor(now / block) + 1) * block : now + 30 * day),
      max_connections: username === "genis-arsiv" ? "2" : "1",
      allowed_output_formats: ["m3u8", "ts", "rtmp"],
    },
    server_info: { url: "panel.example", port: "8080", server_protocol: "http" },
  };
}

/** Gerçek panel logonun tam adresini verir. */
const fullLogos = (origin: string, streams: Stream[]) => streams.map((s) => (s.stream_icon ? { ...s, stream_icon: origin + s.stream_icon } : s));

function picture(name: string): Response {
  const bytes = name === "buyuk" ? new Uint8Array(3 * 1024 * 1024) : LOGOS[Number(name)] && Uint8Array.from(atob(LOGOS[Number(name)]!), (c) => c.charCodeAt(0));
  return bytes ? new Response(bytes, { headers: { "content-type": "image/png" } }) : new Response("", { status: 404 });
}

function playlist(origin: string, username: string, password: string): string {
  const lines = ["#EXTM3U"];
  for (const stream of fullLogos(origin, STREAMS)) {
    const group = CATEGORIES.find((c) => c.category_id === stream.category_id)!.category_name;
    lines.push(
      `#EXTINF:-1 tvg-id="" tvg-name="${stream.name}" tvg-logo="${stream.stream_icon}" group-title="${group}",${stream.name}`,
      `${origin}/live/${username}/${password}/${stream.stream_id}.ts`,
    );
  }
  lines.push('#EXTINF:-1 group-title="Filmler",Uydurma Film', `${origin}/movie/${username}/${password}/900.mkv`);
  return lines.join("\n");
}

function playback(file: string): string {
  if (file.startsWith("1.")) return TRT;
  return file.endsWith(".ts") ? `${APPLE}/bipbop_16x9/gear4/main.ts` : MUX;
}

export async function panel(request: Request): Promise<Response> {
  const url = new URL(request.url);
  if (url.pathname === "/_sayac") return Response.json(listRequests.get(url.host) ?? 0);
  if (url.pathname === "/_ariza") {
    const on = url.searchParams.get("ac") === "1";
    if (on) failing.add(url.host);
    else failing.delete(url.host);
    return Response.json(on);
  }
  if (failing.has(url.host)) return new Response("", { status: 500 });

  const [, picked] = /^\/logo\/(\w+)\.png$/.exec(url.pathname) ?? [];
  if (picked) return picture(picked);

  const [, live, liveUser, livePassword, file] = url.pathname.split("/");
  const stored = live === "movie" || live === "series";
  const inPath = live === "live" || stored;
  const username = inPath ? decodeURIComponent(liveUser ?? "") : url.searchParams.get("username") ?? "";
  const password = inPath ? decodeURIComponent(livePassword ?? "") : url.searchParams.get("password") ?? "";

  if (username === "apisiz" && url.pathname === "/player_api.php") return new Response("", { status: 404 });
  if (username === "reddet") return new Response("", { status: 403 });
  if (username === "bozuk") return new Response("<html>bakımdayız</html>", { headers: { "content-type": "text/html" } });
  if (username === "yavas") {
    await new Promise((resolve) => setTimeout(resolve, 60_000));
    return new Response("", { status: 504 });
  }
  if (password !== "parola") {
    return url.pathname === "/player_api.php" ? Response.json({ user_info: { auth: 0 } }) : new Response("", { status: 401 });
  }

  if (live === "live" && file) return Response.redirect(playback(file), 302);
  if (stored && file) return Response.redirect(VIDEO, 302);
  if (url.pathname === "/get.php") return new Response(playlist(url.origin, username, password));
  if (url.pathname !== "/player_api.php") return new Response("", { status: 404 });

  const lists: Record<string, () => { categories: typeof CATEGORIES; streams: Stream[] }> = {
    buyuk: big,
    "buyuk-arsiv": big,
    "tek-kategori": flat,
    html,
    bos: () => ({ categories: [], streams: [] }),
  };
  const data = lists[username]?.() ?? { categories: CATEGORIES, streams: STREAMS };
  switch (url.searchParams.get("action")) {
    case null:
      return Response.json(account(username));
    case "get_live_categories":
      return Response.json(data.categories);
    case "get_live_streams":
      listRequests.set(url.host, (listRequests.get(url.host) ?? 0) + 1);
      return Response.json(fullLogos(url.origin, data.streams));
    case "get_short_epg":
      return Response.json({ epg_listings: programmes().slice(2, 5) });
    case "get_simple_data_table":
      return Response.json({ epg_listings: programmes() });
    default: {
      const isSeries = /series/.test(url.searchParams.get("action") ?? "");
      if (username === "arsivsiz" || (username === "yarim-arsiv" && isSeries)) return new Response("", { status: 500 });
      return Response.json(archive(username, url.searchParams, url.origin) ?? []);
    }
  }
}
