import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { Film, type FilmState } from "../src/film.ts";
import { FakeAvPlay } from "./fake-avplay.ts";

const URL = "http://panel.example:8080/movie/kullanici/parola/1.mkv";
const CUT = "PLAYER_ERROR_CONNECTION_FAILED";
const MIN = 60_000;
const TOTAL = 100 * MIN;

let av: FakeAvPlay;
let states: FilmState[];
let places: [number, number][];
let texts: string[];
let troubles: string[];
let net: { gateway: boolean; server: boolean };
let film: Film;
let clock: number;
let buffer: number;
beforeEach(() => {
  vi.useFakeTimers();
  av = new FakeAvPlay();
  av.duration = TOTAL;
  av.tracks = ["VIDEO", "AUDIO", "AUDIO", "TEXT"];
  av.languages = [undefined, "eng", "tur", ""];
  [states, places, texts, troubles] = [[], [], [], []];
  net = { gateway: true, server: true };
  buffer = 6;
  film = new Film({
    bufferSec: () => buffer,
    av, online: () => net.gateway, probe: async () => net.server, single: () => false,
    onState: (state) => states.push(state), onPlace: (ms, total) => places.push([ms, total]), onSubtitle: (text) => texts.push(text), onTrouble: (code) => troubles.push(code),
  });
});
afterEach(() => void vi.useRealTimers());

const quiet = (seconds: number) => vi.advanceTimersByTimeAsync(seconds * 1_000);
async function runs(seconds: number): Promise<void> {
  for (let i = 0; i < seconds * 2; i++) {
    await quiet(0.5);
    av.time((clock += 500));
  }
}
/** Hazırlanan film oynamaya başlar; `from` verildiyse oraya sarılmıştır. */
function starts(from = 0): void {
  av.ready();
  if (from) av.sought();
  av.time((clock = from + 500));
}
function plays(from = 0): void {
  film.open(URL, from);
  starts(from);
}
async function cut(code = CUT): Promise<void> {
  av.listener!.onerror(code);
  await quiet(0);
}
const last = () => states.at(-1);
const commands = () => av.log.filter((line) => /^(open|seekTo|play|pause|select|stop|close)/.test(line)).map((line) => line.replace(URL, "film"));
const since = (work: () => void) => {
  const from = commands().length;
  work();
  return commands().slice(from);
};

test("baştan açılır; süre, toplam ve durum bildirilir", () => {
  film.open(URL, 0);
  expect(last()).toEqual({ kind: "opening" });
  starts();
  expect(commands()).toEqual(["open film", "play"]);
  expect(last()).toEqual({ kind: "playing", ms: 500, total: TOTAL, paused: false, seeking: false, stalled: false, silent: false });
  av.time(1_000);
  expect(film.state).toMatchObject({ ms: 1_000 });
  expect(JSON.stringify(states)).not.toMatch(/panel|kullanici|parola/);
});

test("kaldığı yerden: önce sarar, sonra oynar", () => {
  plays(20 * MIN);
  expect(commands()).toEqual(["open film", `seekTo ${20 * MIN}`, "play"]);
  expect(last()).toMatchObject({ kind: "playing", ms: 20 * MIN + 500, seeking: false });
});

test("en küçük konum 1 saniye, en büyüğü bitimden 5 saniye önce", () => {
  plays(1);
  film.open(URL, TOTAL);
  av.ready();
  expect(av.seeks).toEqual([1_000, TOTAL - 5_000]);
});

test.each<[string, () => void | Promise<unknown>]>([
  ["hata verirse", () => av.unsought()],
  ["10 saniyede yanıt gelmezse", async () => { await quiet(9.9); av.forgetSeek(); await quiet(0.1); }],
])("açılışta sarma olmazsa baştan oynar, oynarken bir kez daha sarar: %s", async (_, fail) => {
  film.open(URL, 20 * MIN);
  av.ready();
  await fail();
  expect(commands()).toEqual(["open film", `seekTo ${20 * MIN}`, "play"]);
  av.time(500);
  expect(commands().at(-1)).toBe(`seekTo ${20 * MIN}`);
  expect(last()).toMatchObject({ kind: "playing", ms: 20 * MIN, seeking: true });
  av.sought();
  av.time(20 * MIN + 500);
  expect(last()).toMatchObject({ ms: 20 * MIN + 500, seeking: false });
  expect(av.seeks).toHaveLength(2);
});

