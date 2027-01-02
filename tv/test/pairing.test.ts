import { afterEach, beforeEach, expect, test, vi } from "vitest";
import type { Fetch, Source } from "../../src/core/types.ts";
import { acknowledge, newDeviceKey, Pairing, type PairingState } from "../src/pairing.ts";

const SERVER = "https://sunucu.example";
const KEY = "A".repeat(43);
const source: Source = { kind: "xtream", base: "http://panel.example:8080", username: "kullanici", password: "parola" };
const DOWN = new TypeError("ağ yok");

type Answer = object | number | Error;
/** Yola göre yanıt verir: sayı yalnızca durum kodudur, hata ağ hatasıdır. Son yanıt yinelenir. */
function server(answers: Record<string, Answer[]>) {
  const log: string[] = [];
  const requests: { url: string; init: RequestInit }[] = [];
  const f: Fetch = async (url, init = {}) => {
    const name = `${init.method ?? "GET"} ${new URL(url).pathname}`;
    log.push(name);
    requests.push({ url, init });
    const queue = answers[name] ?? [404];
    const answer = queue.length > 1 ? queue.shift()! : queue[0]!;
    if (answer instanceof Error) throw answer;
    return typeof answer === "number" ? Response.json({ hata: "x" }, { status: answer }) : Response.json(answer);
  };
  return { f, log, requests };
}
const code = (kod: string, kalanSn = 600) => ({ kod, kalanSn });
const waiting = (kalanSn = 600) => ({ durum: "bekliyor", kalanSn });
const approved = (kaynak: Source | null) => ({ durum: "onay", kaynak, kalanSn: 600 });

function start(f: Fetch, onAccount: (source: Source) => Promise<void> = async () => {}) {
  const states: PairingState[] = [];
  const pairing = new Pairing({ server: SERVER, deviceKey: KEY, model: "QE55", fetch: f, onState: (state) => states.push(state), onAccount });
  pairing.start();
  return { pairing, states, last: () => states.at(-1) };
}

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());
const pass = (ms: number) => vi.advanceTimersByTimeAsync(ms);

test("kod gösterilir, onaylanınca hesap bir kez verilir ve sorma biter", async () => {
  const { f, log, requests } = server({ "POST /tv/esles": [code("K7M4XR2P", 541)], "GET /tv/esles": [waiting(538), approved(source)] });
  const accounts: Source[] = [];
  const { states, last } = start(f, async (given) => void accounts.push(given));
  await pass(0);
  expect(states).toEqual([{ step: "asking" }, { step: "code", code: "K7M4XR2P", minutes: 10, backupOnly: false }]);
  await pass(3_000);
  expect(last()).toMatchObject({ minutes: 9 });
  await pass(3_000);
  expect(accounts).toEqual([source]);
  await pass(60_000);
  expect(log).toEqual(["POST /tv/esles", "GET /tv/esles", "GET /tv/esles"]);
  expect(JSON.parse(String(requests[0]!.init.body))).toEqual({ model: "QE55" });
  for (const { url, init } of requests) {
    expect(new Headers(init.headers).get("authorization")).toBe(`Bearer ${KEY}`);
    expect(url).not.toContain(KEY);
  }
});

test("hesap kasaya yazılamazsa aynı onay yeniden istenir", async () => {
  const { f } = server({ "POST /tv/esles": [code("K7M4XR2P")], "GET /tv/esles": [approved(source)] });
  let tries = 0;
  start(f, async () => {
    if (++tries === 1) throw new Error("depo");
  });
  await pass(3_000);
  await pass(3_000);
  await pass(30_000);
  expect(tries).toBe(2);
});

test("süresi dolan kodun yerine yenisi gelir", async () => {
  const { f } = server({ "POST /tv/esles": [code("AAAA2222"), code("BBBB3333")], "GET /tv/esles": [{ durum: "yok" }, waiting()] });
  const { states, last } = start(f);
  await pass(3_000);
  expect(last()).toMatchObject({ step: "code", code: "BBBB3333" });
  // Ekran arada boşalmaz
  expect(states.map(({ step }) => step)).toEqual(["asking", "code", "code"]);
});

test("sunucu doluysa 30 saniye sonra yeniden istenir", async () => {
  const { f, log } = server({ "POST /tv/esles": [429, code("K7M4XR2P")], "GET /tv/esles": [waiting()] });
  const { last } = start(f);
  await pass(29_000);
  expect([last(), log.length]).toEqual([{ step: "full" }, 1]);
  await pass(1_000);
  expect(last()).toMatchObject({ step: "code" });
});

