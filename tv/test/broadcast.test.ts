import { afterEach, beforeEach, expect, test, vi } from "vitest";
import type { Channel, Format } from "../../src/core/types.ts";
import { Broadcast, type BroadcastState } from "../src/broadcast.ts";
import { FakeAvPlay } from "./fake-avplay.ts";

const CUT = "PLAYER_ERROR_CONNECTION_FAILED";
const A: Channel = { id: "xa", name: "A" };
const B: Channel = { id: "xb", name: "B" };
const C: Channel = { id: "xc", name: "C" };

let av: FakeAvPlay;
let states: BroadcastState[];
let formats: Format[];
let watched: string[];
let troubles: string[];
let net: { gateway: boolean; server: boolean; probes: number; single: boolean };
let cast: Broadcast;
let buffer: number;
beforeEach(() => {
  vi.useFakeTimers();
  av = new FakeAvPlay();
  [states, formats, watched, troubles] = [[], [], [], []];
  net = { gateway: true, server: true, probes: 0, single: false };
  buffer = 6;
  cast = new Broadcast({
    av,
    online: () => net.gateway,
    probe: async () => (net.probes++, net.server),
    urls: ({ id }) => [{ url: `${id}.m3u8`, format: "m3u8" }, { url: `${id}.ts`, format: "ts" }],
    single: () => net.single,
    bufferSec: () => buffer,
    onState: (state) => states.push(state),
    onFormat: (format) => formats.push(format),
    onWatched: ({ id }) => watched.push(id),
    onTrouble: (code) => troubles.push(code),
  });
});
afterEach(() => void vi.useRealTimers());

let clock = 0;
/** Yayın bu kadar saniye ilerler. */
async function runs(seconds: number): Promise<void> {
  for (let i = 0; i < seconds * 2; i++) {
    await vi.advanceTimersByTimeAsync(500);
    av.time((clock += 500));
  }
}
const quiet = (seconds: number) => vi.advanceTimersByTimeAsync(seconds * 1_000);
/** Hazırlanan yayın oynamaya başlar. */
function starts(): void {
  av.ready();
  av.time((clock += 500));
}
async function plays(channel: Channel, seconds = 0): Promise<void> {
  cast.open(channel);
  starts();
  await runs(seconds);
}
async function cut(): Promise<void> {
  av.listener!.onerror(CUT);
  await quiet(0);
}
/** İki biçim de açılmaz. */
async function refused(): Promise<void> {
  const before = av.opened.length;
  av.refuse("InvalidAccessError");
  // Hiç oynamamış yayında öteki biçim de denenir.
  if (av.opened.length > before) av.refuse("InvalidAccessError");
  await quiet(0);
}
const last = () => states.at(-1);
const kinds = () => states.map(({ kind }) => kind);
const reconnecting = (channel: Channel, offline = false) => ({ kind: "reconnecting", channel, offline });

test("açılır ve oynar; tutan biçim bildirilir", async () => {
  cast.open(A);
  expect([last(), cast.state]).toEqual([{ kind: "opening", channel: A }, { kind: "opening", channel: A }]);
  starts();
  expect([last(), formats]).toEqual([{ kind: "playing", channel: A, silent: false, stalled: false }, ["m3u8"]]);
});

test("kopan yayın o anda seçili olan tamponla açılır; ilk açılış hep 4 saniyedir", async () => {
  buffer = 15;
  await plays(A, 40);
  await cut();
  starts();
  buffer = 10;
  await runs(61);
  await cut();
  starts();
  cast.open(B);
  expect(av.log.filter((line) => line.startsWith("PLAYER_BUFFER_FOR_PLAY"))).toEqual([4, 15, 10, 4].map((seconds) => `PLAYER_BUFFER_FOR_PLAY ${seconds}`));
});

test("kopunca hemen aynı biçimle, seçilen tamponla açılır", async () => {
  cast.open(A);
  av.refuse("InvalidAccessError");
  starts();
  expect(formats).toEqual(["ts"]);
  await runs(40);
  await cut();
  expect([av.opened, last(), net.probes]).toEqual([["xa.m3u8", "xa.ts", "xa.ts"], reconnecting(A), 0]);
  expect(av.log.filter((line) => line.startsWith("PLAYER_BUFFER_FOR_PLAY"))).toEqual(["PLAYER_BUFFER_FOR_PLAY 4", "PLAYER_BUFFER_FOR_PLAY 4", "PLAYER_BUFFER_FOR_PLAY 6"]);
  starts();
  expect(last()).toEqual({ kind: "playing", channel: A, silent: false, stalled: false });
});

