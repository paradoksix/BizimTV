import { expect, test } from "vitest";
import { canon, fit, isEmpty, mergeProfile, mergeShared, readProfile, readShared } from "../src/merge.ts";
import type { Mark, ProfilePart, Progress, SharedPart } from "../src/types.ts";

const DAY = 86_400_000;
const NOW = 1_000 * DAY;
const mark = (id: string, at: number, extra: Partial<Mark> = {}): Mark => ({ account: "h1", id, name: `Ad ${id}`, category: "k", at, ...extra });
const place = (id: string, at: number, ms = 1): Progress => ({ ...mark(id, at), ms, total: 100 });
const profile = (part: Partial<ProfilePart> = {}): ProfilePart => ({ v: 1, favorites: [], recent: [], progress: [], watched: [], prefs: {}, ...part });
const shared = (part: Partial<SharedPart> = {}): SharedPart => ({ v: 1, profiles: [], settings: {}, ...part });
const ids = (marks: Mark[]) => marks.filter(({ gone }) => !gone).map(({ id }) => id);
/** İki yönde de aynı sonuç çıkmalıdır. */
function both(a: ProfilePart, b: ProfilePart): ProfilePart {
  const merged = mergeProfile(a, b, NOW);
  expect(mergeProfile(b, a, NOW)).toEqual(merged);
  expect(mergeProfile(merged, merged, NOW)).toEqual(merged);
  expect(mergeProfile(merged, a, NOW)).toEqual(merged);
  return merged;
}

test("yalnızca birinde olan kalır, ikisinde de olanın yenisi kalır", () => {
  const merged = both(
    profile({ favorites: [mark("x1", NOW - 5), mark("x2", NOW - 9)], progress: [place("f1", NOW - 5, 10)] }),
    profile({ favorites: [mark("x3", NOW - 7), mark("x2", NOW - 1)], progress: [place("f1", NOW - 2, 99)], watched: [mark("d7-1", NOW - 3)] }),
  );
  expect(ids(merged.favorites)).toEqual(["x3", "x1", "x2"]);
  expect([merged.progress[0]!.ms, ids(merged.watched)]).toEqual([99, ["d7-1"]]);
});

test("aynı numara başka hesapta ayrı kayıttır", () => {
  expect(both(profile({ favorites: [mark("x1", NOW - 1)] }), profile({ favorites: [mark("x1", NOW - 2, { account: "h2" })] })).favorites).toHaveLength(2);
});

test("çıkarılan geri gelmez, sonradan yeniden eklenen gelir; eski iz düşer", () => {
  const gone = (at: number) => profile({ favorites: [mark("x1", at, { gone: true })] });
  expect(ids(both(gone(NOW - 1), profile({ favorites: [mark("x1", NOW - 5)] })).favorites)).toEqual([]);
  expect(ids(both(gone(NOW - 5), profile({ favorites: [mark("x1", NOW - 1)] })).favorites)).toEqual(["x1"]);
  expect(both(gone(NOW - 91 * DAY), profile()).favorites).toEqual([]);
});

test("aynı anda değişen iki kopya iki yönde de aynı sonucu verir", () => {
  both(profile({ progress: [place("f1", NOW, 5)], favorites: [mark("x1", NOW)] }), profile({ progress: [place("f1", NOW, 9)], favorites: [mark("x1", NOW, { gone: true })] }));
});

test("sınırlar birleşmeden sonra da geçerlidir: en eskiler düşer", () => {
  const many = (from: number, count: number) => Array.from({ length: count }, (_, i) => mark(`x${from + i}`, NOW - 100_000 + from + i));
  const merged = both(profile({ recent: many(0, 50), favorites: many(0, 900) }), profile({ recent: many(50, 50), favorites: many(900, 900) }));
  expect([merged.recent.length, merged.recent[0]!.id, merged.favorites.length, merged.favorites[0]!.id]).toEqual([50, "x50", 1_000, "x800"]);
});

test("ayarda son değişen kazanır, kaldırılan geri gelmez", () => {
  const merged = both(profile({ prefs: { audio: { value: "tr", at: NOW - 5 }, subtitle: { value: null, at: NOW - 1 } } }), profile({ prefs: { audio: { value: "en", at: NOW - 2 }, subtitle: { value: "tr", at: NOW - 9 }, look: { value: { size: 130 }, at: 1 } } }));
  expect(merged.prefs).toEqual({ audio: { value: "en", at: NOW - 2 }, subtitle: { value: null, at: NOW - 1 }, look: { value: { size: 130 }, at: 1 } });
});