test("ikinci sarma da olmazsa oynadığı yer gösterilir, yeniden sarılmaz", () => {
  film.open(URL, 20 * MIN);
  av.ready();
  av.unsought();
  av.time(500);
  av.unsought();
  expect(last()).toMatchObject({ ms: 500, seeking: false });
  av.time(1_000);
  expect([last(), av.seeks.length, places]).toMatchObject([{ ms: 1_000 }, 2, []]);
});

test("art arda basış tek sarmadır: son basıştan 400 ms sonra", async () => {
  plays(10 * MIN);
  const from = 10 * MIN + 500;
  for (let i = 1; i <= 3; i++) {
    film.seekBy(10_000);
    expect(last()).toMatchObject({ ms: from + i * 10_000, seeking: true });
    await quiet(0.3);
    av.time(from + 300); // bu arada süre ilerler ama hedef görünür
    expect(last()).toMatchObject({ ms: from + i * 10_000, seeking: true });
  }
  expect(av.seeks).toHaveLength(1);
  await quiet(0.1);
  expect(av.seeks).toEqual([10 * MIN, from + 30_000]);
  av.sought();
  expect(last()).toMatchObject({ ms: from + 30_000, seeking: false });
  expect(places).toEqual([[from + 30_000, TOTAL]]);
});

test("sarma uçlarda durur", async () => {
  plays();
  film.seekBy(-10_000);
  await quiet(0.4);
  av.sought();
  film.seekBy(TOTAL);
  await quiet(0.4);
  expect(av.seeks).toEqual([1_000, TOTAL - 5_000]);
});

test("sarma sürerken yeniden sarma: komutlar üst üste binmez, son istenen yere gidilir", async () => {
  plays(10 * MIN);
  film.seekBy(10_000);
  await quiet(0.4);
  film.seekBy(10_000);
  await quiet(0.4);
  film.seekBy(10_000);
  await quiet(0.4);
  expect(av.seeks).toHaveLength(2);
  av.sought();
  expect([av.seeks.at(-1), av.seeks.length, last()]).toMatchObject([10 * MIN + 30_500, 3, { seeking: true }]);
  av.sought();
  expect(last()).toMatchObject({ ms: 10 * MIN + 30_500, seeking: false });
});

test("sarma sürerken duraklatma ve iz seçimi bitince uygulanır", async () => {
  plays(10 * MIN);
  film.seekBy(10_000);
  await quiet(0.4);
  const text = film.tracks().find(({ type }) => type === "TEXT")!;
  const audio = film.tracks().find(({ language }) => language === "tr")!;
  expect(since(() => { film.select(audio); film.select(text); film.toggle(); })).toEqual([]);
  expect(last()).toMatchObject({ paused: true, seeking: true });
  expect(since(() => av.sought())).toEqual(["select AUDIO 2", "select TEXT 3", "pause"]);
  // Daha gönderilmemiş sarma da önce biter
  film.toggle();
  film.seekBy(10_000);
  expect(since(() => film.toggle())).toEqual([`seekTo ${10 * MIN + 20_500}`]);
  expect(since(() => av.sought())).toEqual(["pause"]);
  await quiet(1);
  expect(av.seeks).toHaveLength(3);
});

test("sarma sürerken kapatma beklemez", async () => {
  plays(10 * MIN);
  film.seekBy(10_000);
  await quiet(0.4);
  expect(since(() => film.close())).toEqual(["stop", "close"]);
  expect([last(), places.at(-1)]).toEqual([{ kind: "idle" }, [10 * MIN + 10_500, TOTAL]]);
  film.open(URL, 0);
  film.seekBy(10_000); // daha oynamıyor
  await quiet(1);
  expect(av.seeks).toHaveLength(2);
});

test("sarma yanıtı 10 saniyede gelmezse ekran kilitlenmez", async () => {
  plays(10 * MIN);
  film.seekBy(10_000);
  await quiet(10.3);
  expect(last()).toMatchObject({ seeking: true });
  await quiet(0.1);
  expect(last()).toMatchObject({ kind: "playing", seeking: false, ms: 10 * MIN + 500 });
  av.forgetSeek();
  film.seekBy(-10_000);
  await quiet(0.4);
  expect(av.seeks.at(-1)).toBe(9 * MIN + 50_500);
});

