import { readFile } from "node:fs/promises";
import { expect, test } from "vitest";
import { endless, looper } from "../../mock/yayin.ts";
import { rehearsal, type Samples } from "../../mock/prova.ts";
import { viaPanel } from "./helpers.ts";

const clip = new Uint8Array(await readFile("tv-deneme/ornek/yayin.ts"));
const samples: Samples = async (name) =>
  ["yayin.ts", "film.mkv", "afis.jpg"].includes(name) ? new Response(await readFile(`tv-deneme/ornek/${name}`)) : new Response("", { status: 404 });
const BASE = "http://panel.example:8080";

/** Paketlerin sayaçlarını, saatlerini ve görüntü damgalarını okur. */
function inspect(ts: Uint8Array) {
  const last = new Map<number, number>();
  const clocks: number[] = [];
  const stamps: number[] = [];
  let breaks = 0;
  for (let i = 0; i < ts.length; i += 188) {
    expect(ts[i]).toBe(0x47);
    const pid = ((ts[i + 1]! & 0x1f) << 8) | ts[i + 2]!;
    const [adaptation, payload] = [ts[i + 3]! & 0x20, ts[i + 3]! & 0x10];
    if (pid === 0x1fff) continue;
    const counter = ts[i + 3]! & 15;
    const before = last.get(pid);
    if (payload && before !== undefined && counter !== ((before + 1) & 15)) breaks++;
    if (payload) last.set(pid, counter);
    if (adaptation && ts[i + 4]! > 0 && ts[i + 5]! & 0x10) {
      clocks.push((ts[i + 6]! * 2 ** 25 + ts[i + 7]! * 2 ** 17 + ts[i + 8]! * 2 ** 9 + ts[i + 9]! * 2 + (ts[i + 10]! >> 7)) / 90_000);
    }
    const p = i + 4 + (adaptation ? ts[i + 4]! + 1 : 0);
    if (payload && ts[i + 1]! & 0x40 && ts[p] === 0 && ts[p + 1] === 0 && ts[p + 2] === 1 && ts[p + 3] === 0xe0) {
      stamps.push((((ts[p + 9]! >> 1) & 7) * 2 ** 30 + ts[p + 10]! * 2 ** 22 + (ts[p + 11]! >> 1) * 2 ** 15 + ts[p + 12]! * 2 ** 7 + (ts[p + 13]! >> 1)) / 90_000);
    }
  }
  return { breaks, clocks, stamps };
}

test("bitmeyen yayın: parça dönerken sayaç kopmaz, saat ve görüntü damgası düzenli ilerler", () => {
  const next = looper(clip, 3.2);
  const { breaks, clocks, stamps } = inspect(Buffer.concat([next(0), next(1), next(2)]));
  expect(breaks).toBe(0);
  expect(stamps).toHaveLength(240);
  for (let i = 1; i < stamps.length; i++) expect(stamps[i]! - stamps[i - 1]!).toBeCloseTo(0.04, 3);
  for (let i = 1; i < clocks.length; i++) expect(clocks[i]!).toBeGreaterThan(clocks[i - 1]!);
});

test("bitmeyen yayın: baştaki birikim hemen gelir, sonrası gerçek zamanlıdır, istenince biter", async () => {
  const from = Date.now();
  let bytes = 0;
  for await (const chunk of endless(clip, { seconds: 3.2, burst: 3.2, after: 1, how: "bitir" }) as unknown as AsyncIterable<Uint8Array>) bytes += chunk.length;
  expect(Date.now() - from).toBeGreaterThan(900);
  expect(Date.now() - from).toBeLessThan(3_000);
  expect(bytes / clip.length).toBeGreaterThan(1.1);
  expect(bytes / clip.length).toBeLessThan(1.6);
});

test("bitmeyen yayın: koparılabilir ve bağlantı açıkken susturulabilir", async () => {
  const drain = async (how: "kopar" | "sus") => {
    for await (const _ of endless(clip, { seconds: 3.2, burst: 0, after: 0.3, how }) as unknown as AsyncIterable<Uint8Array>);
    return "bitti";
  };
  await expect(drain("kopar")).rejects.toThrow();
  expect(await Promise.race([drain("sus"), new Promise((resolve) => setTimeout(resolve, 1_200, "açık"))])).toBe("açık");
});

test("prova: yayın adresi, gelen User-Agent ve örnek dosyalar", async () => {
  const provider = rehearsal(samples);
  const ask = (path: string, init?: RequestInit) => provider(new Request(BASE + path, init));
  const live = (await ask("/live/kullanici/parola/21.ts?ilk=1", { headers: { "user-agent": "oynatici/1" } }))!;
  expect(live.headers.get("content-type")).toBe("video/mp2t");
  expect(live.headers.has("content-length")).toBe(false);
  await live.body!.cancel();
  const who = (await ask("/_kimlik", { headers: { "user-agent": "uygulama/1" } }))!;
  expect(await who.json()).toEqual({ istek: "uygulama/1", yayin: "oynatici/1" });
  expect(who.headers.has("access-control-allow-origin")).toBe(false);
  expect((await ask("/ornek/film.mkv"))!.headers.get("content-type")).toBe("video/x-matroska");
  expect((await ask("/ornek/yok.mkv"))!.status).toBe(404);
  expect((await ask("/ornek/..%2f..%2fpackage.json"))!.status).toBe(404);
  expect((await ask("/afis/3999.jpg"))!.headers.get("content-type")).toBe("image/jpeg");
  expect((await ask("/live/kullanici/yanlis/21.ts"))).toBeUndefined();
  expect(await ask("/player_api.php")).toBeUndefined();
});

test("prova: kayıt yalnızca anahtarla yazılır ve okunur", async () => {
  const provider = rehearsal(samples, "gizli-anahtar");
  const ask = (path: string, init?: RequestInit) => provider(new Request(BASE + path, init));
  expect((await ask("/_kayit/yanlis", { method: "POST", body: "a" }))!.status).toBe(404);
  await ask("/_kayit/gizli-anahtar", { method: "POST", body: "bir\niki" });
  await ask("/_kayit/gizli-anahtar", { method: "POST", body: "üç" });
  expect(await (await ask("/_kayit/gizli-anahtar"))!.text()).toBe("bir\niki\nüç");
  await ask("/_kayit/gizli-anahtar", { method: "DELETE" });
  expect(await (await ask("/_kayit/gizli-anahtar"))!.text()).toBe("");
  expect((await rehearsal(samples)(new Request(`${BASE}/_kayit/undefined`)))!.status).toBe(404);
});

test("büyük arşiv: 20.000 kanal, 4.000 film, 2.000 dizi, her afiş ayrı adreste", async () => {
  const list = async (action: string) => (await viaPanel(`${BASE}/player_api.php?username=buyuk-arsiv&password=parola&action=${action}`)).json() as Promise<any[]>;
  expect(await list("get_live_streams")).toHaveLength(20_000);
  const films = await list("get_vod_streams");
  expect(films).toHaveLength(4_000);
  expect(new Set(films.map((f) => f.stream_icon)).size).toBe(4_000);
  expect(films[0].stream_icon).toBe(`${BASE}/afis/1.jpg`);
  expect(await list("get_series")).toHaveLength(2_000);
  const shelves = new Set((await list("get_vod_categories")).map((c) => c.category_id));
  expect(films.every((f) => shelves.has(f.category_id))).toBe(true);
});
