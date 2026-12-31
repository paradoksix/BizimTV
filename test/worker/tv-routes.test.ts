import { runInDurableObject } from "cloudflare:test";
import { env, exports } from "cloudflare:workers";
import { beforeEach, expect, test } from "vitest";
import type { Source } from "../../src/core/types.ts";
import worker, { type Tv } from "../../src/worker/index.ts";

const SITE = "https://bizimtv.example";
const MB = 1024 * 1024;
const TABLES = ["waiting", "device", "part", "state"];
/** TV'lerin kendi ürettiği anahtarlar. */
const KEY_A = "A".repeat(43);
const KEY_B = `${"b-_4".repeat(10)}xyz`;
const source: Source = { kind: "xtream", base: "http://panel.example:8080", username: "kullanici", password: "parola" };

const tv = () => env.TV.get(env.TV.idFromName("tv"));

beforeEach(() =>
  runInDurableObject<Tv, void>(tv(), (instance, state) => {
    instance.now = Date.now;
    for (const table of TABLES) state.storage.sql.exec(`DELETE FROM ${table}`);
  }),
);

const visit = (path: string, init?: RequestInit) => exports.default.fetch(SITE + path, { redirect: "manual", ...init });
/** TV'nin isteği. */
const ask = (method: string, path: string, body?: unknown, key = KEY_A) =>
  visit(path, {
    method,
    headers: { authorization: `Bearer ${key}`, ...(body === undefined ? {} : { "content-type": "application/json" }) },
    ...(body === undefined ? {} : { body: typeof body === "string" ? body : JSON.stringify(body) }),
  });
const answer = async (reply: Response): Promise<[number, unknown]> => [reply.status, await reply.json()];

/** Kodu alan, onaylanan ve bağlanan TV. */
async function linked(key = KEY_A): Promise<void> {
  const { kod } = await (await ask("POST", "/tv/esles", { model: "QE55" }, key)).json<{ kod: string }>();
  await tv().send(kod, null);
  await ask("DELETE", "/tv/esles", undefined, key);
}

test("ön istek Authorization'a ve PUT'a izin verir", async () => {
  const reply = await visit("/tv/yedek/ortak", { method: "OPTIONS" });
  expect(reply.status).toBe(204);
  expect(reply.headers.get("access-control-allow-origin")).toBe("*");
  // "*" Authorization'ı kapsamaz
  expect(reply.headers.get("access-control-allow-headers")).toBe("authorization, content-type");
  expect(reply.headers.get("access-control-allow-methods")).toBe("GET, POST, PUT, DELETE");
});

const bare = (path: string, change: object) => {
  const request = new Request(SITE + path, { headers: { authorization: `Bearer ${KEY_A}` } });
  return worker.fetch(request as never, { ...env, ...change });
};

test("yoklama kimlik istemez, bilgi vermez", async () => {
  for (const reply of [await visit("/tv/yokla"), await bare("/tv/yokla", { CONFIG_KEY: undefined })]) {
    expect([reply.status, await reply.text(), reply.headers.get("access-control-allow-origin")]).toEqual([204, "", "*"]);
    expect(reply.headers.get("cache-control")).toBe("no-store");
  }
});

test.each([{ CONFIG_KEY: undefined }, { SETUP_PASSWORD: undefined }])("gizli değerler eksikse 503: %o", async (change) => {
  const reply = await bare("/tv/esles", change);
  expect(await answer(reply)).toEqual([503, { hata: "ayarsiz" }]);
  expect(reply.headers.get("access-control-allow-origin")).toBe("*");
});

test("anahtarsız ya da bozuk anahtarlı istek 401", async () => {
  for (const authorization of [undefined, "Bearer kisa", `Bearer ${KEY_A}A`, `Basic ${KEY_A}`, `Bearer ${"!".repeat(43)}`]) {
    for (const [method, path] of [["GET", "/tv/esles"], ["PUT", "/tv/yedek/ortak"], ["POST", "/tv/ayril"]] as const) {
      const reply = await visit(path, { method, headers: authorization ? { authorization } : {} });
      expect(await answer(reply)).toEqual([401, { hata: "anahtar" }]);
    }
  }
});

