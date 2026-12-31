import { runDurableObjectAlarm, runInDurableObject } from "cloudflare:test";
import { env } from "cloudflare:workers";
import { beforeEach, expect, test } from "vitest";
import type { Source } from "../../src/core/types.ts";
import type { Tv } from "../../src/worker/index.ts";
import { importKey, unseal } from "../../src/worker/vault.ts";

type Stub = DurableObjectStub<Tv>;
type Row = Record<string, SqlStorageValue>;

const account: Source = { kind: "xtream", base: "http://panel.example:8080", username: "kullanici", password: "parola" };
const MINUTE = 60_000;
const LATER = 10 * MINUTE + 1;

let stub: Stub;
beforeEach(() => void (stub = env.TV.get(env.TV.idFromName(crypto.randomUUID()))));

const advance = (ms: number) =>
  runInDurableObject<Tv, void>(stub, (tv) => {
    const at = tv.now() + ms;
    tv.now = () => at;
  });
const rows = (table: string): Promise<Row[]> =>
  runInDurableObject(stub, (_, state) => state.storage.sql.exec<Row>(`SELECT * FROM ${table}`).toArray());

async function code(id: string, model: unknown = "QE55"): Promise<string> {
  const reply = await stub.ask(id, model);
  if ("error" in reply) throw new Error(reply.error);
  return reply.kod;
}

/** Var olmayan ama biçimi doğru bir kod. */
const wrong = (real = "") => (real === "AAAAAAAA" ? "BBBBBBBB" : "AAAAAAAA");

test("kod TV'ye hesabı bir kez, yalnızca isteyen cihaza verir", async () => {
  const kod = await code("tv1", "QE55");
  expect(kod).toMatch(/^[A-HJKMNP-Z2-9]{8}$/);
  expect(await stub.pairing("tv1")).toEqual({ durum: "bekliyor", kalanSn: 600 });
  expect(await stub.find(kod)).toEqual({ ad: "QE55" });
  expect(await stub.send(kod, account)).toEqual({ id: "tv1", zaman: expect.any(Number) });
  expect(await stub.pairing("tv2")).toEqual({ durum: "yok" });
  // Yanıt kaybolursa yeniden istenir
  for (let i = 0; i < 2; i++) expect(await stub.pairing("tv1")).toMatchObject({ durum: "onay", kaynak: account });
  for (let i = 0; i < 2; i++) expect(await stub.taken("tv1")).toEqual({ bagli: true });
  expect(await stub.pairing("tv1")).toEqual({ durum: "yok" });
  expect(await rows("waiting")).toEqual([]);
});

test("onaylanmış kod ikinci kez kullanılamaz", async () => {
  const kod = await code("tv1");
  await stub.send(kod, account);
  expect(await stub.find(kod)).toEqual({ error: "kod_yanlis" });
  expect(await stub.send(kod, null)).toEqual({ error: "kod_yanlis" });
  expect(await stub.pairing("tv1")).toMatchObject({ durum: "onay", kaynak: account });
});

test("onaysız kod bırakılınca TV bağlanmaz", async () => {
  const kod = await code("tv1");
  expect(await stub.taken("tv1")).toEqual({ bagli: false });
  expect(await stub.pairing("tv1")).toEqual({ durum: "yok" });
  expect(await stub.find(kod)).toEqual({ error: "kod_yanlis" });
});

test("yalnızca yedek bağlanır", async () => {
  await stub.send(await code("tv1"), null);
  expect(await stub.pairing("tv1")).toEqual({ durum: "onay", kaynak: null, kalanSn: 600 });
  expect(await stub.taken("tv1")).toEqual({ bagli: true });
});

test("yazım düzeltilir, bozuk biçim deneme sayılmaz", async () => {
  const kod = await code("tv1");
  for (let i = 0; i < 20; i++) {
    for (const bad of ["", null, "ABC", "0OIL1111"]) expect(await stub.find(bad)).toEqual({ error: "kod_bicim" });
  }
  expect(await stub.find(` ${kod.slice(0, 4).toLowerCase()}-${kod.slice(4).toLowerCase()} `)).toEqual({ ad: "QE55" });
});

