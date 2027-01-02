import { afterEach, beforeEach, expect, test, vi } from "vitest";
import type { Fetch } from "../../src/core/types.ts";
import { Backup, type BackupState } from "../src/backup.ts";
import { Profiles } from "../src/profiles.ts";
import type { Mark, ViewerData } from "../src/types.ts";

const KEY = "k".repeat(43);

/** `src/worker/tv.ts`'deki kuralların küçük bir eşi. */
let parts: Map<string, { version: number; text: string | null; at: number }>;
let version: number;
let log: string[];
let bodies: string[];
let down: (method: string, part: string) => number | undefined; // 0: ağ yok
let before: (method: string, part: string) => void;
let headers: Headers[];

const server: Fetch = async (url, init = {}) => {
  const part = new URL(url as string).pathname.replace("/tv/yedek/", "");
  const method = init.method ?? "GET";
  log.push(`${method} ${part}`);
  headers.push(new Headers(init.headers));
  const status = down(method, part);
  if (status === 0) throw new TypeError("ağ yok");
  if (status) return Response.json({ hata: status === 401 ? "tanimsiz" : status === 413 ? "cok_buyuk" : "bozuk" }, { status });
  before(method, part);
  const known = parts.get(part);
  if (method === "GET") return Response.json({ surum: known?.version ?? 0, veri: known?.text ? JSON.parse(known.text) : null, ...(known ? { zaman: known.at } : {}) });
  bodies.push(init.body as string);
  const { surum, veri } = JSON.parse(init.body as string);
  if (surum !== (known?.version ?? 0)) return Response.json({ hata: "eski", surum: known?.version ?? 0 }, { status: 409 });
  if (veri === null) {
    parts.delete(part);
    return Response.json({ surum: 0 });
  }
  parts.set(part, { version: ++version, text: JSON.stringify(veri), at: Date.now() });
  return Response.json({ surum: version });
};

interface Tv {
  backup: Backup;
  profiles: Profiles;
  states: BackupState[];
}
let tvs: Tv[];
/** Bir şey oynarken bekletir. */
let idle: () => Promise<void>;
let ids: number;
function tv(saved: ConstructorParameters<typeof Profiles>[0] = {}): Tv {
  const states: BackupState[] = [];
  const profiles = new Profiles(saved, { now: Date.now, newId: () => `p${++ids}`, save: () => {}, onChange: () => backup.changed() });
  const backup: Backup = new Backup({
    server: "https://sunucu.example",
    deviceKey: KEY,
    fetch: server,
    now: Date.now,
    local: () => profiles.parts,
    idle: () => idle(),
    onRemote: (shared, more) => profiles.absorb(shared, more),
    onState: (state) => states.push(state),
  });
  const one = { backup, profiles, states };
  tvs.push(one);
  return one;
}

beforeEach(() => {
  vi.useFakeTimers({ now: 1_800_000_000_000 });
  [parts, version, log, bodies, headers, tvs, ids] = [new Map(), 0, [], [], [], [], 0];
  down = () => undefined;
  before = () => {};
  idle = async () => {};
});
afterEach(() => {
  for (const { backup } of tvs) backup.stop();
  vi.useRealTimers();
});

const sleep = (ms: number) => vi.advanceTimersByTimeAsync(ms);
const mark = (id: string): Mark => ({ account: "h", id, name: id, category: "k", at: Date.now() });
const data = (...favorites: string[]): ViewerData => ({ favorites: favorites.map(mark), recent: [], progress: [], watched: [] });
const favorites = ({ profiles }: Tv) => profiles.part.favorites.map(({ id }) => id).sort();
const puts = () => log.filter((line) => line.startsWith("PUT"));
const stored = (part: string) => JSON.parse(parts.get(part)!.text!);
const last = ({ states }: Tv) => states.at(-1);
/** Dolu yedeği olan bir sunucu. */
async function filled(...list: string[]): Promise<Tv> {
  const first = tv();
  first.profiles.keep(data(...list));
  await first.backup.start();
  first.backup.stop();
  [log, bodies] = [[], []];
  await sleep(1_000);
  return first;
}

