/**
 * Uydurma IPTV sağlayıcısı. Testlerde, yerelde ve TV provasında aynı kod çalışır.
 * Davranışı kullanıcı adı belirler, şifre hep "parola"dır:
 *   kullanici, suresi-dolmus, kapali, yavas, bozuk, reddet, bos, buyuk, tek-kategori, html,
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

const LOGO = "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ac/No_image_available.svg/200px-No_image_available.svg.png";
const TRT = "https://tv-trt1.medya.trt.com.tr/master.m3u8";
const MUX = "https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8";
const APPLE = "http://devstreaming-cdn.apple.com/videos/streaming/examples";

const channel = (stream_id: number, name: string, category_id: string, stream_icon = LOGO): Stream => ({
  stream_id,
  name,
  category_id,
  stream_icon,
  is_adult: category_id === "5" ? "1" : "0",
  epg_channel_id: null,
});

const STREAMS = [
  channel(1, "TRT 1", "1"),
  channel(2, "Deneme Kanalı", "1"),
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

/** Sunucu adına göre tutulur: yan yana koşan test dosyaları birbirini etkilemesin. */
const failing = new Set<string>();
const listRequests = new Map<string, number>();

const base64 = (text: string) => btoa(String.fromCharCode(...new TextEncoder().encode(text)));

function programmes(): object[] {
  const hour = 3600;
  const start = Math.floor(Date.now() / 1000 / hour) * hour;
  return ["Ana Haber", "Yerli Dizi: Çığ", "Gece Kuşağı"].map((title, i) => ({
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
      max_connections: "1",
      allowed_output_formats: ["m3u8", "ts", "rtmp"],
    },
    server_info: { url: "panel.example", port: "8080", server_protocol: "http" },
  };
}

function playlist(origin: string, username: string, password: string): string {
  const lines = ["#EXTM3U"];
  for (const stream of STREAMS) {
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

  const [, live, liveUser, livePassword, file] = url.pathname.split("/");
  const username = live === "live" ? decodeURIComponent(liveUser ?? "") : url.searchParams.get("username") ?? "";
  const password = live === "live" ? decodeURIComponent(livePassword ?? "") : url.searchParams.get("password") ?? "";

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
  if (url.pathname === "/get.php") return new Response(playlist(url.origin, username, password));
  if (url.pathname !== "/player_api.php") return new Response("", { status: 404 });

  const lists: Record<string, () => { categories: typeof CATEGORIES; streams: Stream[] }> = {
    buyuk: big,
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
      return Response.json(data.streams);
    case "get_short_epg":
      return Response.json({ epg_listings: programmes() });
    default:
      return Response.json([]);
  }
}
