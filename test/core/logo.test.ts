import { expect, test } from "vitest";
import { cutOut } from "../../public/logo.js";

type Colour = number[];
const W = 80, H = 120;
const WHITE = [255, 255, 255], RED = [200, 20, 40], YELLOW = [255, 209, 92], BLACK = [10, 10, 10], CLEAR = [0, 0, 0, 0];
const draw = (at: (x: number, y: number) => Colour) => new Uint8ClampedArray(Array.from({ length: W * H }, (_, i) => {
  const [r, g, b, a = 255] = at(i % W, Math.floor(i / W));
  return [r!, g!, b!, a];
}).flat());
const inLogo = (x: number, y: number) => x >= 20 && x < 60 && y >= 50 && y < 70;
const cut = (at: (x: number, y: number) => Colour) => cutOut(draw(at), W, H);
const alpha = (px: Uint8ClampedArray, x: number, y: number) => px[(y * W + x) * 4 + 3];
const LOGO_BOX = { x: 20, y: 50, width: 40, height: 20 };

test("düz zeminli dikey afişten yalnızca logo kalır", () => {
  const done = cut((x, y) => (inLogo(x, y) ? YELLOW : RED))!;
  expect(done.box).toEqual(LOGO_BOX);
  expect([alpha(done.pixels, 2, 2), alpha(done.pixels, 40, 60)]).toEqual([0, 255]);
});

test("renk geçişli zemin, köşeleri yuvarlak kart ve ince çerçeve silinir", () => {
  expect(cut((x, y) => (inLogo(x, y) ? YELLOW : [20 + y, 30, 200 - y]))!.box).toEqual(LOGO_BOX);
  const corner = (x: number, y: number) => Math.min(x, W - 1 - x) + Math.min(y, H - 1 - y) < 8;
  expect(cut((x, y) => (corner(x, y) ? CLEAR : inLogo(x, y) ? YELLOW : RED))!.box).toEqual(LOGO_BOX);
  const frame = (x: number, y: number) => x < 1 || y < 1 || x >= W - 1 || y >= H - 1;
  expect(cut((x, y) => (frame(x, y) ? [90, 90, 90] : inLogo(x, y) ? RED : WHITE))!.box).toEqual(LOGO_BOX);
});

test("harfin içindeki zemin de silinir, kenarda zemin rengi kalmaz", () => {
  const hole = (x: number, y: number) => x >= 35 && x < 45 && y >= 55 && y < 65;
  const edge = (x: number, y: number) => inLogo(x, y) && (x === 20 || x === 59);
  const done = cut((x, y) => (hole(x, y) ? WHITE : edge(x, y) ? [228, 138, 148] : inLogo(x, y) ? RED : WHITE))!;
  expect(alpha(done.pixels, 40, 60)).toBe(0);
  const at = (60 * W + 20) * 4;
  expect([...done.pixels.slice(at, at + 3)]).toEqual(RED);
  expect(done.pixels[at + 3]).toBeGreaterThan(80);
  expect(done.pixels[at + 3]).toBeLessThan(180);
});

test("zaten saydam logonun rengine dokunulmaz, boşluğu kırpılır", () => {
  const round = (x: number, y: number) => (x - 40) ** 2 + (y - 60) ** 2 < 400;
  const done = cut((x, y) => (round(x, y) ? RED : CLEAR))!;
  expect(done.box).toEqual({ x: 21, y: 41, width: 39, height: 39 });
  expect(alpha(done.pixels, 40, 60)).toBe(255);
});

test("zemin üstündeki koyu yazı açılır, renkli şeklin içindeki koyu yazı ve kontur kalır", () => {
  const colour = (px: Uint8ClampedArray, x: number, y: number) => [...px.slice((y * W + x) * 4, (y * W + x) * 4 + 3)];
  const icon = (x: number, y: number) => x >= 20 && x < 60 && y >= 20 && y < 45;
  const mixed = cut((x, y) => (icon(x, y) ? RED : inLogo(x, y) ? [10, 10, 40] : WHITE))!.pixels;
  expect([colour(mixed, 40, 30), colour(mixed, 40, 60)]).toEqual([RED, [215, 215, 245]]);
  const inner = (x: number, y: number) => x >= 30 && x < 50 && y >= 55 && y < 65;
  expect(colour(cut((x, y) => (inner(x, y) ? BLACK : inLogo(x, y) ? YELLOW : WHITE))!.pixels, 40, 60)).toEqual(BLACK);
  const outlined = cut((x, y) => (x >= 23 && x < 57 && y >= 53 && y < 67 ? YELLOW : inLogo(x, y) ? BLACK : RED))!.pixels;
  expect(colour(outlined, 21, 60)).toEqual(BLACK);
});

test("zemini ayrılamayan görsel ve boş görsel olduğu gibi kalır", () => {
  expect(cut((x, y) => [(x * 97 + y * 57) % 256, (x * 31 + y * 131) % 256, (x * 71 + y * 17) % 256])).toBeUndefined();
  expect(cut(() => RED)).toBeUndefined();
  expect(cut(() => CLEAR)).toBeUndefined();
});
