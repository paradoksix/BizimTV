import { afterEach, expect, test, vi } from "vitest";
import { BadPicture, colorOf, contentBox, fetchPicture, initials, Pictures, sizeOf } from "../src/pictures.ts";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

/** İndirmeleri elle bitirilen kaynak. */
function source() {
  const open = new Map<string, { done: (picture: string) => void; fail: (error: Error) => void }>();
  const asked: string[] = [];
  const dropped: string[] = [];
  const pictures = new Pictures<string>(
    (url) => new Promise((resolve, reject) => {
      asked.push(url);
      open.set(url, { done: resolve, fail: reject });
    }),
    (picture) => void dropped.push(picture),
  );
  const finish = async (url: string, error?: Error) => {
    const { done, fail } = open.get(url)!;
    open.delete(url);
    if (error) fail(error);
    else done(`resim ${url}`);
    for (let i = 0; i < 5; i++) await Promise.resolve();
  };
  return { pictures, asked, dropped, open, finish, want: (url: string, width = 92) => pictures.want(url, width, 62) };
}

test("aynı anda en çok dört indirme, sıra bozulmaz", async () => {
  const { want, open, asked, finish } = source();
  const all = Array.from({ length: 6 }, (_, i) => want(String(i)));
  expect([...open.keys()]).toEqual(["0", "1", "2", "3"]);
  await finish("1");
  expect(asked).toEqual(["0", "1", "2", "3", "4"]);
  for (const url of ["0", "2", "3", "4", "5"]) await finish(url);
  expect(await Promise.all(all)).toEqual(Array.from({ length: 6 }, (_, i) => `resim ${i}`));
});

test("aynı resim bir kez indirilir, başka boyu ayrıdır", async () => {
  const { want, asked, finish } = source();
  const both = [want("a"), want("a")];
  await finish("a");
  expect([await Promise.all(both), await want("a"), asked]).toEqual([["resim a", "resim a"], "resim a", ["a"]]);
  void want("a", 460);
  expect(asked).toEqual(["a", "a"]);
});

test("bozuk resim yeniden indirilmez, ağ hatasında yarım dakika sonra yeniden denenir", async () => {
  vi.useFakeTimers();
  const { want, asked, finish } = source();
  const [bad, lost] = [want("bozuk"), want("kopuk")];
  await finish("bozuk", new BadPicture("bicim"));
  await finish("kopuk", new TypeError("ağ yok"));
  expect([await bad, await lost, await want("bozuk"), await want("kopuk"), asked]).toEqual([undefined, undefined, undefined, undefined, ["bozuk", "kopuk"]]);
  vi.advanceTimersByTime(30_000);
  expect(await want("bozuk")).toBeUndefined();
  const again = want("kopuk");
  await finish("kopuk");
  expect([await again, asked]).toEqual(["resim kopuk", ["bozuk", "kopuk", "kopuk"]]);
});

const be = (value: number, length: number) => Array.from({ length }, (_, i) => (value >>> ((length - 1 - i) * 8)) & 255);
const le = (value: number, length: number) => be(value, length).reverse();
const ascii = (text: string) => [...text].map((char) => char.charCodeAt(0));
const png = (width: number, height: number) => new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, ...ascii("IHDR"), ...be(width, 4), ...be(height, 4), 8, 6, 0, 0, 0]);