test("açılmazsa bekçinin aralıklarıyla sürer, sonra durur", async () => {
  await plays(A, 40);
  await cut();
  for (const seconds of [2, 5, 10, 20]) {
    await refused();
    const before = av.opened.length;
    await quiet(seconds - 0.1);
    expect([av.opened.length, last()]).toEqual([before, reconnecting(A)]);
    await quiet(0.1);
    expect(av.opened.length).toBe(before + 1);
  }
  await refused();
  expect(last()).toEqual({ kind: "stopped", channel: A, code: "InvalidAccessError", text: "Kanal açılmıyor." });
  await quiet(600);
  expect([av.opened.length, av.state]).toEqual([6, "NONE"]);
});

test("canlı yayında bitti olayı kopmadır", async () => {
  await plays(A, 40);
  av.listener!.onstreamcompleted();
  await quiet(0);
  expect([av.opened.length, last()]).toEqual([2, reconnecting(A)]);
});

test("süre 1,5 saniye durunca yükleniyor, ilerleyince kalkar", async () => {
  await plays(A, 5);
  await quiet(1.4);
  expect(last()).toMatchObject({ kind: "playing", stalled: false });
  await quiet(0.1);
  expect(last()).toMatchObject({ kind: "playing", stalled: true });
  av.time(clock); // olay gelir ama süre aynıdır
  expect(last()).toMatchObject({ stalled: true });
  av.time((clock += 500));
  expect(last()).toMatchObject({ kind: "playing", stalled: false });
});

test("süre 8 saniye ilerlemezse kopmuş sayılır", async () => {
  await plays(A, 40);
  for (let i = 0; i < 15; i++) {
    await quiet(0.5);
    av.time(clock);
  }
  expect([av.opened.length, last()!.kind]).toEqual([1, "playing"]);
  await quiet(0.5);
  expect([av.opened.length, last()]).toEqual([2, reconnecting(A)]);
});

test("art arda erken kesilen yayın iki kez açılır, sonra başka cihaz denir", async () => {
  net.single = true;
  await plays(A, 5);
  for (let i = 0; i < 2; i++) {
    await cut();
    await quiet(2);
    starts();
    await runs(5);
  }
  await cut();
  expect([av.opened.length, last()]).toEqual([3, { kind: "stopped", channel: A, code: CUT, text: "Hesap başka bir cihazda açılmış olabilir." }]);
});

test("öteki cihaz tampon dolarken keserse de en çok iki kez açılır", async () => {
  const kicked = async () => {
    av.fill(40);
    av.listener!.onerror(CUT);
    await quiet(0);
  };
  net.single = true;
  await plays(A, 40);
  await cut();
  await kicked();
  await quiet(2);
  await kicked();
  expect([av.opened.length, last()]).toEqual([3, { kind: "stopped", channel: A, code: CUT, text: "Hesap başka bir cihazda açılmış olabilir." }]);
  // Veri gelmeden geri çevrilen açılış ya da çok bağlantılı hesap: bütün aralıklar denenir
  for (const [single, percent] of [[true, 0], [false, 40]] as const) {
    net.single = single;
    await plays(A, 40);
    await cut();
    for (const seconds of [2, 5, 10, 20]) {
      av.fill(percent);
      await refused();
      await quiet(seconds);
    }
    await refused();
    expect(last()).toMatchObject({ kind: "stopped", text: expect.stringMatching(/^Kanal açılmıyor\./) });
  }
});

test("açılmıyor iletisi tek bağlantılı hesapta öteki cihazı da anar; kod son hatanınkidir", async () => {
  net.single = true;
  await plays(A, 40);
  await cut();
  for (const seconds of [2, 5, 10, 20]) {
    await refused();
    await quiet(seconds);
  }
  await refused();
  expect(last()).toMatchObject({ code: "InvalidAccessError", text: "Kanal açılmıyor. Hesap başka bir cihazda açılmış olabilir." });
});

test("hiç açılmayan kanal 2 saniye sonra bir kez daha denenir, sonra nedeni yazar", async () => {
  cast.open(A);
  await refused();
  expect([av.opened, last()]).toEqual([["xa.m3u8", "xa.ts"], { kind: "opening", channel: A }]);
  await quiet(2);
  expect(av.opened).toEqual(["xa.m3u8", "xa.ts", "xa.m3u8", "xa.ts"].slice(0, 3));
  await refused();
  expect(last()).toEqual({
    kind: "stopped", channel: A, code: "InvalidAccessError",
    text: "Bu yayın açılamadı. Bağlantı sorunu ya da TV’nin desteklemediği bir görüntü olabilir.",
  });
  expect(kinds()).toEqual(["opening", "stopped"]);
});

