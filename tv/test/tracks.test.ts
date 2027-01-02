import { expect, test } from "vitest";
import { languageOf, preferred, subtitleText, type Track, trackName, trackNames } from "../src/tracks.ts";

const audio = (index: number, raw?: string): Track => {
  const language = languageOf(raw);
  return { type: "AUDIO", index, ...(language ? { language } : {}) };
};

test.each([["tur", "Türkçe"], ["tr", "Türkçe"], ["TUR", "Türkçe"], ["eng", "İngilizce"], ["en", "İngilizce"], ["ger", "Almanca"], ["deu", "Almanca"], ["fre", "Fransızca"], ["en-US", "İngilizce"]])("dil adı: %s → %s", (raw, name) => {
  expect(trackName(audio(1, raw), 1)).toBe(name);
});

test.each([undefined, "", "und", "mul", "zxx", "qqq", "x", "<b>", "Türkçe Dublaj", "a".repeat(500)])("dili bilinmeyen iz sırasıyla adlandırılır: %s", (raw) => {
  expect(trackName(audio(4, raw), 2)).toBe("Ses 2");
  expect(trackName({ type: "TEXT", index: 7 }, 1)).toBe("Altyazı 1");
});

test("aynı dilde iki iz ayırt edilir", () => {
  expect(trackNames([audio(1, "tr"), audio(2, "eng"), audio(3, "tur"), audio(4)])).toEqual(["Türkçe", "İngilizce", "Türkçe 2", "Ses 4"]);
});

test("tercih edilen dildeki ilk iz; yoksa hiçbiri", () => {
  const all = [audio(1, "eng"), audio(2, "tur"), audio(3, "tr"), audio(4)];
  expect([preferred(all, "tr")?.index, preferred(all, "de"), preferred(all, undefined)]).toEqual([2, undefined, undefined]);
});

test("altyazı metni: etiketler gider, satırlar kalır, uzunluğu sınırlıdır", () => {
  expect(subtitleText("<i>Merhaba</i><br>dünya")).toBe("Merhaba\ndünya");
  expect(subtitleText('{\\an8}<font color="#fff">Çığ</font><BR/>şöyle\\Nböyle')).toBe("Çığ\nşöyle\nböyle");
  expect(subtitleText("2 < 3 > 1")).toBe("2 < 3 > 1");
  expect(subtitleText("  \r\n A \r\n\r\n B ")).toBe("A\nB");
  expect(subtitleText("a".repeat(100_000)).length).toBeLessThanOrEqual(500);
});
