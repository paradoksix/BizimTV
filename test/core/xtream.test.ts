import { expect, test, vi } from "vitest";
import { type ErrorCode, SourceError } from "../../src/core/errors.ts";
import { getText, MAX_BYTES } from "../../src/core/http.ts";
import type { Fetch } from "../../src/core/types.ts";
import { fetchAccount, fetchGuide, fetchListings, fetchLive, fetchShortEpg, liveUrl } from "../../src/core/xtream.ts";
import { viaPanel, xtream } from "./helpers.ts";

const reply = (body: unknown, status = 200): Fetch => async () => Response.json(body, { status });

test("hesap bilgisi okunur", async () => {
  const account = await fetchAccount(xtream(), viaPanel, Date.now());
  expect(account).toMatchObject({ status: "active", maxConnections: 1, formats: ["m3u8", "ts"] });
  expect(account.expiresAt).toBeGreaterThan(Date.now());
});

test("süresiz hesapta bitiş tarihi boştur", async () => {
  const f = reply({ user_info: { auth: 1, status: "Active", exp_date: null, allowed_output_formats: ["ts", "rtmp"] } });
  expect(await fetchAccount(xtream(), f, Date.now())).toEqual({ status: "active", formats: ["ts"] });
});

test.each<[string, ErrorCode]>([
  ["suresi-dolmus", "expired"],
  ["kapali", "disabled"],
  ["bozuk", "bad_response"],
  ["reddet", "refused"],
])("%s hesabı: %s", async (username, code) => {
  await expect(fetchAccount(xtream(username), viaPanel, Date.now())).rejects.toEqual(new SourceError(code));
});

test("yanlış şifre", async () => {
  await expect(fetchAccount(xtream("kullanici", "x"), viaPanel, 0)).rejects.toEqual(new SourceError("auth"));
});

test("durumu etkin görünse de tarihi geçmiş hesap süresi dolmuş sayılır", async () => {
  const f = reply({ user_info: { auth: 1, status: "Active", exp_date: "1700000000" } });
  await expect(fetchAccount(xtream(), f, Date.now())).rejects.toEqual(new SourceError("expired"));
});

test.each<[number, ErrorCode]>([
  [401, "auth"],
  [403, "refused"],
  [404, "bad_response"],
  [500, "unreachable"],
  [521, "unreachable"],
])("HTTP %i: %s", async (status, code) => {
  await expect(getText("http://panel.example/", reply("", status))).rejects.toEqual(new SourceError(code));
});

test("yanıt vermeyen sağlayıcı beklenmez", async () => {
  const url = "http://panel.example:8080/player_api.php?username=yavas&password=parola";
  await expect(getText(url, viaPanel, 50)).rejects.toEqual(new SourceError("unreachable"));
});

test("gövdesi yarıda duran sağlayıcı beklenmez", async () => {
  const stuck: Fetch = async () => new Response(new ReadableStream({ start: (c) => c.enqueue(new Uint8Array(8)) }));
  await expect(getText("http://panel.example/", stuck, 50)).rejects.toEqual(new SourceError("unreachable"));
});

test("ağ hatası", async () => {
  const f: Fetch = async () => { throw new TypeError("http://panel.example/parola okunamadı"); };
  await expect(getText("http://panel.example/", f)).rejects.toEqual(new SourceError("unreachable"));
});

test("24 MB'tan büyük yanıt", async () => {
  const f: Fetch = async () => new Response("a".repeat(MAX_BYTES + 1));
  await expect(getText("http://panel.example/l", f)).rejects.toEqual(new SourceError("too_large"));
});

test("aynı adlı kategoriler birleşir, sıra korunur", async () => {
  const categories = await fetchLive(xtream(), viaPanel);
  expect(categories.map((c) => c.name)).toEqual(["Ulusal Kanallar", "Spor", "Haber", "Çocuk & Aile", "Yetişkin"]);
  expect(categories[0]!.channels[0]).toMatchObject({ id: "x1", name: "TRT 1" });
  expect(categories[1]!.channels.length).toBeGreaterThan(1);
  expect(categories[4]!.adult).toBe(true);
});

test("dizi yerine nesne ve sayı yerine metin gelirse de okunur", async () => {
  const f: Fetch = async (url) =>
    Response.json(
      url.includes("get_live_categories")
        ? [{ category_id: 7, category_name: "Spor" }]
        : { "0": { stream_id: "9", name: "S", category_id: "7", stream_icon: null } },
    );
  expect((await fetchLive(xtream(), f))[0]!.channels).toEqual([{ id: "x9", name: "S" }]);
});

test("is_adult işaretli kanal kategoriyi yetişkin yapar, kategorisi bilinmeyen kanal Diğer'e gider", async () => {
  const f: Fetch = async (url) =>
    Response.json(
      url.includes("get_live_categories")
        ? [{ category_id: "1", category_name: "Gece" }]
        : [
            { stream_id: 1, name: "A", category_id: "1", is_adult: "1" },
            { stream_id: 2, name: "B", category_id: "99" },
            { stream_id: null, name: "C", category_id: "1" },
          ],
    );
  const categories = await fetchLive(xtream(), f);
  expect(categories.map((c) => [c.name, c.adult, c.channels.length])).toEqual([["Gece", true, 1], ["Diğer", false, 1]]);
});

