import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { playerText } from "../src/messages.ts";
import { Player, type PlayerState } from "../src/player.ts";
import { FakeAvPlay } from "./fake-avplay.ts";

let av: FakeAvPlay;
let states: PlayerState[];
let player: Player;
beforeEach(() => {
  vi.useFakeTimers();
  av = new FakeAvPlay();
  states = [];
  player = new Player(av, (state) => states.push(state));
});
afterEach(() => void vi.useRealTimers());
const last = () => states.at(-1);
const playing = (...urls: string[]) => {
  player.open(urls);
  av.ready();
  av.time(500);
};

test("açılış sırası; süre ilerleyince oynuyor sayılır", () => {
  player.open(["a"]);
  expect(av.log).toEqual(["open a", "PLAYER_BUFFER_FOR_PLAY 4", "PLAYER_BUFFER_FOR_RESUME 4", "setListener", "rect 0 0 1920 1080", "PLAYER_DISPLAY_MODE_AUTO_ASPECT_RATIO", "prepareAsync"]);
  expect(states).toEqual([{ kind: "opening" }]);
  av.ready();
  expect(av.log.at(-1)).toBe("play");
  av.time(0);
  expect(last()).toEqual({ kind: "opening" });
  av.time(500);
  av.time(1_000);
  expect(states).toEqual([{ kind: "opening" }, { kind: "playing", index: 0, silent: false }]);
});

test("tampon açılışta seçilir; ilerleyen süre bildirilir", () => {
  const times: number[] = [];
  player = new Player(av, (state) => states.push(state), (ms) => times.push(ms));
  player.open(["a"], { bufferSec: 6 });
  expect(av.log.filter((line) => line.startsWith("PLAYER_BUFFER"))).toEqual(["PLAYER_BUFFER_FOR_PLAY 6", "PLAYER_BUFFER_FOR_RESUME 6"]);
  av.ready();
  for (const ms of [0, 500, 900, 900]) av.time(ms);
  const old = av.listener!;
  player.close();
  old.oncurrentplaytime(1_400);
  expect(times).toEqual([500, 900, 900]);
});

test("yeni yayın, eskisi tam kapanınca açılır", () => {
  playing("a");
  player.open(["b"]);
  expect(av.log.slice(av.log.indexOf("stop"))).toEqual(["stop", "close", "open b", "PLAYER_BUFFER_FOR_PLAY 4", "PLAYER_BUFFER_FOR_RESUME 4", "setListener", "rect 0 0 1920 1080", "PLAYER_DISPLAY_MODE_AUTO_ASPECT_RATIO", "prepareAsync"]);
});

test("art arda açılışta yalnızca sonuncusu oynar", () => {
  for (const url of ["a", "b", "c"]) player.open([url]);
  av.ready();
  av.time(500);
  expect([av.opened.at(-1), av.log.filter((line) => line === "play").length, last()]).toEqual(["c", 1, { kind: "playing", index: 0, silent: false }]);
});

test("açılırken vazgeçilince geç gelen yanıt yayını başlatmaz", () => {
  player.open(["a"]);
  player.close();
  expect([last(), av.state]).toEqual([{ kind: "idle" }, "NONE"]);
  av.ready();
  expect([av.log.includes("play"), av.state, last()]).toEqual([false, "NONE", { kind: "idle" }]);
});

test("TV hazırlanırken kapatmayı dinlemezse hazır olunca kapatılır, bağlantı açık kalmaz", () => {
  av.stubborn = true;
  player.open(["a"]);
  player.close();
  expect(av.state).toBe("IDLE");
  av.ready();
  expect([av.log.includes("play"), av.state]).toEqual([false, "NONE"]);
});

test("TV kapatmayı dinlemezse yeni kanal eskisi kapanınca açılır", async () => {
  av.stubborn = true;
  player.open(["a"]);
  player.open(["b"]);
  expect(av.opened).toEqual(["a"]);
  av.ready();
  expect(av.opened).toEqual(["a", "b"]);
  // Yanıt hiç gelmezse de beklemede kalınmaz
  player.open(["c"]);
  av.stubborn = false;
  await vi.advanceTimersByTimeAsync(500);
  expect(av.opened).toEqual(["a", "b", "c"]);
});

test("ilk adres açılmazsa ikincisi denenir", () => {
  player.open(["a", "b"]);
  av.refuse("InvalidAccessError");
  expect([av.opened, last()]).toEqual([["a", "b"], { kind: "opening" }]);
  av.ready();
  av.time(500);
  expect(last()).toEqual({ kind: "playing", index: 1, silent: false });
});

test("geç yanıt veren ilk adres atlanınca sıra ikincidedir", async () => {
  av.stubborn = true;
  player.open(["a", "b"]);
  await vi.advanceTimersByTimeAsync(20_000);
  av.ready();
  expect(av.opened).toEqual(["a", "b"]);
});

test("hiçbiri açılmazsa son hatanın kodu kalır, yayın kapanır", () => {
  player.open(["a", "b"]);
  av.refuse("InvalidAccessError");
  av.ready();
  av.listener!.onerror("PLAYER_ERROR_NOT_SUPPORTED_FORMAT");
  expect([states, av.state]).toEqual([[{ kind: "opening" }, { kind: "failed", code: "PLAYER_ERROR_NOT_SUPPORTED_FORMAT" }], "NONE"]);
});