test("adresi olmayan kanal beklemeden durur", async () => {
  const none = new Broadcast({ av, online: () => true, probe: async () => true, urls: () => [], single: () => false, bufferSec: () => 6, onState: (state) => states.push(state), onFormat: () => {}, onWatched: () => {}, onTrouble: () => {} });
  none.open(A);
  await quiet(0);
  expect(last()).toMatchObject({ kind: "stopped", code: "NO_ADDRESS" });
});

test("ikinci kopuşta sunucu yoklanır; yanıt yoksa internet beklenir, deneme sayılmaz", async () => {
  await plays(A, 40);
  net.server = false;
  await cut();
  expect([net.probes, av.opened.length]).toEqual([0, 2]);
  await refused();
  expect([net.probes, last()]).toEqual([1, reconnecting(A, true)]);
  await quiet(14);
  expect(net.probes).toBe(1);
  await quiet(1);
  expect([net.probes, av.opened.length]).toEqual([2, 2]);
  await quiet(600);
  net.server = true;
  await quiet(15);
  expect([av.opened.length, last()]).toEqual([3, reconnecting(A)]);
  // Bekleyiş sayılmadı: sıra hâlâ ikinci aralıktadır
  await refused();
  await quiet(2);
  expect(av.opened.length).toBe(4);
});

test("ağ geçidi yoksa sunucu yoklanmaz; her saniye bakılır, gelince açılır", async () => {
  await plays(A, 40);
  net.gateway = false;
  await cut();
  expect([net.probes, av.opened.length, last()]).toEqual([0, 1, reconnecting(A, true)]);
  await quiet(120);
  expect([net.probes, av.opened.length]).toEqual([0, 1]);
  net.gateway = true;
  await quiet(1);
  expect([av.opened.length, last()]).toEqual([2, reconnecting(A)]);
});

test("60 saniye oynayan yayının kopması yeniden ilk kopuştur", async () => {
  await plays(A, 40);
  await cut();
  starts();
  await runs(60);
  net.server = false;
  await cut();
  expect([net.probes, av.opened.length]).toEqual([0, 3]);
});

test.each([
  ["kapatılınca", () => cast.close(), undefined],
  ["başka kanal açılınca", () => cast.open(B), "xb.m3u8"],
  ["Ana Ekran'a çıkılınca", () => cast.sleep(), undefined],
])("beklerken %s eski deneme bir daha bir şey açmaz", async (_, leave, next) => {
  const opened = (from: number) => av.opened.slice(from);
  // Aralık beklenirken
  await plays(A, 40);
  await cut();
  await refused();
  let before = av.opened.length;
  leave();
  await quiet(19);
  expect(opened(before)).toEqual(next ? [next] : []);
  // İnternet beklenirken
  await plays(A, 40);
  net.gateway = false;
  await cut();
  before = av.opened.length;
  leave();
  net.gateway = true;
  await quiet(19);
  expect(opened(before)).toEqual(next ? [next] : []);
});

test("geç gelen yoklama yanıtı vazgeçilen yayını açmaz", async () => {
  let answer!: (value: boolean) => void;
  const slow = new Broadcast({
    av, online: () => true, probe: () => new Promise((resolve) => (answer = resolve)), urls: ({ id }) => [{ url: id }], single: () => false, bufferSec: () => 6,
    onState: (state) => states.push(state), onFormat: () => {}, onWatched: () => {}, onTrouble: () => {},
  });
  for (const value of [true, false]) {
    slow.open(A);
    starts();
    await runs(40);
    await cut();
    await refused();
    const before = av.opened.length;
    slow.close();
    answer(value);
    await quiet(60);
    expect([av.opened.length, last(), av.state]).toEqual([before, { kind: "idle" }, "NONE"]);
  }
});

test("Ana Ekran: oynayan, açılan ve yeniden bağlanan yayın dönünce baştan açılır", async () => {
  await plays(A, 5);
  cast.sleep();
  expect([av.state, last()]).toEqual(["NONE", { kind: "idle" }]);
  cast.wake();
  expect([av.opened.at(-1), last()]).toEqual(["xa.m3u8", { kind: "opening", channel: A }]);
  cast.sleep();
  cast.wake();
  starts();
  await runs(40);
  await cut();
  await refused();
  cast.sleep();
  cast.wake();
  expect(last()).toEqual({ kind: "opening", channel: A });
  // Yeni açılıştır: tampon yine 4 saniye
  expect(av.log.findLast((line) => line.startsWith("PLAYER_BUFFER_FOR_PLAY"))).toBe("PLAYER_BUFFER_FOR_PLAY 4");
});

