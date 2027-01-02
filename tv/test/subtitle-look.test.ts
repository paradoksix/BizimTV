import { expect, test } from "vitest";
import { lookChoices, lookStyle } from "../src/screens/subtitle-look.ts";
import type { SubtitleLook } from "../src/types.ts";

/** Satırın değerini istenen kadar değiştirir. */
function tuned(label: string, steps: number, look: SubtitleLook = {}): SubtitleLook {
  for (let i = 0; i < Math.abs(steps); i++) {
    lookChoices(look, (next) => (look = next)).find((row) => row.label === label)!.change!(steps > 0 ? 1 : -1);
  }
  return look;
}
const value = (label: string, look: SubtitleLook) => lookChoices(look, () => {}).find((row) => row.label === label)!.value;

test("ilk görünüm: beyaz, gölgeli, zeminsiz, altta", () => {
  const { box, ground, text } = lookStyle();
  expect([box.fontSize, box.textAlign, ground.backgroundColor, text.color, text.opacity]).toEqual(["44px", "center", "rgb(0 0 0 / 0)", "#ffffff", "1"]);
  expect(text.textShadow).toContain("#000000");
});

test("her satır değiştirilebilir ve değeri görünür", () => {
  const rows = lookChoices({}, () => {});
  expect(rows.map(({ label }) => label)).toEqual([
    "Boyut", "Yazı tipi", "Kalınlık", "Renk", "Opaklık", "Kenar", "Kenar rengi", "Zemin rengi", "Zemin opaklığı", "Yükseklik", "Hizalama", "Satır aralığı", "Harf aralığı", "İlk görünüme dön",
  ]);
  // Opaklık en yüksekten başlar, yalnızca azalır
  for (const { label, change } of rows) if (change) expect(value(label, tuned(label, label === "Opaklık" ? -1 : 1))).not.toBe(value(label, {}));
});

test("sayılar uçta durur, adlar başa döner", () => {
  expect([value("Boyut", {}), value("Boyut", tuned("Boyut", 1)), value("Boyut", tuned("Boyut", 99)), value("Boyut", tuned("Boyut", -99))]).toEqual(["%100", "%110", "%300", "%50"]);
  expect(value("Zemin opaklığı", tuned("Zemin opaklığı", -1))).toBe("%0");
  expect(value("Renk", tuned("Renk", -1))).not.toBe("Beyaz");
  expect(lookStyle(tuned("Boyut", 99)).box.fontSize).toBe("132px");
});

test("değişen değer ötekileri bozmaz; ilk görünüme dönülür", () => {
  const look = tuned("Zemin opaklığı", 6, tuned("Renk", 2, tuned("Boyut", 3)));
  expect([value("Boyut", look), value("Zemin opaklığı", look), value("Renk", look) === "Beyaz"]).toEqual(["%130", "%60", false]);
  let after: SubtitleLook | undefined = look;
  lookChoices(look, (next) => (after = next)).at(-1)!.act!();
  expect(lookStyle(after)).toEqual(lookStyle());
});

test("kenarlık harfin çevresini sarar ve boyla büyür; kapatılınca iz kalmaz", () => {
  const outline = lookStyle({ edge: "outline", edgeColor: "red" }).text.textShadow;
  expect(outline.split("#").length - 1).toBeGreaterThanOrEqual(8);
  // Ölçüler yazının boyuna göredir
  expect(outline).toMatch(/em/);
  expect(outline).not.toMatch(/px/);
  expect(lookStyle({ edge: "thick", edgeColor: "red" }).text.textShadow).not.toBe(outline);
  expect(lookStyle({ edge: "none" }).text.textShadow).toBe("none");
});

test("yükseklik: %0 en alt, %100 en üst; yazı ekrandan taşmaz", () => {
  expect([lookStyle({ height: 0 }).box, lookStyle({ height: 100 }).box]).toMatchObject([{ bottom: "24px", lift: "0%" }, { bottom: "1056px", lift: "100%" }]);
});

test("eski ya da bozuk kayıt ilk görünüme döner", () => {
  const broken = { size: "large", color: "<b>", ground: "shade", place: "middle", height: -5, groundOpacity: 900, weight: null, font: "url(x)" } as unknown as SubtitleLook;
  expect(lookStyle(broken)).toEqual(lookStyle());
});
