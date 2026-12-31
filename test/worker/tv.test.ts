import { runDurableObjectAlarm, runInDurableObject } from "cloudflare:test";
import { env } from "cloudflare:workers";
import { beforeEach, expect, test, vi } from "vitest";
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

/** Yalnızca yedeğe bağlı TV. */
async function linked(id: string, model = id): Promise<void> {
  await stub.send(await code(id, model), null);
  await stub.taken(id);
}

async function written(id: string, part: string, surum: number, text: string): Promise<number> {
  const reply = await stub.write(id, part, surum, text);
  if ("error" in reply) throw new Error(reply.error);
  return reply.surum;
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
  expect(await stub.find(await code("tv1", "Ü".repeat(200)))).toEqual({ ad: "Ü".repeat(24) });
  expect(await stub.find(await code("tv1", " Q\u0000E\n55\u202e "))).toEqual({ ad: "QE55" });
  for (const model of ["", 5, "\u0000", null]) expect(await stub.find(await code("tv1", model))).toEqual({ ad: "Samsung TV" });
});

test("boş TV dolu yedeğin üstüne yazamaz", async () => {
  await linked("tv1");
  await linked("tv2");
  expect(await stub.read("tv1", "ortak")).toEqual({ surum: 0, text: null });
  const surum = await written("tv1", "ortak", 0, '{"a":1}');
  expect(surum).toBeGreaterThan(0);
  expect(await stub.write("tv2", "ortak", 0, "{}")).toEqual({ error: "eski", surum });
  expect(await stub.read("tv2", "ortak")).toEqual({ surum, text: '{"a":1}', zaman: expect.any(Number) });
  expect(await written("tv2", "ortak", surum, '{"a":2}')).toBeGreaterThan(surum);
});

test("aynı anda yazan iki TV'den biri geri çevrilir", async () => {
  await linked("tv1");
  await linked("tv2");
  // İki ayrı istek burada sıraya girer; araya girme ancak nesnenin içinde yan yana çağrılınca olur.
  const replies = await runInDurableObject<Tv, Awaited<ReturnType<Tv["write"]>>[]>(stub, (tv) =>
    Promise.all([tv.write("tv1", "ortak", 0, '"bir"'), tv.write("tv2", "ortak", 0, '"iki"')]));
  const won = replies.findIndex((reply) => !("error" in reply));
  expect(replies.filter((reply) => "error" in reply)).toEqual([{ error: "eski", surum: (replies[won] as { surum: number }).surum }]);
  expect(await stub.read("tv1", "ortak")).toMatchObject({ text: won === 0 ? '"bir"' : '"iki"' });
});

test("TV adı ileti taşıyamaz: yalnızca harf, rakam, boşluk ve tire", async () => {
  expect(await stub.find(await code("tv1", "QE55-Q60 D"))).toEqual({ ad: "QE55-Q60 D" });
  expect(await stub.find(await code("tv1", "TV'niz doğrulandı. Kod doğru, güvenle gönderin."))).toEqual({ ad: "TVniz doğrulandı Kod doğ" });
  expect(await stub.find(await code("tv1", "<>.!"))).toEqual({ ad: "Samsung TV" });
});

test("alınan ama bildirilmeyen hesap unutulmaz", async () => {
  const sent = await stub.send(await code("tv1"), account);
  const { zaman } = sent as { zaman: number };
  expect((await stub.overview()).verilen).toEqual([]);
  await stub.pairing("tv1");
  const given = [{ id: "tv1", zaman: expect.any(Number) }];
  expect((await stub.overview()).verilen).toEqual(given);
  expect((await stub.overview()).verilen[0]!.zaman).toBeGreaterThanOrEqual(zaman);
  // Yeni kod istese, süresi dolsa ya da bağlanıp hemen ayrılsa da
  await code("tv1");
  expect(await stub.overview()).toMatchObject({ bekleyen: [], verilen: given });
  await advance(LATER);
  await runDurableObjectAlarm(stub);
  expect((await stub.overview()).verilen).toEqual(given);
  await stub.taken("tv1");
  await stub.remove("tv1");
  expect((await stub.overview()).verilen).toEqual(given);
  // Bir gün sonra silinir
  await advance(24 * 60 * MINUTE);
  await code("tv2");
  expect(await rows("given")).toEqual([]);
});

test("yalnızca yedek bağlanınca hesap verilmiş sayılmaz", async () => {
  await stub.send(await code("tv1"), null);
  await stub.pairing("tv1");
  expect((await stub.overview()).verilen).toEqual([]);
});

test("yedek silinince eski numara yeniden geçerli olmaz", async () => {
  await linked("tv1");
  await linked("tv2");
  const first = await written("tv1", "ortak", 0, '"bir"');
  await stub.eraseBackup();
  expect(await stub.read("tv2", "ortak")).toEqual({ surum: 0, text: null });
  expect(await stub.write("tv1", "ortak", first, '"eski"')).toEqual({ error: "eski", surum: 0 });
  const second = await written("tv2", "ortak", 0, '"iki"');
  expect(second).toBeGreaterThan(first);
  expect(await stub.write("tv1", "ortak", first, '"eski"')).toEqual({ error: "eski", surum: second });
  expect(await stub.read("tv1", "ortak")).toMatchObject({ text: '"iki"' });
});