test("profiller: ad ve renkte son değişen, silinen geri gelmez, sıra değişmez", () => {
  const a = shared({ profiles: [{ id: "p1", name: "Ayşe", color: "red", made: 1, at: NOW - 9 }, { id: "p2", name: "Ali", color: "blue", made: 2, at: NOW - 8, gone: true }], settings: { lead: { value: 30, at: 2 } } });
  const b = shared({ profiles: [{ id: "p2", name: "Ali", color: "blue", made: 2, at: NOW - 20 }, { id: "p1", name: "Ayşe Anne", color: "pink", made: 1, at: NOW - 1 }] });
  const merged = mergeShared(a, b, NOW);
  expect(mergeShared(b, a, NOW)).toEqual(merged);
  expect(merged.profiles.map(({ id, name, gone }) => [id, name, gone])).toEqual([["p1", "Ayşe Anne", undefined], ["p2", "Ali", true]]);
  expect(merged.settings.lead!.value).toBe(30);
});

test.each([undefined, null, "x", 7, [], {}, { v: 2 }, { v: 1, favorites: "x", prefs: [] }, { favorites: [null, 3, {}, { id: 5 }] }])("bozuk parça boş okunur: %j", (raw) => {
  expect(isEmpty(readProfile(raw, NOW))).toBe(true);
  expect(readShared(raw, NOW).profiles).toEqual([]);
});

test("okurken bozuk kayıt atılır, sağlamı kalır; bir günden ilerideki an şimdiye çekilir, uzun ad kesilir", () => {
  const part = readProfile({
    v: 1,
    favorites: [mark("x0", NOW + DAY / 2), mark("x1", NOW + 2 * DAY, { name: "A".repeat(5_000) }), { id: "x2" }, { ...mark("x3", 5), at: "dün" }, { ...mark("x4", 5), id: "9".repeat(500) }],
    progress: [
      { ...place("d7", 5), episode: { id: "99", season: 1, episode: 2, ext: "mp4" }, audio: { order: 1 }, subtitle: null },
      { ...place("d8", 6), episode: { id: "../x", season: 1, episode: 2, ext: "mp4" } },
      { ...place("d9", 7), episode: { id: "1", season: 1, episode: 2, ext: "m?u" } },
      { ...place("f9", 8), ms: "çok" },
      { ...place("f10", 9), audio: { order: -1 }, subtitle: { order: 1, language: "<b>" } },
    ],
    prefs: { audio: { value: "tr", at: 4 }, subtitle: { value: 5, at: 4 }, look: "x" },
  }, NOW);
  expect(part.favorites).toEqual([mark("x0", NOW + DAY / 2), mark("x1", NOW, { name: "A".repeat(200) })]);
  expect(part.progress).toEqual([{ ...place("d7", 5), episode: { id: "99", season: 1, episode: 2, ext: "mp4" }, audio: { order: 1 }, subtitle: null }, place("f10", 9)]);
  expect(part.prefs).toEqual({ audio: { value: "tr", at: 4 } });
  expect(readShared({ profiles: [{ id: "p1", name: "B".repeat(90), color: "mor", at: 3 }, { id: "P/1", name: "x", color: "red", at: 3 }], settings: { shape: { value: "yan", at: 1 }, auto: { value: false, at: 1 } } }, NOW))
    .toMatchObject({ profiles: [{ id: "p1", name: "B".repeat(20), color: "blue" }], settings: { auto: { value: false } } });
});

test("yeni sürümün tanınmayan alanları korunur", () => {
  const newer = readProfile({ v: 3, hidden: ["c1"], favorites: [{ ...mark("x1", 5), pinned: true }], prefs: { buffer: { value: 10, at: 4 } } }, NOW);
  const merged = mergeProfile(newer, profile({ favorites: [mark("x2", 6)] }), NOW) as unknown as Record<string, any>;
  expect([merged.v, merged.hidden, merged.favorites[0].pinned, merged.prefs.buffer]).toEqual([3, ["c1"], true, { value: 10, at: 4 }]);
  expect(mergeShared(readShared({ v: 1, groups: 5 }, NOW), shared(), NOW)).toMatchObject({ groups: 5 });
});

test("en dolu profil sunucunun sınırına sığar; favoriler ve kalınan yerler düşmez", () => {
  const fill = (prefix: string, count: number) => [false, true].flatMap((gone) => Array.from({ length: count }, (_, i) => mark(`${prefix}${gone ? "g" : ""}${i}`, NOW - i, { name: "Ş".repeat(200), ...(gone ? { gone } : {}) })));
  const full = profile({ favorites: fill("f", 1_000), recent: fill("x", 50), progress: fill("f", 300).map((one) => ({ ...one, ms: 1, total: 2 })), watched: fill("d7-", 3_000) });
  const size = (part: ProfilePart) => new TextEncoder().encode(JSON.stringify(part)).byteLength;
  expect(size(full)).toBeGreaterThan(2_000_000);
  const small = fit(full, 1_000_000);
  expect(size(small)).toBeLessThanOrEqual(1_000_000);
  expect([ids(small.favorites).length, ids(small.progress).length]).toEqual([1_000, 300]);
  expect(small.watched[0]!.id).toBe("d7-0"); // en yeniler kalır
  const normal = profile({ favorites: [mark("x1", 5)] });
  expect(fit(normal, 1_000_000)).toBe(normal);
});

