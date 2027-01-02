import { expect, test } from "vitest";
import { arrange, type Layout, placed, withAbsent } from "../src/layout.ts";

const group = (id: string, name = id, adult = false) => ({ id, name, adult });
const layout = (part: { adult?: boolean; hidden?: string[]; sort?: Layout["sort"]["live"]; manual?: string[] } = {}): Layout => ({
  adult: part.adult ?? false,
  hidden: new Set(part.hidden),
  sort: { live: part.sort ?? "provider", movie: "provider", series: "provider" },
  manual: { live: part.manual ?? [], movie: [], series: [] },
});
const ids = (groups: { id: string }[]) => groups.map(({ id }) => id).join(" ");
const names = (groups: { name: string }[]) => groups.map(({ name }) => name);
const three = (groups: ReturnType<typeof group>[], one: Layout) => {
  const { shown, hidden, adult } = arrange(groups, "live", one);
  return [ids(shown), ids(hidden), ids(adult)];
};

test("seçim yapılmamışken sağlayıcının sırası, yetişkinler ayrı", () => {
  expect(three([group("b"), group("y", "Gece", true), group("a")], layout())).toEqual(["b a", "", "y"]);
});

test("gizlenen ayrılır, sırası bozulmaz; kapalı yetişkin kategorisi gizlenmiş de olsa gizlilerde çıkmaz", () => {
  const groups = [group("a"), group("b"), group("y", "Gece", true), group("c"), group("d")];
  expect(three(groups, layout({ hidden: ["d", "b", "y"] }))).toEqual(["a c", "b d", "y"]);
});

test("yetişkinler açıkken sıradaki yerindedir ve tek tek gizlenir", () => {
  const groups = [group("a"), group("y", "Gece", true), group("c"), group("z", "Gece 2", true)];
  expect(three(groups, layout({ adult: true, hidden: ["z"] }))).toEqual(["a y c", "z", ""]);
});

test("ada göre: Türkçe sıra, rakamlar sayı sayılır", () => {
  const groups = ["Spor 10", "Çizgi", "Italya", "Spor 2", "Cuma", "İzmir", "Dizi", "Şarkı", "Ulusal"].map((name) => group(name, name));
  expect(names(arrange(groups, "live", layout({ sort: "name" })).shown)).toEqual(["Cuma", "Çizgi", "Dizi", "Italya", "İzmir", "Spor 2", "Spor 10", "Şarkı", "Ulusal"]);
});

test("bir bölümün sırası ötekini değiştirmez", () => {
  const groups = [group("b"), group("a")];
  expect(ids(arrange(groups, "movie", layout({ sort: "name" })).shown)).toBe("b a");
});

test("elle sıra: sağlayıcının eklediği ya da adını değiştirdiği kategori, önündeki tanıdık kategorinin ardına girer", () => {
  const manual = layout({ sort: "manual", manual: ["d", "b", "a", "c"] });
  expect(three(["a", "b", "c", "d"].map((id) => group(id)), manual)[0]).toBe("d b a c");
  expect(three(["yeni1", "a", "b", "yeni2", "yeni3", "c", "d"].map((id) => group(id)), manual)[0]).toBe("yeni1 d b yeni2 yeni3 a c");
});

test("elle sırada olup sağlayıcıda kalmayan ya da yinelenen kimlik yok sayılır", () => {
  expect(three([group("a"), group("b")], layout({ sort: "manual", manual: ["b", "eski", "b", "a"] }))[0]).toBe("b a");
});

test("taşınan, görünen komşusunun ötesine geçer", () => {
  const order = ["a", "g", "b", "c"];
  expect(placed(order, "c", -1, new Set())).toEqual(["a", "g", "c", "b"]);
  expect(placed(order, "a", 1, new Set())).toEqual(["g", "a", "b", "c"]);
  // Gizli komşu atlanır
  expect(placed(order, "a", 1, new Set(["g"]))).toEqual(["g", "b", "a", "c"]);
  expect(placed(order, "b", -1, new Set(["g"]))).toEqual(["b", "a", "g", "c"]);
  expect(order).toEqual(["a", "g", "b", "c"]);
});

test("birden çok adım taşınan, o kadar görünen komşunun ötesine geçer; yetmezse sonda kalır", () => {
  const order = ["a", "g", "b", "c", "d"];
  const hidden = new Set(["g"]);
  expect(placed(order, "a", 2, hidden)).toEqual(["g", "b", "c", "a", "d"]);
  expect(placed(order, "d", -3, hidden)).toEqual(["d", "a", "g", "b", "c"]);
  expect(placed(order, "b", 9, hidden)).toEqual(["a", "g", "c", "d", "b"]);
});

test("uçtaki kategori yerinde kalır; en başa ve en sona gidilebilir", () => {
  const order = ["g", "a", "b", "h"];
  const hidden = new Set(["g", "h"]);
  expect(placed(order, "a", -1, hidden)).toEqual(order);
  expect(placed(order, "b", 1, hidden)).toEqual(order);
  expect(placed(order, "a", Infinity, hidden)).toEqual(["g", "b", "h", "a"]);
  expect(placed(order, "b", -Infinity, hidden)).toEqual(["b", "g", "a", "h"]);
  expect(placed(order, "yok", 1, hidden)).toEqual(order);
});

test("geçici olarak listeden kalkan kategori, başkası taşınırken elle sıradaki yerini korur", () => {
  const manual = ["d", "c", "b", "a"];
  const now = ["c", "b", "a"]; // d bugün listede yok
  const next = withAbsent(placed(now, "a", -1, new Set()), manual, 100);
  expect(next).toEqual(["d", "c", "a", "b"]);
  const back = ["a", "b", "c", "d"].map((id) => group(id));
  expect(ids(arrange(back, "live", layout({ sort: "manual", manual: next })).shown)).toBe("d c a b");
});

test("listede olmayanlar önlerindeki tanıdık kategoriyle taşınır; yer kalmazsa düşer", () => {
  expect(withAbsent(["b", "a", "yeni"], ["a", "x", "y", "b", "z"], 100)).toEqual(["b", "z", "a", "x", "y", "yeni"]);
  expect(withAbsent(["b", "a"], ["a", "x", "y", "b", "z", "x"], 4)).toEqual(["b", "a", "x", "y"]);
  expect(withAbsent(["b", "a"], [], 100)).toEqual(["b", "a"]);
  expect(withAbsent(["b", "a"], ["x"], 1)).toEqual(["b", "a"]);
});