test("duraklar ve sürer; duraklama ve sarma donma sayılmaz", async () => {
  plays();
  await runs(5);
  film.toggle();
  expect([last(), commands().at(-1), places]).toMatchObject([{ paused: true }, "pause", [[5_500, TOTAL]]]);
  await quiet(600);
  expect(last()).toMatchObject({ kind: "playing", paused: true, stalled: false });
  film.toggle();
  expect([last(), commands().at(-1)]).toMatchObject([{ paused: false }, "play"]);
  await runs(1);
  film.seekBy(10_000);
  await quiet(9);
  expect(last()).toMatchObject({ kind: "playing", seeking: true, stalled: false });
  av.sought();
  // Sarma bitti ama görüntü gelmiyor
  await quiet(1.5);
  expect(last()).toMatchObject({ kind: "playing", stalled: true });
  await quiet(6.5);
  expect([last()!.kind, av.opened.length]).toEqual(["reconnecting", 2]);
});

test("duraklamışken ses izi değişirse sürünce uygulanır", () => {
  plays();
  film.toggle();
  const [english, turkish] = film.tracks();
  expect([english!.language, turkish!.language]).toEqual(["en", "tr"]);
  expect(since(() => film.select(turkish))).toEqual([]);
  expect(since(() => film.toggle())).toEqual(["play", "select AUDIO 2"]);
});

test("kopan film seçilen tamponla, yeni film 4 saniyeyle açılır", async () => {
  buffer = 15;
  plays();
  await runs(40);
  await cut();
  starts(40_000);
  film.open(URL, 0);
  expect(av.log.filter((line) => line.startsWith("PLAYER_BUFFER_FOR_PLAY"))).toEqual([4, 15, 4].map((seconds) => `PLAYER_BUFFER_FOR_PLAY ${seconds}`));
});

test("kopunca son konumdan, seçilen tamponla ve bekçinin aralıklarıyla açılır; izler yeniden seçilir", async () => {
  plays(10 * MIN);
  await runs(40);
  film.select(film.tracks()[1]);
  const at = clock;
  await cut();
  expect([last(), av.opened.length, places.at(-1)]).toEqual([{ kind: "reconnecting", offline: false }, 2, [at, TOTAL]]);
  expect(av.log.filter((line) => line.startsWith("PLAYER_BUFFER_FOR_PLAY"))).toEqual(["PLAYER_BUFFER_FOR_PLAY 4", "PLAYER_BUFFER_FOR_PLAY 6"]);
  for (const seconds of [2, 5, 10, 20]) {
    av.refuse("InvalidAccessError");
    await quiet(seconds - 0.1);
    const before = av.opened.length;
    await quiet(0.1);
    expect(av.opened.length).toBe(before + 1);
  }
  av.ready();
  expect(av.seeks.at(-1)).toBe(at);
  av.sought();
  av.current = {};
  expect(since(() => av.time(at + 500))).toEqual(["select AUDIO 2"]);
  expect(last()).toMatchObject({ kind: "playing", ms: at + 500 });
});

test("açılamayan film nedeni yazar, yeniden denenir", async () => {
  plays(10 * MIN);
  await runs(40);
  const at = clock;
  await cut();
  for (const seconds of [2, 5, 10, 20, 1]) {
    av.refuse("InvalidAccessError");
    await quiet(seconds);
  }
  expect(last()).toEqual({ kind: "stopped", code: "InvalidAccessError", text: "Video açılmıyor." });
  film.retry();
  starts(at);
  expect([av.seeks.at(-1), last()]).toMatchObject([at, { kind: "playing" }]);
});

test("internet yokken beklenir, gelince kaldığı yerden sürer", async () => {
  plays(10 * MIN);
  net.gateway = false;
  await cut();
  expect(last()).toEqual({ kind: "reconnecting", offline: true });
  await quiet(60);
  expect(av.opened).toHaveLength(1);
  net.gateway = true;
  await quiet(1);
  starts(10 * MIN + 500);
  expect(last()).toMatchObject({ kind: "playing", paused: false });
});