test("alanların sırası farklı iki eş kopya aynı sayılır", () => {
  expect(canon({ b: [{ y: 1, x: undefined, z: null }], a: 2 })).toBe(canon({ a: 2, b: [{ z: null, y: 1 }] }));
  expect(canon({ a: 1 })).not.toBe(canon({ a: 2 }));
});

test("yedekteki profil kaydı sayısı sınırlıdır: en yeni 30'u okunur", () => {
  const profiles = Array.from({ length: 10_000 }, (_, i) => ({ id: `p${i}`, name: "x", color: "red", made: i, at: i }));
  const read = readShared({ v: 1, profiles }, NOW).profiles;
  expect([read.length, read[0]!.id, read.at(-1)!.id]).toEqual([30, "p9970", "p9999"]);
});

test("iki TV'de gizlenen ayrı kategoriler birleşir; birinde sonradan açılan geri gizlenmez", () => {
  const merged = both(
    profile({ prefs: { "hide-c1": { value: true, at: NOW - 5 }, "hide-c3": { value: true, at: NOW - 5 }, "sort-live": { value: "name", at: NOW - 1 }, "manual-live": { value: ["c1", "c2"], at: NOW - 7 } } }),
    profile({ prefs: { "hide-c2": { value: true, at: NOW - 4 }, "hide-c3": { value: null, at: NOW - 3 }, "sort-live": { value: "manual", at: NOW - 6 } } }),
  );
  expect(merged.prefs).toEqual({
    "hide-c1": { value: true, at: NOW - 5 }, "hide-c2": { value: true, at: NOW - 4 }, "hide-c3": { value: null, at: NOW - 3 },
    "manual-live": { value: ["c1", "c2"], at: NOW - 7 }, "sort-live": { value: "name", at: NOW - 1 },
  });
});

test("bozuk kategori seçimleri atılır, sağlamları kalır", () => {
  const at = 4;
  const ids = (count: number) => Array.from({ length: count }, (_, i) => `c${i}`);
  const fine = {
    adult: { value: true, at }, "hide-c1": { value: true, at }, "hide-f2": { value: null, at }, "sort-live": { value: "name", at }, "sort-movie": { value: "manual", at },
    "manual-movie": { value: ids(5_000), at }, "sort-radio": { value: "yeni", at },
  };
  const broken = {
    "hide-c2": { value: "evet", at }, "hide-c3": { value: false, at }, "hide-": { value: true, at }, [`hide-${"c".repeat(33)}`]: { value: true, at },
    "sort-series": { value: "ters", at }, "manual-live": { value: [5], at }, "manual-series": { value: ids(10_000), at },
  };
  expect(readProfile({ v: 1, prefs: { ...fine, ...broken } }, NOW).prefs).toEqual(fine);
  expect(readProfile({ v: 1, prefs: { adult: { value: "evet", at }, "manual-live": { value: ["c".repeat(33)], at } } }, NOW).prefs).toEqual({});
});

test("tampon ve program saati ortak parçadadır, bozuğu atılır", () => {
  const read = (settings: object) => readShared({ v: 1, settings }, NOW).settings;
  const fine = { buffer: { value: 10, at: 1 }, shift: { value: -90, at: 1 } };
  expect(read(fine)).toEqual(fine);
  for (const value of ["10", -1, 1e9, null]) expect(read({ buffer: { value, at: 1 } })).toEqual(value === null ? { buffer: { value, at: 1 } } : {});
  for (const value of ["60", 721, -750, 0.5]) expect(read({ shift: { value, at: 1 } })).toEqual({});
});

test("yeniden gösterilen kategorinin izi 90 gün sonra düşer; gizlenen ve öteki ayarlar düşmez", () => {
  const old = NOW - 91 * DAY;
  const kept = { "hide-c2": { value: null, at: NOW - 89 * DAY }, "hide-c3": { value: true, at: old }, audio: { value: null, at: old }, "sort-live": { value: null, at: old } } as const;
  const merged = both(profile({ prefs: { "hide-c1": { value: null, at: old }, ...kept } }), profile());
  expect(merged.prefs).toEqual(kept);
  // Öteki kopyada daha eski bir gizleme duruyorsa da iz ondan yenidir
  expect(both(profile({ prefs: { "hide-c1": { value: null, at: NOW - 80 * DAY } } }), profile({ prefs: { "hide-c1": { value: true, at: old } } })).prefs).toEqual({ "hide-c1": { value: null, at: NOW - 80 * DAY } });
});