test("bozuk ya da gömülü logo kanalı düşürmez, logosuz bırakır", async () => {
  const streams = ["http://", "data:image/png;base64,AAAA", "https://logo.example/a.png"].map((stream_icon, i) => ({
    stream_id: i + 1, name: `K${i}`, category_id: "1", stream_icon,
  }));
  const f: Fetch = async (url) =>
    Response.json(url.includes("get_live_categories") ? [{ category_id: "1", category_name: "A" }] : streams);
  expect((await fetchLive(xtream(), f))[0]!.channels.map((c) => c.logo)).toEqual([undefined, undefined, "https://logo.example/a.png"]);
});

test("yavaş hazırlanan liste beklenir", async () => {
  vi.useFakeTimers();
  try {
    const f: Fetch = (url) =>
      new Promise((resolve) => {
        const list = url.includes("get_live_categories") ? [{ category_id: "1", category_name: "A" }] : [{ stream_id: 1, name: "K", category_id: "1" }];
        setTimeout(() => resolve(Response.json(list)), 45_000);
      });
    const live = fetchLive(xtream(), f);
    await vi.advanceTimersByTimeAsync(100_000);
    expect(await live).toHaveLength(1);
  } finally {
    vi.useRealTimers();
  }
});

test("uydurma sağlayıcının süreli hesabı on dakikada bir açılıp kapanır", async () => {
  const at = (iso: string) => {
    vi.setSystemTime(new Date(iso));
    return fetchAccount(xtream("on-dakika"), viaPanel, Date.now());
  };
  try {
    expect((await at("2026-12-26T10:03:00Z")).expiresAt).toBe(Date.parse("2026-12-26T10:10:00Z"));
    await expect(at("2026-12-26T10:12:00Z")).rejects.toEqual(new SourceError("expired"));
    expect((await at("2026-12-26T10:21:00Z")).expiresAt).toBe(Date.parse("2026-12-26T10:30:00Z"));
  } finally {
    vi.useRealTimers();
  }
});

test("liste yerine hata nesnesi gelirse anlaşılmayan yanıt", async () => {
  await expect(fetchLive(xtream(), reply({ user_info: { auth: 0 } }))).rejects.toEqual(new SourceError("bad_response"));
});

test("program adları çözülür", async () => {
  const [now, next] = await fetchShortEpg(xtream(), "x1", viaPanel);
  expect(now!.title).toBe("Ana Haber");
  expect(now!.start).toBeLessThanOrEqual(Date.now());
  expect(now!.end).toBeGreaterThan(Date.now());
  expect(next!.title).toBe("Yerli Dizi: Çığ");
});

test("programı olmayan kanalda boş liste", async () => {
  expect(await fetchShortEpg(xtream(), "x1", reply([]))).toEqual([]);
});

test("program bilgisi gecikirse beklenmez", async () => {
  await expect(fetchShortEpg(xtream("yavas"), "x1", viaPanel, 50)).rejects.toEqual(new SourceError("unreachable"));
});

test.each([[0, "Ana Haber"], [60, "Sabah Haberleri"], [90, "Gece Filmi|Sabah Haberleri"], [-60, "Yerli Dizi: Çığ"], [-120, "Gece Kuşağı"]])(
  "rehber %i dakika kaydırılınca süren program: %s",
  async (shiftMin, titles) => {
    const now = Date.now();
    const list = await fetchGuide(xtream(), "x1", viaPanel, now, shiftMin);
    expect(titles.split("|")).toContain(list[0]!.title);
    expect(list[0]!.start).toBeLessThanOrEqual(now);
    expect(list[0]!.end).toBeGreaterThan(now);
  },
);

test("tam rehberi olmayan sağlayıcıda kısa rehber kaydırılır", async () => {
  const now = Date.now();
  const short: Fetch = (url, init) => (url.includes("get_simple_data_table") ? Promise.resolve(Response.json([])) : viaPanel(url, init));
  const [raw] = await fetchShortEpg(xtream(), "x1", viaPanel);
  const [first] = await fetchGuide(xtream(), "x1", short, now, 60);
  expect(first).toEqual({ title: "Ana Haber", start: raw!.start + 3_600_000, end: raw!.end + 3_600_000 });
});

test("yayın adresi kaçışlanır", () => {
  expect(liveUrl(xtream("a/b", "p&?"), "x1", "ts")).toBe("http://panel.example:8080/live/a%2Fb/p%26%3F/1.ts");
});

test("hata iletisi adres ya da şifre içermez", async () => {
  const error = await fetchAccount(xtream("reddet"), viaPanel, 0).catch((e: Error) => e);
  expect(String((error as Error).stack)).not.toMatch(/parola|panel\.example/);
});

test("numaralı istenince kanal, sağlayıcının tam listesindeki sırasını taşır", async () => {
  const numbered = (await fetchLive(xtream(), viaPanel, true)).flatMap(({ channels }) => channels);
  expect(numbered.find(({ name }) => name === "Spor Yedek")).toMatchObject({ no: 8 });
  expect(numbered.find(({ name }) => name === "TRT 1")).toMatchObject({ no: 1 });
  const plain = (await fetchLive(xtream(), viaPanel)).flatMap(({ channels }) => channels);
  expect(plain.some((channel) => "no" in channel)).toBe(false);
});

test("okunamayan program satırları da sayılır", async () => {
  const rows = [{ title: "QW5h", start_timestamp: "1", stop_timestamp: "2" }, { title: "QW5h", start: "20:00" }, "x"];
  const f: Fetch = async () => Response.json({ epg_listings: rows });
  expect(await fetchListings(xtream(), "x1", "get_short_epg", f)).toEqual({ rows: 2, list: [{ title: "Ana", start: 1_000, end: 2_000 }] });
  expect(await fetchListings(xtream(), "x1", "get_short_epg", async () => Response.json([]))).toEqual({ rows: 0, list: [] });
});
