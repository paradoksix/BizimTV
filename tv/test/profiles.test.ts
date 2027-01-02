import { beforeEach, expect, test } from "vitest";
import { emptyProfile } from "../src/merge.ts";
import { Profiles } from "../src/profiles.ts";
import type { Mark, ProfileMark, ProfilePart, SharedPart, ViewerData } from "../src/types.ts";

type Saved = ConstructorParameters<typeof Profiles>[0];

let now: number;
let kept: Saved;
let changes: number;
let ids: number;
let one: Profiles;
function start(saved: Saved = {}): Profiles {
  kept = structuredClone(saved);
  return (one = new Profiles(saved, {
    now: () => now,
    newId: () => `p${++ids}`,
    save: (change) => void Object.assign(kept, structuredClone(change)),
    onChange: () => changes++,
  }));
}
beforeEach(() => {
  [now, changes, ids] = [1_000, 0, 0];
  start();
});
const mark = (id: string): Mark => ({ account: "h", id, name: id, category: "k", at: now });
const data = (...favorites: string[]): ViewerData => ({ favorites: favorites.map(mark), recent: [], progress: [], watched: [] });
const names = () => one.list.map(({ name }) => name);
const favorites = () => one.part.favorites.map(({ id }) => id);
const remote = (...profiles: [string, string][]): SharedPart => ({ v: 1, profiles: profiles.map(([id, name], i) => ({ id, name, color: "red", made: i, at: 500 })), settings: {} });
const withMarks = (...list: string[]): ProfilePart => ({ ...emptyProfile(), ...data(...list) } as ProfilePart);

test("ilk açılışta tek profil kendiliğinden oluşur ve kasaya yazılır", () => {
  expect([names(), one.active.name, one.settings, one.needsChoice]).toEqual([["Profil 1"], "Profil 1", {}, false]);
  expect(kept.active).toBe(one.active.id);
  start(kept);
  expect([names(), ids]).toEqual([["Profil 1"], 1]);
});

test("profilsiz eski kayıt ilk profile geçer", () => {
  start({ viewer: data("x1", "f2"), settings: { audio: "tr", lead: 30, look: { size: 130 }, shape: "fit" } });
  expect([favorites(), one.settings]).toEqual([["x1", "f2"], { audio: "tr", lead: 30, look: { size: 130 }, shape: "fit" }]);
  start(kept);
  expect([names(), favorites()]).toEqual([["Profil 1"], ["x1", "f2"]]);
});

test("her profilin kaydı ve dili ayrıdır, ortak ayar hepsinde değişir", () => {
  one.keep(data("x1"));
  one.setting({ audio: "tr", lead: 30 });
  const first = one.active.id;
  const second = one.add("  Ayşe  ", "pink")!;
  one.open(second.id);
  expect([one.active.name, favorites(), one.settings]).toEqual(["Ayşe", [], { lead: 30 }]);
  one.keep(data("x2"));
  one.setting({ audio: "en" });
  one.open(first);
  expect([favorites(), one.settings]).toEqual([["x1"], { audio: "tr", lead: 30 }]);
  start(kept);
  expect([one.active.id, favorites()]).toEqual([first, ["x1"]]);
  one.setting({ audio: undefined });
  expect(one.settings).toEqual({ lead: 30 });
});

test("ad: boşsa numara, uzunsa kesilir; en çok 5 profil", () => {
  expect(one.add("", "red")!.name).toBe("Profil 2");
  expect(one.add("A".repeat(50), "red")!.name).toBe("A".repeat(20));
  one.add("x", "red");
  one.add("y", "red");
  expect([one.add("z", "red"), one.list.length, one.full]).toEqual([undefined, 5, true]);
  now += 1;
  one.edit(one.list[1]!.id, "Ali", "green");
  expect(one.list[1]).toMatchObject({ name: "Ali", color: "green", at: now });
});

test("silinen profilin verisi kalkar, izi kalır; açık profil silinince ilkine geçilir; sonuncusu silinemez", () => {
  const first = one.active.id;
  const second = one.add("Ali", "red")!;
  one.open(second.id);
  one.keep(data("x2"));
  expect(one.remove(second.id)).toBe(true);
  expect([one.active.id, favorites(), Object.keys(kept.parts!), kept.shared!.profiles.find(({ id }) => id === second.id)!.gone]).toEqual([first, [], [first], true]);
  expect([one.remove(first), names()]).toEqual([false, ["Profil 1"]]);
});

test("yedek gelince boş ve kendiliğinden oluşan profil atılır, tek profil açılır", () => {
  one.absorb(remote(["a1", "Ufuk"]), { a1: withMarks("f9") });
  expect([names(), one.active.id, favorites(), one.needsChoice]).toEqual([["Ufuk"], "a1", ["f9"], false]);
  expect(Object.keys(kept.parts!)).toEqual(["a1"]);
});

test("yedekte birden çok profil varsa hangisi olduğu sorulur", () => {
  one.absorb(remote(["a1", "Ufuk"], ["a2", "Ayşe"]), { a1: withMarks("f9"), a2: withMarks("f8") });
  expect([names(), one.needsChoice]).toEqual([["Ufuk", "Ayşe"], true]);
  one.open("a2");
  expect([favorites(), one.needsChoice]).toEqual([["f8"], false]);
});

test("yedekten önce yapılanlar yedekteki tek profile katılır", () => {
  one.keep(data("x1"));
  one.setting({ audio: "tr" });
  one.absorb(remote(["a1", "Ufuk"]), { a1: withMarks("f9") });
  expect([names(), favorites().sort(), one.settings.audio, one.needsChoice]).toEqual([["Ufuk"], ["f9", "x1"], "tr", false]);
});

test("yedekte birden çok profil varsa dolu profil ayrı kalır ve açık kalır", () => {
  one.keep(data("x1"));
  one.absorb(remote(["a1", "Ufuk"], ["a2", "Ayşe"]), { a1: withMarks("f9") });
  expect([names().sort(), favorites(), one.needsChoice]).toEqual([["Ayşe", "Profil 1", "Ufuk"], ["x1"], false]);
});

test("düzenlenen profil boş da olsa atılmaz", () => {
  one.edit(one.active.id, "Ev", "green");
  one.absorb(remote(["a1", "Ufuk"]), {});
  expect(names().sort()).toEqual(["Ev", "Ufuk"]);
});

test("aynı profilin iki kopyası birleşir; burada silinen geri gelmez, orada silinen kalkar", () => {
  const first = one.active.id;
  one.keep(data("x1"));
  const second = one.add("Ali", "red")!;
  const before = structuredClone(one.parts.shared);
  one.remove(second.id);
  const gone: ProfileMark = { ...before.profiles[0]!, at: now + 5, gone: true };
  one.absorb(before, { [first]: withMarks("x2"), [second.id]: withMarks("x3") });
  expect([names(), favorites().sort(), Object.keys(one.parts.profiles)]).toEqual([["Profil 1"], ["x1", "x2"], [first]]);
  // Öteki TV'de son profil de silinmişse yenisi oluşur; uygulama profilsiz kalmaz
  now += 10;
  one.absorb({ ...before, profiles: [gone] }, {});
  expect([one.list.length, one.active.id === first]).toEqual([1, false]);
});

test("yalnızca profilin parçası gelirse o birleşir, tanınmayan parça alınmaz", () => {
  const first = one.active.id;
  one.absorb(undefined, { [first]: withMarks("x7"), zzz: withMarks("x8") });
  expect([favorites(), Object.keys(one.parts.profiles)]).toEqual([["x7"], [first]]);
  expect(changes).toBeGreaterThan(0);
});