test("ağ sonradan gelirse kod kendiliğinden gelir", async () => {
  const { f, log } = server({ "POST /tv/esles": [DOWN, DOWN, code("K7M4XR2P")], "GET /tv/esles": [waiting()] });
  const { last } = start(f);
  await pass(5_000);
  expect([last(), log.length]).toEqual([{ step: "offline" }, 2]);
  await pass(5_000);
  expect(last()).toMatchObject({ step: "code" });
});

test("yanıt vermeyen sunucu beklenmez", async () => {
  const f: Fetch = (_, init) => new Promise((_, reject) => init?.signal?.addEventListener("abort", () => reject(DOWN)));
  const { last } = start(f);
  await pass(10_000);
  expect(last()).toEqual({ step: "offline" });
});

test("kurulumu eksik sunucu ayrı söylenir", async () => {
  const { f } = server({ "POST /tv/esles": [503, code("K7M4XR2P")], "GET /tv/esles": [waiting()] });
  const { last } = start(f);
  await pass(0);
  expect(last()).toEqual({ step: "unready" });
  await pass(30_000);
  expect(last()).toMatchObject({ step: "code" });
});

test("kod ekrandayken kısa ağ kesintisi kodu kaldırmaz, uzunu kaldırır", async () => {
  const { f } = server({ "POST /tv/esles": [code("K7M4XR2P", 60), DOWN], "GET /tv/esles": [DOWN] });
  const { last } = start(f);
  await pass(9_000);
  expect(last()).toMatchObject({ step: "code", code: "K7M4XR2P" });
  await pass(55_000);
  expect(last()).toEqual({ step: "offline" });
});

test("yalnızca yedek bağlanırsa bu söylenir ve yeni kod gelir", async () => {
  const { f, log } = server({ "POST /tv/esles": [code("AAAA2222"), code("BBBB3333")], "GET /tv/esles": [approved(null), waiting()], "DELETE /tv/esles": [{ bagli: true }] });
  const accounts: unknown[] = [];
  const { last } = start(f, async (given) => void accounts.push(given));
  await pass(3_000);
  expect(last()).toEqual({ step: "code", code: "BBBB3333", minutes: 10, backupOnly: true });
  expect([accounts, log]).toEqual([[], ["POST /tv/esles", "GET /tv/esles", "DELETE /tv/esles", "POST /tv/esles"]]);
});

test("durdurulunca geç gelen onay hesap vermez", async () => {
  let release = (_: Response) => {};
  const f: Fetch = async (_, init) => (init?.method === "POST" ? Response.json(code("K7M4XR2P")) : new Promise((resolve) => (release = resolve)));
  const accounts: unknown[] = [];
  const { pairing, states } = start(f, async (given) => void accounts.push(given));
  await pass(3_000);
  const before = states.length;
  pairing.stop();
  release(Response.json(approved(source)));
  await pass(60_000);
  expect([accounts, states.length]).toEqual([[], before]);
});

test("aldım: bağlandı, bağlanmadı, ulaşılamadı", async () => {
  const ask = (answer: Answer) => acknowledge(SERVER, KEY, server({ "DELETE /tv/esles": [answer] }).f);
  expect([await ask({ bagli: true }), await ask({ bagli: false }), await ask(DOWN), await ask(503)]).toEqual([true, false, undefined, undefined]);
});

test("cihaz anahtarı 43 karakterdir ve her seferinde değişir", () => {
  const keys = new Set(Array.from({ length: 20 }, newDeviceKey));
  expect(keys.size).toBe(20);
  for (const key of keys) expect(key).toMatch(/^[\w-]{43}$/);
});

test("yalnızca yedek bağlanmak isteniyorsa bağlanınca biter, yeni kod istenmez", async () => {
  const { f, log } = server({ "POST /tv/esles": [code("AAAA2222"), code("BBBB3333")], "GET /tv/esles": [approved(null)], "DELETE /tv/esles": [{ bagli: true }] });
  let done = 0;
  const pairing = new Pairing({ server: SERVER, deviceKey: KEY, model: "QE55", fetch: f, onState: () => {}, onAccount: async () => {}, onBackup: () => ++done > 0 });
  pairing.start();
  await pass(3_000);
  await pass(60_000);
  expect([done, log]).toEqual([1, ["POST /tv/esles", "GET /tv/esles", "DELETE /tv/esles"]]);
});
