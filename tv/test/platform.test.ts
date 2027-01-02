import { afterEach, expect, test, vi } from "vitest";
import { samsung } from "../src/platform.ts";

afterEach(() => void vi.unstubAllGlobals());

function tv(tvinputdevice: object) {
  vi.stubGlobal("webapis", {});
  vi.stubGlobal("tizen", { tvinputdevice });
  return samsung();
}

test("yalnızca desteklenen tuşlar tek tek kaydedilir; biri hata verirse ötekiler kalır", () => {
  const asked: string[] = [];
  const platform = tv({
    getSupportedKeys: () => [{ name: "ChannelUp", code: 427 }, { name: "ColorF0Red", code: 403 }, { name: "Guide", code: 458 }, { name: "1", code: 49 }],
    registerKey: (name: string) => {
      asked.push(name);
      if (name === "Guide") throw new Error("yok");
    },
  });
  expect([...platform.keys(["ChannelUp", "Guide", "ColorF2Yellow", "1"])]).toEqual([[427, "ChannelUp"], [49, "1"]]);
  expect(asked).toEqual(["ChannelUp", "Guide", "1"]);
});

test("tuş listesi okunamazsa uygulama yön tuşlarıyla sürer", () => {
  const platform = tv({ getSupportedKeys: () => { throw new Error("yok"); } });
  expect(platform.keys(["ChannelUp"]).size).toBe(0);
});

function info(productinfo: object, systeminfo: object) {
  vi.stubGlobal("webapis", { productinfo });
  vi.stubGlobal("tizen", { systeminfo });
  return samsung();
}

test("yazılım sürümü ve boş bellek okunur", () => {
  const platform = info({ getFirmware: () => "T-DENEME-1234.5" }, { getAvailableMemory: () => 483_400_000 });
  expect([platform.firmware(), platform.freeMemoryMb()]).toEqual(["T-DENEME-1234.5", 483]);
});

const broken = (): never => { throw new Error("yok"); };
const unreadable: [string, object, object][] = [
  ["arayüz yok", {}, {}],
  ["hata veriyor", { getFirmware: broken }, { getAvailableMemory: broken }],
  ["anlamsız yanıt", { getFirmware: () => undefined }, { getAvailableMemory: () => NaN }],
  ["eksi bellek", { getFirmware: () => null }, { getAvailableMemory: () => -1 }],
];
test.each(unreadable)("okunamayan sürüm ve bellek: %s", (_, productinfo, systeminfo) => {
  const platform = info(productinfo, systeminfo);
  expect([platform.firmware(), platform.freeMemoryMb()]).toEqual(["", undefined]);
});
