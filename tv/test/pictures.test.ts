import { afterEach, expect, test, vi } from "vitest";
import { BadPicture, bandOf, clearPockets, colorOf, fetchPicture, initials, Pictures, sizeOf } from "../src/pictures.ts";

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

/** Sağlayıcının dikey kartı: geçişli zemin, üstte ve altta süs üçgenleri, `top`–`bottom` arasında logo. */
function card(top: number, bottom: number, extra: (x: number, y: number) => number[] | undefined = () => undefined) {
  const [width, height] = [100, 150];
  const pixels = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    const [x, y] = [i % width, Math.floor(i / width)];
    const speck = (y < 35 || y > 130) && (x * 7 + y * 3) % 23 < 4 && x > 50;
    const ink = y >= top && y < bottom && x >= 8 && x < 92 && x % 14 < 9;
    pixels.set(extra(x, y) ?? (ink ? [214, 20, 40, 255] : speck ? [235, 235, 245, 255] : [150 + y / 3, 140 + y / 3, 190, 255]), i * 4);
  }
  return bandOf(pixels, width, height, 108 / 62);
}

test("dikey kartta logonun bandı bulunur; süs üçgenleri onu kaydırmaz", () => {
  // Banttan yüksek logo kesilmez: bölüm büyür, logo ortasında kalır
  for (const [top, bottom] of [[49, 100], [38, 104]] as const) {
    const tall = card(top, bottom)!;
    expect(tall.height).toBeGreaterThan(57);
    expect(tall.height).toBeLessThan(bottom - top + 20);
    expect([tall.y <= top - 3, tall.y + tall.height >= bottom + 3]).toEqual([true, true]);
  }
  // Yazının üstündeki dolu şekil (daire) de ölçülür
  const disc = card(75, 100, (x, y) => ((x - 50) ** 2 + (y - 52) ** 2 < 400 ? [230, 120, 30, 255] : undefined))!;
  expect([disc.y <= 34, disc.y + disc.height >= 102]).toEqual([true, true]);
  // Logonun altındaki küçük etiket de içeridedir
  const label = card(50, 78, (x, y) => (y >= 86 && y < 97 && x >= 60 && x < 80 && x % 7 < 4 ? [255, 255, 255, 255] : undefined))!;
  expect([label.y <= 47, label.y + label.height >= 99]).toEqual([true, true]);
  for (const [top, bottom] of [[60, 88], [50, 80], [75, 105]] as const) {
    const band = card(top, bottom)!;
    expect(band).toMatchObject({ x: 0, width: 100, height: 57 });
    expect(band.y).toBeLessThanOrEqual(top - 5);
    expect(band.y + band.height).toBeGreaterThanOrEqual(bottom + 5);
  }
});

test("bant resmin dışına taşmaz; saydam ya da yatay resimde bant yoktur", () => {
  const low = card(118, 150)!;
  expect(low.y + low.height).toBeLessThanOrEqual(150);
  expect(card(60, 88, (x) => (x < 3 ? [0, 0, 0, 0] : undefined))).toBeUndefined();
  expect(bandOf(new Uint8ClampedArray(120 * 100 * 4).fill(255), 120, 100, 108 / 62)).toBeUndefined();
  // Tek renk kartın ortası alınır
  expect(bandOf(new Uint8ClampedArray(100 * 150 * 4).fill(255), 100, 150, 108 / 62)).toEqual({ x: 0, y: 46, width: 100, height: 57 });
});

test("harfin içinde kalan geçişli zemin de silinir, zeminden ayrı renk kalır", () => {
  // Soldan sağa koyulaşan zemin; 10–30 arası harf, içinde 15–20 arası zemin, 22–26 arası beyaz
  const [width, height] = [40, 3];
  const source = new Uint8ClampedArray(width * height * 4);
  const pixels = new Uint8ClampedArray(width * height * 4);
  const kind = (x: number) => (x < 10 || x >= 30 ? "zemin" : x >= 15 && x < 20 ? "ic" : x >= 22 && x < 26 ? "beyaz" : "harf");
  for (let i = 0; i < width * height; i++) {
    const x = i % width;
    const shade = 200 - x * 3;
    const colour = { zemin: [shade, shade, 220], ic: [shade, shade, 220], beyaz: [255, 255, 255], harf: [214, 20, 40] }[kind(x)];
    source.set([...colour, 255], i * 4);
    pixels.set([...colour, kind(x) === "zemin" ? 0 : 255], i * 4);
  }
  clearPockets(source, pixels, width, height);
  const kept = new Set(Array.from({ length: width }, (_, x) => x).filter((x) => pixels[(width + x) * 4 + 3] === 255).map(kind));
  expect([...kept].sort()).toEqual(["beyaz", "harf"]);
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
    getContext = () => ({ drawImage: () => {}, putImageData: () => {}, getImageData: (_x: number, _y: number, width: number, height: number) => ({ data: new Uint8ClampedArray(width * height * 4) }) });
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
