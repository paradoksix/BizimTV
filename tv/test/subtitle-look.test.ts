import { expect, test } from "vitest";
import { lookChoices, lookStyle, moved, PALETTE, placeText } from "../src/screens/subtitle-look.ts";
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
  const { box, place, ground, text } = lookStyle();
  expect(place).toEqual({ "--sol": "50%", "--alt": "5%" });
  expect([box.fontSize, box.textAlign, ground.backgroundColor, text.color, text.opacity]).toEqual(["44px", "center", "rgb(0 0 0 / 0)", "#ffffff", "1"]);
  expect(text.textShadow).toContain("#000000");
});

test("her satır değiştirilebilir ve değeri görünür", () => {
  const rows = lookChoices({}, () => {});
  expect(rows.map(({ label }) => label)).toEqual([
    "Boyut", "Yazı tipi", "Kalınlık", "Renk", "Opaklık", "Kenar", "Kenar rengi", "Zemin rengi", "Zemin opaklığı", "Konum", "Satırların hizası", "Satır aralığı", "Harf aralığı", "İlk görünüme dön",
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
  expect([value("Boyut", look), value("Zemin opaklığı", look), value("Renk", look)]).toEqual(["%130", "%60", "Krem"]);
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

test("konum: dört yöne birer birer, basılı tutunca üçer; kenarda durur", () => {
  const go = (action: "up" | "down" | "left" | "right", times: number, held = false, look: SubtitleLook = {}) => {
    for (let i = 0; i < times; i++) look = { ...look, ...moved(look, action, held) };
    return look;
  };
  expect([moved({}, "right", false), moved({}, "left", true), moved({}, "up", false), moved({}, "down", true)]).toEqual([{ side: 1, height: 5 }, { side: -3, height: 5 }, { side: 0, height: 6 }, { side: 0, height: 2 }]);
  expect([go("right", 99, true), go("left", 99, true), go("up", 99, true), go("down", 9)]).toMatchObject([{ side: 100 }, { side: -100 }, { height: 100 }, { height: 0 }]);
  // %0 en alt ve en sol, %100 en üst ve en sağ; yazı kendi boyu kadar geri çekilir, ekrandan taşmaz
  expect([lookStyle({ side: -100, height: 0 }).place, lookStyle({ side: 100, height: 100 }).place, lookStyle({ side: 12, height: 37 }).place]).toEqual([{ "--sol": "0%", "--alt": "0%" }, { "--sol": "100%", "--alt": "100%" }, { "--sol": "56%", "--alt": "37%" }]);
});

test("konumun yönü ve yüzdesi yazıyla söylenir", () => {
  const text = (side: number, height: number) => Object.values(placeText({ side, height }));
  expect([text(0, 5), text(12, 0), text(-100, 100)]).toEqual([["Ortada", "Alttan %5"], ["Sağa %12", "En altta"], ["En solda", "En üstte"]]);
  expect(value("Konum", { side: -7, height: 40 })).toBe("← %7  ↑ %40");
  expect([value("Konum", {}), value("Konum", { side: 100, height: 0 })]).toEqual(["↑ %5", "→ %100  ↑ %0"]);
});

test("eski sürümde sola ya da sağa hizalanan altyazı yerinde kalır", () => {
  expect([lookStyle({ align: "left" }).place["--sol"], lookStyle({ align: "right", height: 50 }).place["--sol"], lookStyle({ align: "left", side: 0 }).place["--sol"]]).toEqual(["0%", "100%", "50%"]);
});

test("renk tablosu 4 satır 8 sütundur; eski sürümün renkleri içindedir, adlar ve renkler yinelenmez", () => {
  expect(PALETTE.map((row) => row.length)).toEqual([8, 8, 8, 8]);
  const all = PALETTE.flat();
  for (const old of ["white", "light", "gray", "black", "yellow", "orange", "red", "pink", "purple", "navy", "blue", "cyan", "green"]) expect(all.map(({ key }) => key)).toContain(old);
  expect([new Set(all.map(({ name }) => name)).size, new Set(all.map(({ hex }) => hex)).size]).toEqual([32, 32]);
});

test("dört kalınlık her yazı tipinde ayrı görünür", () => {
  const fonts = ["vitv", "arimo", "roboto", "open", "noto", "inter", "source", "montserrat", "atkinson", "lato", "poppins", "dejavu", "serif", "mono", "sans"] as const;
  for (const font of fonts) {
    const looks = (["thin", "normal", "bold", "black"] as const).map((weight) => {
      const { box, text } = lookStyle({ font, weight });
      return `${box.fontWeight} ${text.webkitTextStroke}`;
    });
    expect(new Set(looks).size, `${font}: ${looks.join(", ")}`).toBe(4);
  }
});

test("eski ya da bozuk kayıt ilk görünüme döner", () => {
  const broken = { size: "large", color: "<b>", ground: "shade", place: "middle", height: -5, side: 900, groundOpacity: 900, weight: null, font: "url(x)" } as unknown as SubtitleLook;
  expect(lookStyle(broken)).toEqual(lookStyle());
});
