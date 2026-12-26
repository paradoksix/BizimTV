import { expect, test } from "vitest";
import { DEFAULT_SETTINGS, readSettings } from "../../src/core/settings.ts";

test("geçerli ayarlar okunur, fazlası atılır", () => {
  expect(readSettings({ order: "ts", guideShiftMin: -90, baska: 1 })).toEqual({ order: "ts", guideShiftMin: -90 });
  expect(readSettings({ order: "hls", guideShiftMin: 720 })).toEqual({ order: "hls", guideShiftMin: 720 });
  expect(readSettings({ order: "hls", guideShiftMin: 0, fileSubtitles: true })).toEqual({ order: "hls", guideShiftMin: 0, fileSubtitles: true });
  expect(readSettings({ order: "hls", guideShiftMin: 0, fileSubtitles: false })).toEqual({ order: "hls", guideShiftMin: 0 });
  expect(readSettings(DEFAULT_SETTINGS)).toEqual({ order: "hls", guideShiftMin: 0 });
});

test.each<[string, unknown]>([
  ["biçim bilinmiyor", { order: "rtmp", guideShiftMin: 0 }],
  ["biçim yok", { guideShiftMin: 0 }],
  ["30'un katı değil", { order: "hls", guideShiftMin: 45 }],
  ["çok ileri", { order: "hls", guideShiftMin: 750 }],
  ["çok geri", { order: "hls", guideShiftMin: -750 }],
  ["metin", { order: "hls", guideShiftMin: "60" }],
  ["sayı değil", { order: "hls", guideShiftMin: Number.NaN }],
  ["kaydırma yok", { order: "hls" }],
  ["boş", null],
  ["dizi", []],
])("geçersiz ayar: %s", (_, input) => {
  expect(readSettings(input)).toBeUndefined();
});