test("yeni kurulan TV'ye yedek geri gelir; hiçbir şey yazılmaz", async () => {
  await filled("x1", "f2");
  const second = tv();
  await second.backup.start();
  expect([favorites(second), second.profiles.active.id, puts(), last(second)]).toEqual([["f2", "x1"], "p1", [], { kind: "ok", at: 1_800_000_000_000 }]);
});

test("okunamadan hiçbir parça yazılmaz; okununca ikisi birleşir", async () => {
  await filled("x1");
  const second = tv();
  down = () => 0;
  await second.backup.start();
  second.profiles.keep(data("x2"));
  second.backup.changed();
  await second.backup.flush();
  await sleep(40_000);
  expect([puts(), last(second)]).toEqual([[], { kind: "waiting" }]);
  down = () => undefined;
  await sleep(15 * 60_000);
  expect([favorites(second), stored("profil-p1").favorites.map(({ id }: Mark) => id).sort(), puts()]).toEqual([["x1", "x2"], ["x1", "x2"], ["PUT profil-p1"]]);
});

test("profilin parçası okunamazsa ortak parça da uygulanmaz", async () => {
  await filled("x1");
  const second = tv();
  down = (_, part) => (part === "profil-p1" ? 500 : undefined);
  await second.backup.start();
  expect([second.profiles.active.id, puts(), last(second)]).toEqual(["p2", [], { kind: "refused", code: "bozuk" }]);
  down = () => undefined;
  await sleep(60_000);
  expect(favorites(second)).toEqual(["x1"]);
});

test("değişiklikler 30 saniyede bir, tek istekte ve yalnızca değişen parçayla gider", async () => {
  const one = tv();
  await one.backup.start();
  log = [];
  one.profiles.keep(data("x1"));
  one.backup.changed();
  await sleep(20_000);
  one.profiles.keep(data("x1", "x2"));
  one.backup.changed();
  await sleep(9_999);
  expect(log).toEqual([]);
  await sleep(1);
  expect([log, stored("profil-p1").favorites.length]).toEqual([["PUT profil-p1"], 2]);
  one.backup.changed();
  await sleep(60_000);
  expect(log).toHaveLength(1);
});

test("yalnızca kalınan yer 5 dakikada bir gider; başka değişiklik onu da öne alır", async () => {
  const one = tv();
  await one.backup.start();
  log = [];
  const place = (ms: number) => one.profiles.keep({ ...data(), progress: [{ ...mark("f1"), ms, total: 100 }] });
  place(1);
  one.backup.changed(true);
  await sleep(299_999);
  expect(log).toEqual([]);
  await sleep(1);
  expect(log).toHaveLength(1);
  place(2);
  one.backup.changed(true);
  await sleep(1_000);
  one.backup.changed();
  one.backup.changed(true);
  await sleep(30_000);
  expect(log).toHaveLength(2);
});

test("flush beklemez; bekleyen değişiklik yoksa istek atmaz", async () => {
  const one = tv();
  await one.backup.start();
  log = [];
  await one.backup.flush();
  one.profiles.keep(data("x1"));
  one.backup.changed(true);
  await one.backup.flush();
  expect(log).toEqual(["PUT profil-p1"]);
  await sleep(600_000);
  expect(log).toHaveLength(1);
});

test("yazarken gelen değişiklik kaybolmaz", async () => {
  const one = tv();
  await one.backup.start();
  one.profiles.keep(data("x1"));
  one.backup.changed();
  before = (method) => {
    if (method !== "PUT") return;
    before = () => {};
    one.profiles.keep(data("x1", "x2"));
    one.backup.changed();
  };
  await one.backup.flush();
  await sleep(30_000);
  expect(stored("profil-p1").favorites).toHaveLength(2);
});

test("iki TV aynı anda yazar: çakışan okuyup birleştirir", async () => {
  const [one] = [await filled("x1")];
  const second = tv();
  await Promise.all([one.backup.start(), second.backup.start()]);
  one.profiles.keep({ ...one.profiles.part, favorites: [...one.profiles.part.favorites, mark("x2")] });
  one.backup.changed();
  await one.backup.flush();
  second.profiles.keep({ ...second.profiles.part, favorites: [...second.profiles.part.favorites, mark("x3")] });
  second.backup.changed();
  await second.backup.flush();
  expect([stored("profil-p1").favorites.map(({ id }: Mark) => id).sort(), favorites(second)]).toEqual([["x1", "x2", "x3"], ["x1", "x2", "x3"]]);
});