test("Ana Ekran: duran yayının nedeni kalır, kapatılan yayın açılmaz", async () => {
  cast.open(A);
  await refused();
  await quiet(2);
  await refused();
  const stopped = last();
  cast.sleep();
  cast.wake();
  await quiet(5);
  expect([last(), stopped!.kind]).toEqual([stopped, "stopped"]);
  await plays(A, 1);
  cast.sleep();
  cast.close();
  const before = av.opened.length;
  cast.wake();
  await quiet(60);
  expect(av.opened.length).toBe(before);
});

test("uyanınca ağ yoksa beklenir, gelince açılır", async () => {
  await plays(A, 5);
  cast.sleep();
  net.gateway = false;
  cast.wake();
  expect([last(), av.opened.length]).toEqual([reconnecting(A, true), 1]);
  net.gateway = true;
  await quiet(1);
  expect([last(), av.opened.length]).toEqual([{ kind: "opening", channel: A }, 2]);
});

test("yeniden dene aynı kanalı baştan başlatır", async () => {
  cast.open(A);
  await refused();
  await quiet(2);
  await refused();
  cast.retry();
  expect(last()).toEqual({ kind: "opening", channel: A });
  await refused();
  await quiet(2);
  starts();
  expect(last()!.kind).toBe("playing");
});

test("önceki kanal", async () => {
  expect(cast.previous).toBeUndefined();
  await plays(A, 1);
  expect(cast.previous).toBeUndefined();
  cast.open(B);
  expect(cast.previous).toBe(A);
  starts();
  await plays(B, 1);
  expect(cast.previous).toBe(A);
  // Oynamadan vazgeçilen kanal sayılmaz
  cast.open(C);
  cast.close();
  await plays(A, 1);
  expect(cast.previous).toBe(B);
  cast.forget();
  expect([cast.previous, last(), av.state]).toEqual([undefined, { kind: "idle" }, "NONE"]);
  cast.retry();
  expect(av.state).toBe("NONE");
});

test("15 saniye oynayan kanal bir kez bildirilir", async () => {
  await plays(A, 14);
  expect(watched).toEqual([]);
  await runs(1);
  expect(watched).toEqual(["xa"]);
  await runs(30);
  await cut();
  starts();
  await runs(20);
  expect(watched).toEqual(["xa"]);
  await plays(B, 10);
  await plays(C, 16);
  expect(watched).toEqual(["xa", "xc"]);
});

test("ses izi olmayan yayın söylenir; hiçbir durum adres taşımaz", async () => {
  av.tracks = ["VIDEO"];
  await plays(A, 1);
  expect(last()).toMatchObject({ kind: "playing", silent: true });
  av.listener!.onerror("http://panel.example:8080/live/kullanici/parola/1.ts");
  await quiet(0);
  expect(JSON.stringify(states)).not.toMatch(/panel|kullanici|parola/);
});

test("her kopuş ve donma bir kez bildirilir; olağan kapanış bildirilmez", async () => {
  await plays(A, 40);
  cast.open(B);
  starts();
  await runs(61);
  expect(troubles).toEqual([]);
  await cut();
  expect(troubles).toEqual([CUT]);
  starts();
  await runs(61);
  await quiet(9);
  expect(troubles).toEqual([CUT, "STALLED"]);
  cast.close();
  await quiet(60);
  expect(troubles.length).toBe(2);
});

test("açılamayan her deneme bir kez bildirilir; durma ayrıca yazılmaz", async () => {
  cast.open(A);
  await refused();
  await quiet(2);
  await refused();
  expect([last()!.kind, troubles]).toEqual(["stopped", ["InvalidAccessError", "InvalidAccessError"]]);
  const none = new Broadcast({ av, online: () => true, probe: async () => true, urls: () => [], single: () => false, bufferSec: () => 6, onState: () => {}, onFormat: () => {}, onWatched: () => {}, onTrouble: (code) => troubles.push(code) });
  none.open(A);
  await quiet(0);
  expect(troubles.slice(2)).toEqual(["NO_ADDRESS"]);
});

test.each([["ağ geçidi yokken", () => (net.gateway = false), [CUT]], ["sunucuya ulaşılamazken", () => (net.server = false), [CUT, "InvalidAccessError"]]])("%s bekleyiş olay üretmez", async (_, fail, codes) => {
  await plays(A, 40);
  fail();
  await cut();
  if (net.gateway) await refused();
  await quiet(600);
  expect([last(), troubles]).toEqual([reconnecting(A, true), codes]);
});

test("teknik bilgi yalnızca oynarken vardır", async () => {
  av.info = { VIDEO: '{"fourCC":"H264","Width":"1920","Height":"1080"}' };
  expect(cast.facts()).toEqual({});
  await plays(A, 1);
  expect([cast.facts(), cast.format]).toEqual([{ width: 1920, height: 1080, video: "H264" }, "m3u8"]);
  cast.close();
  expect(cast.facts()).toEqual({});
});