test("on yanlış koddan sonra doğru kod da geçmez, 10 dakika sonra geçer", async () => {
  const kod = await code("tv1");
  for (let i = 0; i < 10; i++) expect(await stub.find(wrong(kod))).toEqual({ error: "kod_yanlis" });
  expect(await stub.find(kod)).toEqual({ error: "kod_kilitli" });
  expect(await stub.send(kod, account)).toEqual({ error: "kod_kilitli" });
  expect(await stub.pairing("tv1")).toMatchObject({ durum: "bekliyor" });
  await advance(LATER);
  expect(await stub.find(await code("tv1"))).toEqual({ ad: "QE55" });
});

test("altıncı bekleyen kod geri çevrilir; aynı TV kendi kodunu yeniler", async () => {
  const first = await code("tv1");
  for (const id of ["tv2", "tv3", "tv4", "tv5"]) await code(id);
  expect(await stub.ask("tv6", "QE55")).toEqual({ error: "dolu" });
  const second = await code("tv1");
  expect(await stub.find(first)).toEqual({ error: "kod_yanlis" });
  expect(await stub.find(second)).toEqual({ ad: "QE55" });
  // Onaylanan yer açar
  await stub.send(second, account);
  await code("tv6");
});

test("süresi dolan kod yer tutmaz ve geçmez", async () => {
  const kod = await code("tv1");
  for (const id of ["tv2", "tv3", "tv4", "tv5"]) await code(id);
  await advance(LATER);
  expect(await stub.pairing("tv1")).toEqual({ durum: "yok" });
  expect(await stub.find(kod)).toEqual({ error: "kod_yanlis" });
  expect(await stub.ask("tv6", "QE55")).toMatchObject({ kalanSn: 600 });
});

test("onaydan 10 dakika sonra geçici hesap silinir", async () => {
  await stub.send(await code("tv1"), account);
  await advance(LATER);
  expect(await stub.pairing("tv1")).toEqual({ durum: "yok" });
  expect(await stub.taken("tv1")).toEqual({ bagli: false });
  expect(await runDurableObjectAlarm(stub)).toBe(true);
  expect(await rows("waiting")).toEqual([]);
  expect(await runDurableObjectAlarm(stub)).toBe(false);
});

test("alarm en yakın süreye kurulur, kalanlar için yeniden kurulur", async () => {
  const alarm = () => runInDurableObject<Tv, number | null>(stub, (_, state) => state.storage.getAlarm());
  const untils = async () => (await rows("waiting")).map((row) => Number(row.until)).sort((a, b) => a - b);
  await code("tv1");
  await advance(5 * MINUTE);
  await code("tv2");
  const [early, late] = await untils();
  expect(await alarm()).toBe(early);
  await advance(5 * MINUTE + 1);
  await runDurableObjectAlarm(stub);
  expect(await untils()).toEqual([late]);
  expect(await alarm()).toBe(late);
});

test("onay süreyi yeniden başlatır", async () => {
  const kod = await code("tv1");
  await advance(9 * MINUTE);
  await stub.send(kod, account);
  await advance(9 * MINUTE);
  expect(await stub.pairing("tv1")).toEqual({ durum: "onay", kaynak: account, kalanSn: 60 });
});

test("saklanan kayıtta şifre açık durmaz", async () => {
  await stub.send(await code("tv1"), account);
  const [row] = await rows("waiting");
  const { iv, data } = row as { iv: ArrayBuffer; data: ArrayBuffer };
  const plain = new TextDecoder().decode(data);
  for (const secret of ["parola", "kullanici", "panel.example"]) expect(plain).not.toContain(secret);
  expect(await unseal(await importKey(env.CONFIG_KEY!), { iv, data })).toEqual(account);
});

test("anahtar değişince alınamayan hesap yok sayılır", async () => {
  await stub.send(await code("tv1"), account);
  await runInDurableObject(stub, (_, state) => void state.storage.sql.exec("UPDATE waiting SET data = ?", new Uint8Array(40).buffer));
  expect(await stub.pairing("tv1")).toEqual({ durum: "yok" });
});

test("model adı kısaltılır, boşsa Samsung TV", async () => {
  expect(await stub.find(await code("tv1", "Ü".repeat(200)))).toEqual({ ad: "Ü".repeat(60) });
  expect(await stub.find(await code("tv1", " Q\u0000E\n55\u202e "))).toEqual({ ad: "QE55" });
  for (const model of ["", 5, "\u0000", null]) expect(await stub.find(await code("tv1", model))).toEqual({ ad: "Samsung TV" });
});