test("bitime 30 saniyeden az kala biter, daha erken gelen bitiş kopmadır", async () => {
  plays(TOTAL - 31_000);
  av.listener!.onstreamcompleted();
  await quiet(0);
  expect(last()).toEqual({ kind: "reconnecting", offline: false });
  starts(TOTAL - 30_500);
  await runs(1);
  av.listener!.onstreamcompleted();
  expect([last(), av.state, places.at(-1)]).toEqual([{ kind: "ended" }, "NONE", [TOTAL, TOTAL]]);
  await quiet(60);
  expect(av.opened).toHaveLength(2);
  const count = places.length;
  film.close(); // biten filmin yeri bir daha yazılmaz
  expect(places).toHaveLength(count);
});

test("süresi bilinmeyen filmin bitişi bitiştir", () => {
  av.duration = 0;
  plays();
  av.listener!.onstreamcompleted();
  expect(last()).toEqual({ kind: "ended" });
});

test("duraklamışken kopan film sürdürülene ya da sarılana kadar açılmaz", async () => {
  for (const go of [() => film.toggle(), () => film.seekBy(0)]) {
    plays(10 * MIN);
    film.toggle();
    const count = av.opened.length;
    await cut();
    await quiet(300);
    expect([av.opened.length, av.state, last()]).toMatchObject([count, "NONE", { kind: "playing", paused: true, ms: 10 * MIN + 500 }]);
    go();
    await quiet(0.4);
    starts(10 * MIN + 500);
    expect([av.opened.length, av.seeks.at(-1), last()]).toMatchObject([count + 1, 10 * MIN + 500, { kind: "playing", paused: false }]);
    film.close();
  }
});

test("Ana Ekran: kapanır ve yeri yazılır, dönünce aynı yerden kendiliğinden sürer", async () => {
  plays(10 * MIN);
  await runs(3);
  const at = clock;
  film.sleep();
  expect([av.state, places.at(-1)]).toEqual(["NONE", [at, TOTAL]]);
  await quiet(600);
  expect(av.opened).toHaveLength(1);
  film.wake();
  expect(last()).toEqual({ kind: "opening" });
  starts(at);
  expect([last(), av.state, av.seeks.at(-1)]).toMatchObject([{ kind: "playing", paused: false }, "PLAYING", at]);
});

test("Ana Ekran: çıkmadan duraklatılmış film dönünce duraklamış kalır", () => {
  plays(10 * MIN);
  film.toggle();
  film.sleep();
  film.wake();
  starts(10 * MIN + 500);
  expect([last(), av.state]).toMatchObject([{ kind: "playing", paused: true }, "PAUSED"]);
});

test("Ana Ekran: ağ geç gelirse beklenir; kapatılan ve biten film açılmaz", async () => {
  plays(10 * MIN);
  film.sleep();
  net.gateway = false;
  film.wake();
  expect([av.opened.length, last()]).toEqual([1, { kind: "reconnecting", offline: true }]);
  net.gateway = true;
  await quiet(1);
  starts(10 * MIN + 500);
  expect(last()).toMatchObject({ kind: "playing", paused: false });
  film.close();
  film.sleep();
  film.wake();
  expect([av.opened.length, last()]).toEqual([2, { kind: "idle" }]);
});

test("duraklamış film sarılınca gidilen yerden sürer", async () => {
  plays(10 * MIN);
  film.toggle();
  film.seekBy(10_000);
  expect(last()).toMatchObject({ paused: false, seeking: true });
  await quiet(0.4);
  expect(av.state).toBe("PAUSED"); // sarma bitmeden komut verilmez
  expect(since(() => av.sought())).toEqual(["play"]);
  expect([last(), av.state]).toMatchObject([{ paused: false, seeking: false, ms: 10 * MIN + 10_500 }, "PLAYING"]);
});

test("verilen konuma hemen gider, sınırların dışına çıkmaz", () => {
  plays(10 * MIN);
  expect(since(() => film.seekTo(45 * MIN))).toEqual([`seekTo ${45 * MIN}`]);
  av.sought();
  expect(last()).toMatchObject({ ms: 45 * MIN, seeking: false, paused: false });
  film.seekTo(TOTAL * 2);
  av.sought();
  expect(av.seeks.at(-1)).toBe(TOTAL - 5_000);
});