test("TV kodu alır, hesabı alır, bağlanır, ayrılır", async () => {
  expect(await answer(await ask("GET", "/tv/esles"))).toEqual([200, { durum: "yok" }]);
  const { kod, kalanSn } = await (await ask("POST", "/tv/esles", { model: "QE55" })).json<{ kod: string; kalanSn: number }>();
  expect(kalanSn).toBe(600);
  expect(await answer(await ask("GET", "/tv/esles"))).toEqual([200, { durum: "bekliyor", kalanSn: 600 }]);
  expect(await tv().find(kod)).toEqual({ ad: "QE55" });
  await tv().send(kod, source);
  expect(await answer(await ask("GET", "/tv/esles"))).toEqual([200, { durum: "onay", kaynak: source, kalanSn: 600 }]);
  for (let i = 0; i < 2; i++) expect(await answer(await ask("DELETE", "/tv/esles"))).toEqual([200, { bagli: true }]);
  expect((await ask("GET", "/tv/yedek/ortak")).status).toBe(200);
  expect(await answer(await ask("POST", "/tv/ayril"))).toEqual([200, { ok: true }]);
  expect(await answer(await ask("GET", "/tv/yedek/ortak"))).toEqual([401, { hata: "tanimsiz" }]);
});

test("beş kod beklerken altıncı TV 429 alır", async () => {
  for (const letter of "CDEFG") expect((await ask("POST", "/tv/esles", {}, letter.repeat(43))).status).toBe(200);
  expect(await answer(await ask("POST", "/tv/esles", {}))).toEqual([429, { hata: "dolu" }]);
});

test("başka anahtarla hesap alınamaz", async () => {
  const { kod } = await (await ask("POST", "/tv/esles", { model: "QE55" }, KEY_A)).json<{ kod: string }>();
  await tv().send(kod, source);
  expect(await answer(await ask("GET", "/tv/esles", undefined, KEY_B))).toEqual([200, { durum: "yok" }]);
  expect(await answer(await ask("DELETE", "/tv/esles", undefined, KEY_B))).toEqual([200, { bagli: false }]);
  expect(await answer(await ask("GET", "/tv/esles", undefined, KEY_A))).toMatchObject([200, { durum: "onay" }]);
});

test("sunucu anahtarın kendisini saklamaz", async () => {
  await linked(KEY_A);
  await ask("POST", "/tv/esles", { model: "QE65" }, KEY_B);
  const stored = await runInDurableObject(tv(), (_, state) =>
    JSON.stringify(["waiting", "device"].map((table) => state.storage.sql.exec(`SELECT * FROM ${table}`).toArray())),
  );
  for (const name of ["QE55", "QE65"]) expect(stored).toContain(name);
  expect(stored).not.toContain(KEY_A);
  expect(stored).not.toContain(KEY_B);
});

test("yedek yazılır, okunur, çakışma 409", async () => {
  await linked(KEY_A);
  await linked(KEY_B);
  expect(await answer(await ask("GET", "/tv/yedek/ortak"))).toEqual([200, { surum: 0, veri: null }]);
  const veri = { favoriler: ["Çocuk & Aile"], "__proto__x": 1 };
  const [status, { surum }] = (await answer(await ask("PUT", "/tv/yedek/ortak", { surum: 0, veri }))) as [number, { surum: number }];
  expect([status, surum]).toEqual([200, expect.any(Number)]);
  expect(await answer(await ask("PUT", "/tv/yedek/ortak", { surum: 0, veri: {} }, KEY_B))).toEqual([409, { hata: "eski", surum }]);
  expect(await answer(await ask("GET", "/tv/yedek/ortak", undefined, KEY_B))).toEqual([200, { surum, veri, zaman: expect.any(Number) }]);
  expect(await answer(await ask("PUT", "/tv/yedek/ortak", { surum, veri: null }, KEY_B))).toEqual([200, { surum: 0 }]);
  expect(await answer(await ask("GET", "/tv/yedek/ortak"))).toEqual([200, { surum: 0, veri: null }]);
});