test("art arda üç çakışmadan sonra bir dakika beklenir", async () => {
  const one = tv();
  one.profiles.keep(data("x0"));
  await one.backup.start();
  log = [];
  one.profiles.keep(data("x1"));
  before = (method, part) => {
    const known = parts.get(part);
    if (method === "PUT" && known) parts.set(part, { ...known, version: ++version });
  };
  one.backup.changed();
  await one.backup.flush();
  expect(puts()).toHaveLength(3);
  before = () => {};
  await sleep(59_000);
  expect(puts()).toHaveLength(3);
  await sleep(1_000);
  expect([puts().length, stored("profil-p1").favorites.length, last(one)!.kind]).toEqual([4, 2, "ok"]);
});

test("ulaşılamayınca aralar açılır: 1, 2, 5, sonra 15 dakika", async () => {
  const one = tv();
  down = () => 0;
  await one.backup.start();
  const at: number[] = [];
  const begun = Date.now();
  down = () => (at.push((Date.now() - begun) / 60_000), 0);
  await sleep(40 * 60_000);
  expect(at).toEqual([1, 3, 8, 23, 38]);
});

test("kaldırılan TV durur, yeniden bağlanınca sürer", async () => {
  const one = tv();
  await one.backup.start();
  down = () => 401;
  one.profiles.keep(data("x1"));
  one.backup.changed();
  await sleep(30_000);
  expect(last(one)).toEqual({ kind: "removed" });
  const { length } = log;
  one.backup.changed();
  await one.backup.flush();
  await sleep(3_600_000);
  expect(log).toHaveLength(length);
  down = () => undefined;
  await one.backup.start();
  expect([last(one)!.kind, stored("profil-p1").favorites.length]).toEqual(["ok", 1]);
});

test("çok büyük parça küçültülüp bir kez daha denenir; sığmazsa nedeni kalır", async () => {
  const one = tv();
  one.profiles.keep({ ...data("x1"), watched: Array.from({ length: 3_000 }, (_, i) => ({ ...mark(`d7-${i}`), name: "Ş".repeat(200) })) });
  let size = 0;
  down = (method, part) => (method === "PUT" && part !== "ortak" && ++size === 1 ? 413 : undefined);
  await one.backup.start();
  expect([last(one)!.kind, stored("profil-p1").favorites.length, parts.get("profil-p1")!.text!.length < 600_000]).toEqual(["ok", 1, true]);
  down = (method) => (method === "PUT" ? 413 : undefined);
  one.profiles.keep(data("x1", "x2"));
  one.backup.changed();
  await one.backup.flush();
  expect(last(one)).toEqual({ kind: "refused", code: "cok_buyuk" });
});

test("okunamaz olmuş yedeğin üstüne yerel kopya yazılır", async () => {
  const one = await filled("x1");
  parts.set("profil-p1", { ...parts.get("profil-p1")!, text: null });
  parts.set("ortak", { ...parts.get("ortak")!, text: '{"v":1,"profiles":"bozuk"}' });
  await one.backup.start();
  expect([favorites(one), stored("profil-p1").favorites.length, stored("ortak").profiles.length]).toEqual([["x1"], 1, 1]);
});

test("silinen profilin parçası sunucudan da silinir", async () => {
  const one = tv();
  const second = one.profiles.add("Ali", "red")!;
  one.profiles.open(second.id);
  one.profiles.keep(data("x1"));
  await one.backup.start();
  expect([...parts.keys()].sort()).toEqual(["ortak", "profil-p1", "profil-p2"].filter((part) => parts.has(part)));
  expect(parts.has("profil-p2")).toBe(true);
  one.profiles.remove(second.id);
  one.backup.changed();
  await one.backup.flush();
  expect([parts.has("profil-p2"), stored("ortak").profiles.length]).toEqual([false, 2]);
});