test("resmin boyu açılmadan başlığından okunur", () => {
  expect(sizeOf(png(8000, 6000))).toEqual({ width: 8000, height: 6000 });
  // GIF'te ilk kare ekrandan büyük olabilir; tarayıcı resmi kareye göre açar.
  const gif = (width: number, height: number) => new Uint8Array([
    ...ascii("GIF89a"), ...le(300, 2), ...le(200, 2), 0x80, 0, 0, ...Array<number>(6).fill(9), 0x21, 0xf9, 4, 0, 0, 0, 0, 0, 0x2c, ...le(10, 2), ...le(20, 2), ...le(width, 2), ...le(height, 2), 0,
  ]);
  expect(sizeOf(gif(50, 60))).toEqual({ width: 300, height: 200 });
  expect(sizeOf(gif(10_000, 9_000))).toEqual({ width: 10_010, height: 9_020 });
  expect(sizeOf(new Uint8Array([...ascii("GIF89a"), ...le(300, 2), ...le(200, 2), 0, 0, 0]))).toBeUndefined();
  // Boyu olmayan işaret, sahte bir başlığa atlatmak için kullanılabilir.
  for (const marker of [0x00, 0x01, 0xd0, 0xd8, 0xd9]) {
    const fake = [0xff, 0xd8, 0xff, marker, 0xff, 0xe0, ...be(20, 2), 0xff, 0xc0, ...be(17, 2), 8, ...be(16, 2), ...be(16, 2), 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    expect(sizeOf(new Uint8Array(fake))).toBeUndefined();
  }
  const jpeg = [0xff, 0xd8, 0xff, 0xe0, ...be(4, 2), 0, 0, 0xff, 0xc4, ...be(3, 2), 0, 0xff, 0xff, 0xc2, ...be(17, 2), 8, ...be(900, 2), ...be(600, 2), 3];
  expect(sizeOf(new Uint8Array(jpeg))).toEqual({ width: 600, height: 900 });
  const webp = (kind: string, ...body: number[]) => new Uint8Array([...ascii("RIFF"), 0, 0, 0, 0, ...ascii("WEBP"), ...ascii(kind), 0, 0, 0, 0, ...body, 0, 0]);
  expect(sizeOf(webp("VP8X", 0, 0, 0, 0, ...le(4999, 3), ...le(2999, 3)))).toEqual({ width: 5000, height: 3000 });
  expect(sizeOf(webp("VP8 ", 0, 0, 0, 0x9d, 0x01, 0x2a, ...le(640, 2), ...le(360, 2)))).toEqual({ width: 640, height: 360 });
  expect(sizeOf(webp("VP8L", 0x2f, ...le((99 << 0) | (49 << 14), 4)))).toEqual({ width: 100, height: 50 });
  for (const other of ["<svg width='9999'/>", "", "GIF8"]) expect(sizeOf(new Uint8Array(ascii(other)))).toBeUndefined();
});

type Color = [number, number, number, number];
const WHITE: Color = [255, 255, 255, 255];
const RED: Color = [200, 20, 40, 255];
const CLEAR: Color = [0, 0, 0, 0];
/** `at` her noktanın rengini verir. */
function paint(width: number, height: number, at: (x: number, y: number) => Color) {
  const pixels = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) pixels.set(at(x, y), (y * width + x) * 4);
  return contentBox(pixels, width, height);
}
const inside = (x: number, y: number) => x >= 20 && x < 70 && y >= 60 && y < 110;

test("kırpma: dikey beyaz kartın ortasındaki şekil, %6 payla", () => {
  expect(paint(100, 200, (x, y) => (inside(x, y) ? RED : WHITE))).toEqual({ x: 17, y: 57, width: 56, height: 56, back: "rgb(255 255 255)" });
});

test("kırpma: saydam kenarda zemin rengi yoktur", () => {
  expect(paint(100, 200, (x, y) => (inside(x, y) ? RED : CLEAR))).toEqual({ x: 17, y: 57, width: 56, height: 56 });
});

test("kırpma: pay resmin dışına taşmaz", () => {
  expect(paint(100, 100, (x, y) => (x >= 1 && x < 99 && y >= 1 && y < 99 ? RED : WHITE))).toEqual({ x: 0, y: 0, width: 100, height: 100, back: "rgb(255 255 255)" });
});

test("kırpma: fotoğrafın ve tek renk resmin tamamı kalır", () => {
  const whole = { x: 0, y: 0, width: 100, height: 60 };
  expect(paint(100, 60, (x, y) => [x * 2, y * 3, 90, 255])).toEqual(whole);
  expect(paint(100, 60, () => RED)).toEqual(whole);
  expect(paint(100, 60, () => CLEAR)).toEqual(whole);
  // Yalnızca bazı köşeleri saydam
  expect(paint(100, 60, (x, y) => (x < 5 && y < 5 ? CLEAR : inside(x, y) ? RED : WHITE))).toEqual(whole);
});

test("kırpma: zemindeki sıkıştırma izleri zemin sayılır", () => {
  const noisy = (x: number, y: number): Color => { const off = (x * 7 + y * 13) % 13; return [255 - off, 255 - off, 255 - off, 255]; };
  const box = paint(100, 200, (x, y) => (inside(x, y) ? RED : x + y === 0 ? WHITE : noisy(x, y)));
  expect(box).toMatchObject({ x: 17, y: 57, width: 56, height: 56 });
});