test("yirmi birinci parça 409", async () => {
  await linked();
  for (let i = 0; i < 20; i++) expect((await ask("PUT", `/tv/yedek/profil-${i}`, { surum: 0, veri: i })).status).toBe(200);
  expect(await answer(await ask("PUT", "/tv/yedek/ortak", { surum: 0, veri: 1 }))).toEqual([409, { hata: "cok_parca" }]);
});

test("biçimsiz gövde 400, hiçbir şey yazılmaz", async () => {
  await linked();
  for (const body of ["", "{", "[]", "null", { veri: 1 }, { surum: 0 }, { surum: -1, veri: 1 }, { surum: 0.5, veri: 1 }, { surum: "0", veri: 1 }]) {
    expect(await answer(await ask("PUT", "/tv/yedek/ortak", body))).toEqual([400, { hata: "bicim" }]);
  }
  expect(await answer(await ask("GET", "/tv/yedek/ortak"))).toEqual([200, { surum: 0, veri: null }]);
});

/** JSON metni tam `bytes` bayt olan değer; "ç" iki bayttır. */
const sized = (bytes: number) => `${"ç".repeat((bytes - 2) >> 1)}${bytes % 2 ? "x" : ""}`;
const streamed = (text: string) =>
  new ReadableStream<Uint8Array>({
    start(controller) {
      const bytes = new TextEncoder().encode(text);
      for (let at = 0; at < bytes.length; at += 60_001) controller.enqueue(bytes.subarray(at, at + 60_001));
      controller.close();
    },
  });

test("1 MB'ı aşan parça 413, tam 1 MB geçer", async () => {
  await linked();
  const exact = JSON.stringify({ surum: 0, veri: sized(MB) });
  const over = JSON.stringify({ surum: 0, veri: sized(MB + 1) });
  const far = JSON.stringify({ surum: 0, veri: "x".repeat(3 * MB) });
  const put = (body: BodyInit) =>
    visit("/tv/yedek/ortak", { method: "PUT", headers: { authorization: `Bearer ${KEY_A}` }, body, duplex: "half" } as RequestInit);
  for (const body of [over, streamed(over), far, streamed(far)]) expect(await answer(await put(body))).toEqual([413, { hata: "cok_buyuk" }]);
  expect(await answer(await put(streamed(exact)))).toEqual([200, { surum: expect.any(Number) }]);
  const { veri } = await (await ask("GET", "/tv/yedek/ortak")).json<{ veri: string }>();
  expect(veri === sized(MB)).toBe(true);
});

test("geçersiz parça adı, yol ve yöntem 404", async () => {
  await linked();
  for (const part of ["profil-", "profil-A", `profil-${"a".repeat(17)}`, "baska", "ortak/", "", "ortak%2f"]) {
    expect(await answer(await ask("GET", `/tv/yedek/${part}`))).toEqual([404, { hata: "yok" }]);
  }
  for (const [method, path] of [["GET", "/tv/"], ["POST", "/tv/yedek/ortak"], ["PUT", "/tv/esles"], ["GET", "/tv/ayril"], ["POST", "/tv/yokla"]] as const) {
    expect((await ask(method, path)).status).toBe(404);
  }
  expect((await ask("PUT", `/tv/yedek/profil-${"a".repeat(16)}`, { surum: 0, veri: 1 })).status).toBe(200);
});

test("bütün hatalar CORS başlığı taşır", async () => {
  await linked();
  const replies = [
    [401, await visit("/tv/esles")],
    [401, await ask("GET", "/tv/yedek/ortak", undefined, KEY_B)],
    [404, await ask("GET", "/tv/yedek/baska")],
    [400, await ask("PUT", "/tv/yedek/ortak", "{")],
    [409, await ask("PUT", "/tv/yedek/ortak", { surum: 7, veri: 1 })],
    [413, await ask("PUT", "/tv/yedek/ortak", "x".repeat(2 * MB))],
  ] as const;
  for (const [status, reply] of replies) {
    expect([reply.status, reply.headers.get("access-control-allow-origin"), reply.headers.get("cache-control")]).toEqual([status, "*", "no-store"]);
    await reply.body?.cancel();
  }
});