test("başlangıçta en çok verilen süre beklenir; geç gelen yedek yine uygulanır", async () => {
  await filled("x1");
  const second = tv();
  let open = () => {};
  const gate = new Promise<void>((resolve) => (open = resolve));
  const slow: Fetch = async (url, init) => gate.then(() => server(url, init));
  const backup = new Backup({ server: "https://sunucu.example", deviceKey: KEY, fetch: slow, now: Date.now, local: () => second.profiles.parts, idle: async () => {}, onRemote: (shared, more) => second.profiles.absorb(shared, more), onState: () => {} });
  let done = false;
  void backup.start(8_000).then(() => (done = true));
  await sleep(7_999);
  expect(done).toBe(false);
  await sleep(1);
  expect(done).toBe(true);
  open();
  await sleep(0);
  expect(favorites(second)).toEqual(["x1"]);
  backup.stop();
});

test("durdurulunca geç gelen yanıt uygulanmaz", async () => {
  await filled("x1");
  const second = tv();
  before = () => second.backup.stop();
  await second.backup.start();
  await sleep(3_600_000);
  expect([favorites(second), puts(), last(second)]).toEqual([[], [], { kind: "off" }]);
});

test("gövdede anahtar yoktur, anahtar yalnızca başlıktadır", async () => {
  const one = tv();
  one.profiles.keep(data("x1"));
  await one.backup.start();
  expect(bodies.length).toBeGreaterThan(0);
  expect(bodies.join()).not.toContain(KEY);
  expect(headers.every((one) => one.get("authorization") === `Bearer ${KEY}`)).toBe(true);
});

test("yedekten gelen kayıtlar değişiklik sayılmaz; sonraki kalınan yer 5 dakikayı bekler", async () => {
  await filled("x1");
  const second = tv();
  await second.backup.start();
  log = [];
  expect(favorites(second)).toEqual(["x1"]);
  second.profiles.keep({ ...second.profiles.part, progress: [{ ...mark("f1"), ms: 1, total: 100 }] });
  second.backup.changed(true);
  await sleep(60_000);
  expect(log).toEqual([]);
  await sleep(240_000);
  expect(log).toEqual(["PUT profil-p1"]);
});

test("yeniden başlatılınca bekleyen değişiklik de gider", async () => {
  const one = tv();
  await one.backup.start();
  one.profiles.keep(data("x1"));
  one.backup.changed();
  await one.backup.start();
  expect([stored("profil-p1").favorites.length, one.states.slice(-2).map(({ kind }) => kind)]).toEqual([1, ["reading", "ok"]]);
});

/** İki TV aynı iki profille; ilki "p2"yi sunucu yokken siler, sonra ikincisi yeniden adlandırır. */
async function revived(): Promise<{ one: Tv; second: Tv }> {
  const one = tv();
  const extra = one.profiles.add("Ayşe", "red")!;
  one.profiles.open(extra.id);
  one.profiles.keep(data("x1", "x2", "x3"));
  await one.backup.start();
  const second = tv();
  await second.backup.start();
  one.backup.stop();
  one.profiles.remove(extra.id);
  await sleep(1_000);
  second.profiles.edit(extra.id, "Ayşe Anne", "pink");
  return { one, second };
}

test("eskiden silinen ama sonra başka TV'de düzenlenen profil kayıtlarıyla geri gelir", async () => {
  const { one, second } = await revived();
  await second.backup.start();
  await one.backup.start();
  expect([one.profiles.list.length, stored("profil-p2").favorites.length, one.profiles.parts.profiles.p2!.favorites.length]).toEqual([2, 3, 3]);
});

test("ortak parça çakışırsa profil parçaları eski listeye göre silinmez", async () => {
  const { one, second } = await revived();
  await one.backup.start(); // silme gider
  one.backup.stop();
  second.backup.changed();
  await second.backup.flush();
  expect([second.profiles.list.some(({ id }) => id === "p2"), stored("profil-p2").favorites.length]).toEqual([true, 3]);
  // Silen TV yazarken ötekinin yeni adı gelir
  const third = tv();
  await third.backup.start();
  third.profiles.remove("p2");
  before = (method, part) => {
    if (method !== "PUT" || part !== "ortak") return;
    before = () => {};
    const shared = stored("ortak");
    shared.profiles.find(({ id }: { id: string }) => id === "p2").at = Date.now() + 5_000;
    parts.set("ortak", { version: ++version, text: JSON.stringify(shared), at: Date.now() });
  };
  await third.backup.flush();
  expect([third.profiles.list.some(({ id }) => id === "p2"), stored("profil-p2").favorites.length]).toEqual([true, 3]);
});