test("yer oynarken 30 saniyede bir yazılır; hiç oynamadan kapatılan filmin yeri yazılmaz", async () => {
  film.open(URL, 20 * MIN);
  film.close();
  expect(places).toEqual([]);
  plays();
  await runs(91);
  expect(places.map(([ms]) => Math.floor(ms / 1_000))).toEqual([30, 60, 90]);
  film.close();
  expect(places).toHaveLength(4);
});

test("ses izi olmayan film söylenir", () => {
  av.tracks = ["VIDEO", "TEXT"];
  plays();
  expect(last()).toMatchObject({ silent: true });
});

test("altyazı seçilmeden iletilmez; seçilince satırlarıyla gelir, süresi dolunca ve resim türünde silinir", async () => {
  plays();
  const say = (text: string, ms = 2_000, type = "0") => av.listener!.onsubtitlechange(String(ms), text, type);
  say("Gizli");
  expect(texts).toEqual([]);
  film.select(film.tracks().find(({ type }) => type === "TEXT"));
  say("<i>Merhaba</i><br>dünya");
  expect(texts).toEqual(["Merhaba\ndünya"]);
  film.toggle();
  await quiet(10); // duraklamışken yazı durur
  expect(texts).toHaveLength(1);
  film.toggle();
  await runs(3);
  expect(texts).toEqual(["Merhaba\ndünya", ""]);
  say("İkinci");
  say("resim", 2_000, "1");
  expect(texts.slice(2)).toEqual(["İkinci", ""]);
  say("Üçüncü");
  film.seekBy(10_000);
  expect(texts.at(-1)).toBe("");
  await quiet(0.4);
  av.sought();
  say("Dördüncü");
  film.select(undefined);
  expect(texts.at(-1)).toBe("");
  say("Beşinci");
  expect(texts.at(-1)).toBe("");
});

test("seçili ses izi bilinir; zaten çalan iz yeniden seçilmez", () => {
  av.current = { AUDIO: 2 };
  plays();
  const [english, turkish] = film.tracks();
  expect([film.chosen("AUDIO")?.index, film.chosen("TEXT")]).toEqual([2, undefined]);
  expect(since(() => film.select(turkish))).toEqual([]);
  expect(since(() => film.select(english))).toEqual(["select AUDIO 1"]);
  expect(film.chosen("AUDIO")?.index).toBe(1);
});

test("kapalı filmi yeniden kapatmak bir şey bildirmez, eski yerini bir daha yazmaz", async () => {
  plays(10 * MIN);
  await runs(3);
  film.close();
  const [count, kinds] = [places.length, states.length];
  film.close();
  expect([places.length, states.length]).toEqual([count, kinds]);
  // Ana Ekran'dayken kapatılan film dönünce açılmaz
  plays(10 * MIN);
  film.sleep();
  film.close();
  film.wake();
  expect([av.opened.length, av.state]).toEqual([2, "NONE"]);
});

test("kopuş ve donma bir kez bildirilir; filmin bitmesi, sarma ve kapatma bildirilmez", async () => {
  plays();
  await runs(61);
  film.seekBy(60_000);
  await quiet(0.4);
  av.sought();
  clock = film.state.kind === "playing" ? film.state.ms : 0;
  await runs(61);
  expect(troubles).toEqual([]);
  await cut();
  expect(troubles).toEqual([CUT]);
  starts(clock);
  await runs(61);
  await quiet(9);
  expect(troubles).toEqual([CUT, "STALLED"]);
  starts(TOTAL - 20_000);
  await cut("ENDED");
  expect([last()!.kind, troubles.length]).toEqual(["ended", 2]);
  film.close();
  expect(troubles.length).toBe(2);
});

test("duraklamışken kopan film de bildirilir, erken gelen bitiş kopmadır", async () => {
  plays();
  await runs(5);
  film.toggle();
  await cut();
  expect([last()!.kind, troubles]).toEqual(["playing", [CUT]]);
  film.toggle();
  starts(clock);
  await cut("ENDED");
  expect(troubles).toEqual([CUT, "ENDED"]);
});

test("teknik bilgi yalnızca oynarken vardır", () => {
  av.info = { VIDEO: '{"fourCC":"HEVC","Width":"3840","Height":"2160"}' };
  expect(film.facts()).toEqual({});
  plays();
  expect(film.facts()).toEqual({ width: 3840, height: 2160, video: "HEVC" });
  film.close();
  expect(film.facts()).toEqual({});
});
