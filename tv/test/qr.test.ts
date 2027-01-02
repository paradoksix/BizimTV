import jsQR from "jsqr";
import { expect, test } from "vitest";
import { qr } from "../src/qr.ts";

/** Kareyi ekrandaki gibi beyaz kenarla çizip bağımsız bir okuyucuyla okur. */
function read(modules: boolean[][]): string | undefined {
  const scale = 6;
  const size = (modules.length + 8) * scale;
  const pixels = new Uint8ClampedArray(size * size * 4).fill(255);
  modules.forEach((row, y) => row.forEach((dark, x) => {
    if (!dark) return;
    for (let i = 0; i < scale * scale; i++) {
      const at = (((y + 4) * scale + Math.floor(i / scale)) * size + (x + 4) * scale + (i % scale)) * 4;
      pixels.fill(0, at, at + 3);
    }
  }));
  return jsQR(pixels, size, size, { inversionAttempts: "dontInvert" })?.data;
}

const text = (length: number) => Array.from({ length }, (_, i) => String.fromCharCode(33 + ((i * 7) % 90))).join("");

test.each([1, 14, 15, 26, 27, 42, 43, 62, 63, 84, 85, 106])("%i baytlık metin okunur", (length) => {
  expect(read(qr(text(length)))).toBe(text(length));
});

test("sayfanın kodlu adresi okunur", () => {
  const address = "https://sunucu.example/iptv#K7M4XR2P";
  expect(read(qr(address))).toBe(address);
  expect(qr(address)).toHaveLength(29);
});

test("sığmayan metin hata verir", () => {
  expect(() => qr(text(107))).toThrow(RangeError);
});
