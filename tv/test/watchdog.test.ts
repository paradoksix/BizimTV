import { beforeEach, expect, test } from "vitest";
import { Watchdog } from "../src/watchdog.ts";

const SECOND = 1_000;
let now: number;
let dog: Watchdog;
beforeEach(() => {
  now = 1_000_000;
  dog = new Watchdog(() => now);
});
const after = (seconds: number) => void (now += seconds * SECOND);
/** Yayın açılır ve bu kadar saniye oynar. */
const plays = (seconds: number) => {
  dog.opening();
  dog.playing();
  after(seconds);
};
/** Açılmayı dener, açılamaz. */
const refused = () => {
  dog.opening();
  return dog.failed(false);
};
const retry = (seconds: number) => ({ kind: "retry", afterMs: seconds * SECOND });
const closed = { kind: "stop", reason: "closed" };
const taken = { kind: "stop", reason: "taken" };

test("oynayan yayın kopunca hemen, sonra 2, 5, 10, 20 saniye arayla açılır; altıncıda durur", () => {
  plays(40);
  const verdicts = [dog.failed(false), ...Array.from({ length: 5 }, refused)];
  expect(verdicts).toEqual([retry(0), retry(2), retry(5), retry(10), retry(20), closed]);
});

test("30 saniye dolmadan kesilen yayın iki kez geri açılır, üçüncüde başka cihaz denir", () => {
  const verdicts = [1, 2, 3].map(() => {
    plays(29);
    return dog.failed(false);
  });
  expect(verdicts.map(({ kind }) => kind)).toEqual(["retry", "retry", "stop"]);
  expect(verdicts[2]).toEqual(taken);
});

test("saatlerdir süren yayını başka cihaz keserse de en çok iki kez geri açılır", () => {
  plays(3_600);
  expect(dog.failed(false)).toEqual(retry(0));
  plays(5);
  expect(dog.failed(false)).toEqual(retry(2));
  plays(5);
  expect(dog.failed(false)).toEqual(taken);
});

test("30 saniyeyi geçip kesilen yayın başka cihaz sayılmaz", () => {
  const verdicts = Array.from({ length: 6 }, () => {
    plays(30);
    return dog.failed(false);
  });
  expect(verdicts).toEqual([retry(0), retry(2), retry(5), retry(10), retry(20), closed]);
});

test("60 saniye kesintisiz oynayınca iki sayaç da sıfırlanır", () => {
  for (const seconds of [10, 10, 60, 10]) {
    plays(seconds);
    expect(dog.failed(false).kind).toBe("retry");
  }
  dog.reset();
  plays(40);
  dog.failed(false);
  refused();
  plays(60);
  expect(dog.failed(false)).toEqual(retry(0));
});

test("59 saniyede sıfırlanmaz", () => {
  plays(40);
  expect(dog.failed(false)).toEqual(retry(0));
  plays(59);
  expect(dog.failed(false)).toEqual(retry(2));
  dog.reset();
  for (const seconds of [10, 10, 59]) {
    plays(seconds);
    expect(dog.failed(false).kind).toBe("retry");
  }
  plays(10);
  expect(dog.failed(false)).toEqual(taken);
});

test("internet yoksa deneme sayılmaz, sayaçlar kaldığı yerden sürer", () => {
  plays(40);
  expect(dog.failed(false)).toEqual(retry(0));
  for (let i = 0; i < 10; i++) expect(dog.failed(true)).toEqual({ kind: "wait" });
  expect(dog.failed(false)).toEqual(retry(2));
});

test("internet yokken kesilen yayın erken kopma da sayılmaz", () => {
  for (let i = 0; i < 5; i++) {
    plays(5);
    expect(dog.failed(true)).toEqual({ kind: "wait" });
  }
  plays(5);
  expect(dog.failed(false)).toEqual(retry(0));
});

test("10 dakikada 15 açılıştan sonra durur; en eskisi 10 dakikayı aşınca yeniden izin verir", () => {
  // Her yayın 60 saniyeyi aşsa öteki sayaçlar dolmaz; açılışlar internet kesilerek sıklaştırılır.
  const often = () => {
    plays(20);
    return dog.failed(true);
  };
  for (let i = 0; i < 14; i++) expect(often()).toEqual({ kind: "wait" });
  plays(61);
  expect(dog.failed(false)).toEqual(closed);
  // İlk açılış 10 dakikayı aşınca son 10 dakikada 14 açılış kalır.
  after(600 - 14 * 20 - 61);
  expect(dog.failed(false).kind).toBe("retry");
});

test("veri gelip oynamadan kesilen açılış da kısa sayılır", () => {
  plays(3_600);
  expect(dog.failed(false)).toEqual(retry(0));
  const cutWhileFilling = () => {
    dog.opening();
    return dog.failed(false, { single: true, reached: true });
  };
  expect(cutWhileFilling()).toEqual(retry(2));
  expect(cutWhileFilling()).toEqual(taken);
  // Hiç oynamamış kanalda kural değişmez
  dog.reset();
  expect([cutWhileFilling(), cutWhileFilling()]).toEqual([retry(2), closed]);
});

test.each([3, 16, 40, 46, 90, 120])("tek bağlantılı hesapta öteki cihaz %i saniyede geri dönerse de en çok iki kez açılır", (seconds) => {
  plays(3_600);
  // TV, atıldığını tamponu bitip yayın donunca anlar; o süre de oynamış sayılır.
  const verdicts = [dog.failed(false, { single: true })];
  while (verdicts.at(-1)!.kind === "retry" && verdicts.length < 10) {
    plays(seconds + 15);
    verdicts.push(dog.failed(false, { single: true }));
  }
  expect(verdicts.map(({ kind }) => kind)).toEqual(["retry", "retry", "stop"]);
  expect(verdicts.at(-1)).toEqual(taken);
});

test("tek bağlantılı hesapta seyrek kopmalar başka cihaz sayılmaz; kullanıcı yeniden deneyince sayım baştan başlar", () => {
  // TV'de gerçek hesapla ölçülen: 14., 15,5. ve 20. dakika
  for (const seconds of [840, 90, 270, 400]) {
    plays(seconds);
    expect(dog.failed(false, { single: true }).kind).toBe("retry");
  }
  dog.reset();
  for (let i = 0; i < 2; i++) {
    plays(70);
    expect(dog.failed(false, { single: true }).kind).toBe("retry");
  }
  // İnternet yokken kesilen sayılmaz
  plays(70);
  expect(dog.failed(true, { single: true })).toEqual({ kind: "wait" });
  plays(70);
  expect(dog.failed(false, { single: true })).toEqual(taken);
});

test("hiç oynamamış yayın bir kez daha denenir, sonra durur", () => {
  expect(refused()).toEqual(retry(2));
  expect(refused()).toEqual(closed);
});

test("reset her şeyi baştan başlatır", () => {
  refused();
  refused();
  dog.reset();
  expect(refused()).toEqual(retry(2));
  for (let i = 0; i < 20; i++) dog.opening();
  dog.reset();
  plays(40);
  expect(dog.failed(false)).toEqual(retry(0));
  plays(5);
  dog.failed(false);
  plays(5);
  dog.failed(false);
  dog.reset();
  plays(5);
  expect(dog.failed(false)).toEqual(retry(0));
});