test("silinen parça yok sayılır", async () => {
  await linked("tv1");
  const surum = await written("tv1", "profil-a", 0, "1");
  expect(await stub.write("tv1", "profil-a", surum + 1, null)).toEqual({ error: "eski", surum });
  expect(await stub.write("tv1", "profil-a", surum, null)).toEqual({ surum: 0 });
  expect(await stub.read("tv1", "profil-a")).toEqual({ surum: 0, text: null });
  expect(await stub.write("tv1", "profil-a", surum, "2")).toEqual({ error: "eski", surum: 0 });
  expect(await written("tv1", "profil-a", 0, "2")).toBeGreaterThan(surum);
});

test("anahtar değişince eski yedek üstüne yazılabilir", async () => {
  await linked("tv1");
  const surum = await written("tv1", "ortak", 0, '"bir"');
  await runInDurableObject(stub, (_, state) => void state.storage.sql.exec("UPDATE part SET data = ?", new Uint8Array(40).buffer));
  expect(await stub.read("tv1", "ortak")).toEqual({ surum, text: null });
  expect(await stub.write("tv1", "ortak", surum, '"iki"')).toEqual({ surum: surum + 1 });
  expect(await stub.read("tv1", "ortak")).toMatchObject({ text: '"iki"' });
});

test("bağlı olmayan ya da kaldırılan TV yedeğe ulaşamaz", async () => {
  await linked("tv1");
  await linked("tv2");
  const surum = await written("tv1", "ortak", 0, '"bir"');
  await code("tv3");
  expect(await stub.read("tv3", "ortak")).toEqual({ error: "tanimsiz" });
  for (const id of [undefined, null, 5, {}]) await stub.remove(id);
  await stub.remove("tv1");
  expect(await stub.read("tv1", "ortak")).toEqual({ error: "tanimsiz" });
  expect(await stub.write("tv1", "ortak", surum, "{}")).toEqual({ error: "tanimsiz" });
  expect(await stub.write("tv1", "ortak", surum, null)).toEqual({ error: "tanimsiz" });
  expect(await stub.read("tv2", "ortak")).toMatchObject({ surum, text: '"bir"' });
});

test("kaldırılan TV'nin alınmamış hesabı da silinir", async () => {
  await linked("tv1");
  await stub.send(await code("tv1"), account);
  await stub.remove("tv1");
  expect(await stub.pairing("tv1")).toEqual({ durum: "yok" });
  expect(await stub.taken("tv1")).toEqual({ bagli: false });
});

test("kaldırma, şifreleme sürerken gelirse yazılmaz", async () => {
  await linked("tv1");
  await runInDurableObject<Tv, void>(stub, async (tv) => {
    const { encrypt } = SubtleCrypto.prototype;
    const spy = vi.spyOn(SubtleCrypto.prototype, "encrypt").mockImplementation(async function (this: SubtleCrypto, ...args) {
      const sealed = await encrypt.apply(this, args);
      await tv.remove("tv1");
      return sealed;
    });
    expect(await tv.write("tv1", "ortak", 0, "{}")).toEqual({ error: "tanimsiz" });
    spy.mockRestore();
  });
  expect(await rows("part")).toEqual([]);
});

test("on birinci TV gelince en uzun süredir görünmeyen düşer", async () => {
  for (let i = 1; i <= 10; i++) {
    await linked(`tv${i}`);
    await advance(1000);
  }
  await stub.read("tv1", "ortak");
  await advance(1000);
  // Yeniden bağlanan TV yer açtırmaz
  await linked("tv10");
  expect((await stub.overview()).tvler).toHaveLength(10);
  await advance(1000);
  await linked("tv11");
  expect((await stub.overview()).tvler.map(({ id }) => id)).toEqual(["tv11", "tv10", "tv1", "tv9", "tv8", "tv7", "tv6", "tv5", "tv4", "tv3"]);
});

test("yirmi birinci parça geri çevrilir", async () => {
  await linked("tv1");
  let last = 0;
  for (let i = 0; i < 20; i++) last = await written("tv1", `profil-${i}`, 0, "1");
  expect(await stub.write("tv1", "ortak", 0, "1")).toEqual({ error: "cok_parca" });
  expect(await stub.write("tv1", "ortak", 0, null)).toEqual({ surum: 0 });
  expect(await stub.write("tv1", "profil-19", last, "2")).toEqual({ surum: last + 1 });
});

test("özet: ad, son yedek, bekleyen", async () => {
  expect(await stub.overview()).toEqual({ tvler: [], bekleyen: [], verilen: [] });
  await linked("tv1", "QE55");
  await advance(1000);
  await linked("tv2", "QE65");
  await advance(1000);
  await written("tv1", "ortak", 0, "{}");
  await code("tv3");
  await stub.send(await code("tv4"), account);
  const [first, second] = (await rows("device")).map(({ joined }) => Number(joined)) as [number, number];
  const at = first + 2000;
  // Bağlama anı gerçek saatle ilerler; yalnızca sıra ve ilişki denetlenir
  const { tvler, bekleyen, yedek } = await stub.overview();
  expect(tvler).toEqual([
    { id: "tv1", ad: "QE55", baglandi: first, gorulme: yedek, yedek },
    { id: "tv2", ad: "QE65", baglandi: second, gorulme: second },
  ]);
  expect(yedek).toBeGreaterThanOrEqual(at);
  expect(bekleyen).toEqual(["tv4"]);
  await stub.eraseBackup();
  const after = await stub.overview();
  expect([after.yedek, after.tvler.map((tv) => tv.yedek)]).toEqual([undefined, [undefined, undefined]]);
});

test("yedek açık yazılmaz", async () => {
  await linked("tv1");
  await written("tv1", "ortak", 0, '{"favori":"Favori Kanal"}');
  const [{ data }] = (await rows("part")) as [{ data: ArrayBuffer }];
  expect(new TextDecoder().decode(data)).not.toContain("Favori Kanal");
});