test("20 saniyede başlamayan yayın beklenmez", async () => {
  player.open(["a", "b"]);
  await vi.advanceTimersByTimeAsync(20_000);
  expect(av.opened).toEqual(["a", "b"]);
  av.ready();
  await vi.advanceTimersByTimeAsync(20_000);
  expect([last(), av.state]).toEqual([{ kind: "failed", code: "TIMEOUT" }, "NONE"]);
});

test.each([
  ["hata", () => av.listener!.onerror("PLAYER_ERROR_CONNECTION_FAILED"), "PLAYER_ERROR_CONNECTION_FAILED"],
  ["yayın bitti", () => av.listener!.onstreamcompleted(), "ENDED"],
])("oynarken kesilince adres değişmez: %s", (_, cut, code) => {
  playing("a", "b");
  cut();
  expect([av.opened, last(), av.state]).toEqual([["a"], { kind: "failed", code }, "NONE"]);
});

test("eski yayının geç olayları yenisini etkilemez", () => {
  playing("a");
  const old = av.listener!;
  player.open(["b"]);
  old.onerror("PLAYER_ERROR_CONNECTION_FAILED");
  old.onstreamcompleted();
  old.oncurrentplaytime(900);
  expect([last(), av.opened]).toEqual([{ kind: "opening" }, ["a", "b"]]);
});

test("ses izi olmayan yayın söylenir", () => {
  av.tracks = ["VIDEO"];
  playing("a");
  expect(last()).toEqual({ kind: "playing", index: 0, silent: true });
});

test("görüntü biçimi oynarken hemen, sonraki yayınlarda açılırken uygulanır", () => {
  const modes = () => av.log.filter((line) => line.startsWith("PLAYER_DISPLAY_MODE"));
  player.shape("fit"); // yayın yokken saklanır
  expect(modes()).toEqual([]);
  playing("a");
  player.shape("fill");
  player.open(["b"]);
  player.shape("auto");
  expect(modes()).toEqual(["PLAYER_DISPLAY_MODE_LETTER_BOX", "PLAYER_DISPLAY_MODE_FULL_SCREEN", "PLAYER_DISPLAY_MODE_FULL_SCREEN", "PLAYER_DISPLAY_MODE_AUTO_ASPECT_RATIO"]);
  av.fixedShape = true;
  expect(() => player.shape("fit")).not.toThrow();
});

test("görüntü oranı seçilemezse yayın yine açılır", () => {
  av.fixedShape = true;
  playing("a");
  expect(last()).toEqual({ kind: "playing", index: 0, silent: false });
});

test("adresi olmayan kanal açılmaz", () => {
  player.open([]);
  expect([last(), av.log]).toEqual([{ kind: "failed", code: "NO_ADDRESS" }, []]);
});

test("hiçbir durum adres ya da iletinin metnini taşımaz", () => {
  player.open(["http://panel.example:8080/live/kullanici/parola/1.ts"]);
  av.refuse("InvalidAccessError");
  player.open(["a"]);
  av.listener!.onerror("http://panel.example:8080/live/kullanici/parola/1.ts");
  expect(JSON.stringify(states)).not.toMatch(/panel|kullanici|parola/);
  expect(last()).toEqual({ kind: "failed", code: "UNKNOWN" });
});

test("hata metinleri", () => {
  const unsure = "Bu yayın açılamadı. Bağlantı sorunu ya da TV’nin desteklemediği bir görüntü olabilir.";
  for (const code of ["InvalidAccessError", "PLAYER_ERROR_NOT_SUPPORTED_FILE", "PLAYER_ERROR_NOT_SUPPORTED_FORMAT"]) expect(playerText(code, true)).toBe(unsure);
  for (const code of ["PLAYER_ERROR_CONNECTION_FAILED", "ENDED"]) {
    expect(playerText(code, false)).toBe("Yayın kesildi.");
    expect(playerText(code, true)).toBe("Yayın kesildi. Hesap başka bir cihazda açılmış olabilir.");
  }
  expect(playerText("TIMEOUT", true)).toBe("Kanal açılmıyor.");
});

test("iki oynatıcı tek TV'yi paylaşır: eskisinin geç yanıtı yenisinin yayınını kapatmaz", async () => {
  const other = new Player(av, () => {});
  player.open(["kanal"]);
  const late = av.lateAnswer();
  player.close();
  other.open(["film"]);
  late();
  expect([av.opened, av.state]).toEqual([["kanal", "film"], "IDLE"]);
  av.ready();
  expect(av.state).toBe("PLAYING");
  player.close(); // artık onun değil
  expect(av.state).toBe("PLAYING");
});

test("iki oynatıcı: TV eskisini kapatmayı dinlemezse yenisi bekler, sonra yalnızca yenisi açılır", async () => {
  const other = new Player(av, () => {});
  av.stubborn = true;
  player.open(["kanal"]);
  player.close();
  other.open(["film"]);
  expect(av.opened).toEqual(["kanal"]);
  av.stubborn = false;
  await vi.advanceTimersByTimeAsync(5_000);
  expect([av.opened, av.state, av.log.filter((line) => line === "close").length]).toEqual([["kanal", "film"], "IDLE", 1]);
});