test("baş harfler", () => {
  const made = Object.fromEntries(["TRT 1", "HD KARADENİZ", "A HABER", "24 TV", "izmir tv", "TR: KANAL D", "FHD | Spor", "HD", "<b>", "***", ""].map((name) => [name, initials(name)]));
  expect(made).toEqual({
    "TRT 1": "TRT", "HD KARADENİZ": "KAR", "A HABER": "A H", "24 TV": "24", "izmir tv": "İZM", "TR: KANAL D": "KAN", "FHD | Spor": "SPO", HD: "HD", "<b>": "B", "***": "*", "": "",
  });
});

test("dev resim açılmaz, büyük dosya sonuna kadar indirilmez", async () => {
  const opened = vi.fn(async () => ({ width: 10, height: 10, close: () => {} }));
  vi.stubGlobal("createImageBitmap", opened);
  vi.stubGlobal("OffscreenCanvas", class {
    getContext = () => ({ drawImage: () => {}, getImageData: (_x: number, _y: number, width: number, height: number) => ({ data: new Uint8ClampedArray(width * height * 4) }) });
  });
  const serve = (body: BodyInit | null, init?: ResponseInit) => vi.stubGlobal("fetch", async () => new Response(body, init));
  const open = () => fetchPicture("http://panel.example/a.png", 92, 50);

  serve(png(8000, 8000));
  await expect(open()).rejects.toMatchObject({ reason: "boy" });
  serve(new Uint8Array(ascii("<html>")));
  await expect(open()).rejects.toMatchObject({ reason: "bicim" });
  serve(null, { status: 404 });
  await expect(open()).rejects.toMatchObject({ reason: "http" });
  serve(null, { status: 503 });
  await expect(open()).rejects.not.toBeInstanceOf(BadPicture);

  let sent = 0;
  serve(new ReadableStream({ pull: (controller) => (sent++, controller.enqueue(new Uint8Array(1024 * 1024))) }));
  await expect(open()).rejects.toBeInstanceOf(BadPicture);
  expect(sent).toBeLessThan(8);
  expect(opened).not.toHaveBeenCalled();

  serve(png(200, 100));
  await open();
  expect(opened).toHaveBeenCalled();
});

test("en çok 80 resim tutulur; en uzun süredir kullanılmayan bırakılır", async () => {
  const { want, asked, dropped, finish } = source();
  for (let i = 0; i < 80; i++) {
    void want(String(i));
    await finish(String(i));
  }
  await want("0");
  void want("80");
  await finish("80");
  expect(dropped).toEqual(["resim 1"]);
  void want("1");
  expect(asked.filter((url) => url === "1")).toHaveLength(2);
});

test("açılamayan resim bilinir; bekleyen ve vazgeçilen sayılmaz", async () => {
  const { pictures, want, finish } = source();
  const broken = (url: string) => pictures.isBroken(url, 92, 62);
  for (const url of ["a", "b", "c", "d", "e"]) void want(url);
  expect([broken("a"), broken("e"), broken("yok")]).toEqual([false, false, false]);
  await finish("a", new BadPicture("http"));
  await finish("b");
  pictures.cancel();
  expect([broken("a"), broken("b"), broken("e")]).toEqual([true, false, false]);
});

test("bekleyenler bırakılır, sürenler biter; sonra yeniden istenebilir", async () => {
  const { pictures, want, asked, finish } = source();
  const all = Array.from({ length: 6 }, (_, i) => want(String(i)));
  pictures.cancel();
  expect(await all[5]).toBeUndefined();
  for (const url of ["0", "1", "2", "3"]) await finish(url);
  expect(await all[0]).toBe("resim 0");
  expect(asked).toHaveLength(4);
  void want("5");
  expect(asked.at(-1)).toBe("5");
});

test("kanalın rengi adından gelir ve değişmez", () => {
  expect(colorOf("TRT 1")).toMatch(/^hsl\(\d+ 50% 24%\)$/);
  expect(colorOf("TRT 1")).toBe(colorOf("trt 1"));
  expect(new Set(["TRT 1", "Spor", "Haber", "Çocuk", "Müzik"].map(colorOf)).size).toBeGreaterThan(3);
});
