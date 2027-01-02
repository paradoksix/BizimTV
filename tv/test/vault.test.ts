import { expect, test } from "vitest";
import type { LiveList, SavedAccount } from "../src/types.ts";
import { type Store, Vault } from "../src/vault.ts";

const account: SavedAccount = { source: { kind: "xtream", base: "http://panel.example:8080", username: "kullanici", password: "parola" }, linked: true };
const list: LiveList = { at: 1, account: { status: "active", formats: ["ts"] }, categories: [{ id: "c1", name: "Ulusal ğüşıöç", adult: false, channels: [{ id: "x1", name: "TRT 1", no: 1 }] }] };

/** IndexedDB gibi değerin kopyasını saklar. */
function memory(): Store & { all: Map<string, any> } {
  const all = new Map<string, any>();
  return {
    all,
    get: async (key) => structuredClone(all.get(key)),
    put: async (key, value) => void all.set(key, structuredClone(value)),
    delete: async (key) => void all.delete(key),
    clear: async () => void all.clear(),
  };
}

test("yazılan okunur, yeniden açılınca da durur", async () => {
  const store = memory();
  const vault = await Vault.open(store);
  await vault.write("hesap", account);
  await vault.write("liste", list);
  expect(await vault.read("hesap")).toEqual(account);
  const again = await Vault.open(store);
  expect([await again.read("hesap"), await again.read("liste"), again.lost]).toEqual([account, list, false]);
  await again.remove("hesap");
  expect(await (await Vault.open(store)).read("hesap")).toBeUndefined();
});

test("boş kasa kayıp sayılmaz", async () => {
  const vault = await Vault.open(memory());
  expect([await vault.read("hesap"), vault.lost]).toEqual([undefined, false]);
});

test("depoda düz metin durmaz, anahtar dışarı verilemez", async () => {
  const store = memory();
  await (await Vault.open(store)).write("hesap", account);
  const { data, iv } = store.all.get("hesap");
  const raw = Buffer.from(data).toString("latin1") + Buffer.from(iv).toString("latin1");
  for (const secret of ["parola", "kullanici", "panel.example"]) expect(raw).not.toContain(secret);
  expect(Object.keys(store.all.get("hesap")).sort()).toEqual(["data", "iv"]);
  const keys = [...store.all.values()].filter((value) => value instanceof CryptoKey);
  expect(keys).toHaveLength(1);
  expect(keys[0]!.extractable).toBe(false);
});

test("her yazışta yeni iv", async () => {
  const store = memory();
  const vault = await Vault.open(store);
  await vault.write("cihaz", "a");
  const first = Buffer.from(store.all.get("cihaz").iv).toString("hex");
  await vault.write("cihaz", "a");
  expect(Buffer.from(store.all.get("cihaz").iv).toString("hex")).not.toBe(first);
  expect(first).toHaveLength(24);
});

const broken: [string, (all: Map<string, any>) => void][] = [
  ["anahtar silinmiş", (all) => { for (const [key, value] of all) if (value instanceof CryptoKey) all.delete(key); }],
  ["bayt bozulmuş", (all) => { const bytes = new Uint8Array(all.get("hesap").data); bytes.set([bytes[0]! ^ 1]); }],
  ["başka kaydın yerine konmuş", (all) => void all.set("hesap", all.get("liste"))],
  ["biçimi tanınmıyor", (all) => void all.set("hesap", "düz metin")],
];
test.each(broken)("açılamayan kayıt silinir ve bildirilir: %s", async (_, harm) => {
  const store = memory();
  const vault = await Vault.open(store);
  await vault.write("hesap", account);
  await vault.write("liste", list);
  harm(store.all);
  const again = await Vault.open(store);
  expect([await again.read("hesap"), again.lost, store.all.has("hesap")]).toEqual([undefined, true, false]);
  await again.write("hesap", account);
  expect(await again.read("hesap")).toEqual(account);
});

test("art arda yazışta sonuncusu kalır", async () => {
  const store = memory();
  const slow: Store = { ...store, put: async (key, value) => {
    // İlk yazış geç biter.
    if (key === "cihaz" && !store.all.has("cihaz")) await new Promise((resolve) => setTimeout(resolve, 20));
    return store.put(key, value);
  } };
  const vault = await Vault.open(slow);
  await Promise.all([vault.write("cihaz", "bir"), vault.write("cihaz", "iki")]);
  expect(await vault.read("cihaz")).toBe("iki");
});

test("çıkmadan önce süren yazışların bitmesi beklenebilir", async () => {
  const store = memory();
  const slow: Store = { ...store, put: async (key, value) => {
    await new Promise((resolve) => setTimeout(resolve, 10));
    return store.put(key, value);
  } };
  const vault = await Vault.open(slow);
  void vault.write("cihaz", "bir");
  void vault.write("hesap", account);
  await vault.settled;
  expect([...store.all.keys()].sort()).toEqual(["anahtar", "cihaz", "hesap"]);
  // Başarısız yazış beklemeyi bozmaz
  const failing = await Vault.open({ ...store, put: async () => { throw new Error("dolu"); } });
  void failing.write("cihaz", "iki").catch(() => {});
  await failing.settled;
});

test("boşaltılan kasaya süren işler yazamaz", async () => {
  const store = memory();
  const vault = await Vault.open(store);
  await vault.write("hesap", account);
  const writing = vault.write("liste", list);
  const clearing = vault.clear();
  await Promise.all([writing, clearing, vault.write("cihaz", "x"), vault.remove("hesap")]);
  await vault.write("hesap", account);
  expect([...store.all.keys()]).toEqual([]);
});