test("birleştirirken beklenmeyen hata yedeği kilitlemez; birleşmeyen parça yazılmaz", async () => {
  await filled("x1");
  const second = tv();
  const { profiles } = second;
  const absorb = profiles.absorb.bind(profiles);
  let broken = true;
  profiles.absorb = (...given) => {
    if (broken) throw new TypeError("bozuk");
    absorb(...given);
  };
  await second.backup.start();
  second.profiles.keep(data("x2"));
  second.backup.changed();
  await second.backup.flush();
  expect([last(second), puts()]).toEqual([{ kind: "refused", code: "beklenmeyen" }, []]);
  broken = false;
  await sleep(15 * 60_000);
  expect([last(second)!.kind, favorites(second)]).toEqual(["ok", ["x1", "x2"]]);
});

test("elle yazılmış 'constructor' kimliği uygulamayı ve yedeği bozmaz", async () => {
  await filled("x1");
  const shared = stored("ortak");
  shared.profiles.push({ ...shared.profiles[0], id: "constructor", name: "Tuhaf" });
  parts.set("ortak", { version: ++version, text: JSON.stringify(shared), at: 1 });
  const second = tv();
  await second.backup.start();
  second.profiles.open("constructor");
  second.profiles.keep(data("x5"));
  second.backup.changed();
  await second.backup.flush();
  expect([last(second)!.kind, stored("profil-constructor").favorites.length, stored("profil-p1").favorites.length]).toEqual(["ok", 1, 1]);
});

test("daha yeni sürümün yazdığı parça okunur ama üstüne yazılmaz", async () => {
  await filled("x1");
  parts.set("profil-p1", { version: ++version, text: JSON.stringify({ ...stored("profil-p1"), v: 2, favorites: [{ yeni: "biçim" }] }), at: 1 });
  const second = tv();
  await second.backup.start();
  second.profiles.keep(data("x2"));
  second.backup.changed();
  await second.backup.flush();
  expect([puts(), last(second)]).toEqual([[], { kind: "refused", code: "yeni_surum" }]);
});

test("okunamayan ortak parçanın üstüne boş TV yazmaz, kullanılan TV yazar", async () => {
  await filled("x1");
  parts.set("ortak", { ...parts.get("ortak")!, text: null });
  const second = tv();
  await second.backup.start();
  expect([puts(), last(second)!.kind]).toEqual([[], "ok"]);
  second.profiles.keep(data("x2"));
  second.backup.changed();
  await second.backup.flush();
  expect(puts()).toEqual(["PUT ortak", "PUT profil-p2"]);
});

test("film oynarken gelen yedek bitince uygulanır", async () => {
  await filled("x1");
  const second = tv();
  let end = () => {};
  const film = new Promise<void>((resolve) => (end = resolve));
  idle = () => film;
  void second.backup.start();
  await sleep(60_000);
  expect([second.profiles.active.id, favorites(second)]).toEqual(["p2", []]);
  second.profiles.keep(data("x2"));
  end();
  await sleep(0);
  expect([second.profiles.active.id, favorites(second), stored("profil-p1").favorites.length]).toEqual(["p1", ["x1", "x2"], 2]);
});

test("profil parçası çakışınca profil listesi de yeniden okunur", async () => {
  const one = await filled("x1");
  await one.backup.start();
  parts.set("profil-p1", { ...parts.get("profil-p1")!, version: ++version });
  one.profiles.keep(data("x1", "x2"));
  one.backup.changed();
  log = [];
  await one.backup.flush();
  expect(log).toEqual(["PUT profil-p1", "GET ortak", "GET profil-p1", "PUT profil-p1"]);
});
