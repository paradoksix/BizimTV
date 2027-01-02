import { expect, test } from "vitest";
import { bufferSec, shiftMin, shiftName } from "../src/screens/settings.ts";

test("tampon: ilk değer 6 saniye; listede olmayan değer de 6 sayılır", () => {
  expect([{}, { buffer: 4 }, { buffer: 15 }, { buffer: 7 }, { buffer: 0 }].map(bufferSec)).toEqual([6, 4, 15, 6, 6]);
});

test("program saati: yarım saatlik adımlar; bozuk değer kaydırmaz", () => {
  expect([{}, { shift: 60 }, { shift: -720 }, { shift: 750 }, { shift: 45 }].map(shiftMin)).toEqual([0, 60, -720, 0, 0]);
});

test("kaydırmanın yazısı", () => {
  expect([0, 60, -30, 90, -720, 30].map(shiftName)).toEqual(["Kaydırma yok", "+1 saat", "-30 dakika", "+1 saat 30 dakika", "-12 saat", "+30 dakika"]);
});
