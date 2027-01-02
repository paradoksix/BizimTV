import { cutOut } from "../../public/logo.js";
import { fold, hash53 } from "../../src/core/text.ts";

const AT_ONCE = 4;
const KEPT = 80;
const TIMEOUT_MS = 10_000;
/** Ağ yüzünden gelmeyen resim bu kadar sonra yeniden istenebilir. */
const RETRY_MS = 30_000;
/** Logo diye verilen dev görsel TV'nin belleğini doldurmasın. Açılmış resim nokta başına 4 bayt tutar. */
const MAX_BYTES = 4 * 1024 * 1024;
const MAX_PIXELS = 2048 * 2048;
/** Afişler çoğunlukla 2.000×3.000'e, geniş görseller 4K'ya kadar gelir. */
const MAX_POSTER_PIXELS = 3840 * 2160;

/** Açılmış resim. `card`: kendi zemini olan kart; saydam logo değildir. */
export interface Picture {
  bitmap: ImageBitmap;
  card: boolean;
}

type Entry<P> = { result: Promise<P | undefined>; picture?: P; finished?: true; failedAt?: number };

/** Resmin kendisi kullanılamaz; yeniden istemek bir şeyi değiştirmez. */
export class BadPicture extends Error {
  /** http: sunucu vermedi. dosya, boy: sınırdan büyük. bicim: tanınmıyor ya da bozuk. */
  readonly reason: "http" | "dosya" | "boy" | "bicim";

  constructor(reason: BadPicture["reason"]) {
    super(reason);
    this.reason = reason;
  }
}

/** Logo ve afişler: az sayıda indirme, sınırlı bellek. Bozuk resim bir daha denenmez. */
export class Pictures<P = Picture> {
  readonly #load: (url: string, width: number, height: number) => Promise<P>;
  readonly #drop: (picture: P) => void;
  /** En son kullanılan sondadır. */
  readonly #known = new Map<string, Entry<P>>();
  #waiting: { key: string; start(): void; skip(): void }[] = [];
  #running = 0;

  constructor(load: (url: string, width: number, height: number) => Promise<P>, drop: (picture: P) => void) {
    this.#load = load;
    this.#drop = drop;
  }

  /** Resmi en çok verilen boyda verir; açılamazsa ya da vazgeçilirse `undefined`. */
  want(url: string, width: number, height: number): Promise<P | undefined> {
    const key = `${width}x${height} ${url}`;
    const known = this.#known.get(key);
    this.#known.delete(key);
    if (known && !(known.failedAt !== undefined && Date.now() - known.failedAt >= RETRY_MS)) {
      this.#known.set(key, known);
      return known.result;
    }
    const { promise, resolve } = defer<P | undefined>();
    const entry: Entry<P> = { result: promise };
    this.#known.set(key, entry);
    this.#waiting.push({
      key,
      start: async () => {
        const picture = await this.#load(url, width, height).catch((error: unknown) => {
          if (!(error instanceof BadPicture)) entry.failedAt = Date.now();
          return undefined;
        });
        if (picture !== undefined) entry.picture = picture;
        entry.finished = true;
        resolve(picture);
        this.#trim();
      },
      skip: () => {
        this.#known.delete(key);
        resolve(undefined);
      },
    });
    this.#next();
    return promise;
  }

  /** İstendi ve açılamadı. Bekleyen ya da vazgeçilen resim böyle sayılmaz. */
  isBroken(url: string, width: number, height: number): boolean {
    const known = this.#known.get(`${width}x${height} ${url}`);
    return known?.finished === true && known.picture === undefined;
  }

  /** Başlamamış istekler bırakılır; kaydırılıp geçilen satırların logosu beklenmesin. */
  cancel(): void {
    const left = this.#waiting;
    this.#waiting = [];
    for (const { skip } of left) skip();
  }

  async #next(): Promise<void> {
    if (this.#running >= AT_ONCE) return;
    const job = this.#waiting.shift();
    if (!job) return;
    this.#running++;
    await job.start();
    this.#running--;
    void this.#next();
  }

  #trim(): void {
    const loaded = [...this.#known].filter(([, { picture }]) => picture !== undefined);
    for (const [key, { picture }] of loaded.slice(0, Math.max(0, loaded.length - KEPT))) {
      this.#known.delete(key);
      this.#drop(picture!);
    }
  }
}

function defer<T>(): { promise: Promise<T>; resolve: (value: T) => void } {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((done) => (resolve = done));
  return { promise, resolve };
}

/** Sınırı aşan dosya sonuna kadar indirilmez. */
async function readAll(reply: Response): Promise<Uint8Array<ArrayBuffer>> {
  const chunks: Uint8Array[] = [];
  let length = 0;
  const reader = reply.body?.getReader();
  for (let part = await reader?.read(); part && !part.done; part = await reader!.read()) {
    length += part.value.byteLength;
    if (length > MAX_BYTES) {
      await reader!.cancel().catch(() => {});
      throw new BadPicture("dosya");
    }
    chunks.push(part.value);
  }
  const all = new Uint8Array(length);
  let at = 0;
  for (const chunk of chunks) {
    all.set(chunk, at);
    at += chunk.byteLength;
  }
  return all;
}

/** Tarayıcı, ilk karesi ekranından büyük olan GIF'i kareye göre açar. Kare bulunamazsa boy bilinmez. */
function gifSize(view: DataView): { width: number; height: number } | undefined {
  const flags = view.getUint8(10);
  let at = 13 + (flags & 0x80 ? 3 << ((flags & 7) + 1) : 0);
  while (view.getUint8(at) === 0x21) {
    at += 2;
    for (let length = view.getUint8(at); length > 0; length = view.getUint8(at)) at += length + 1;
    at++;
  }
  if (view.getUint8(at) !== 0x2c) return undefined;
  const [left, top, width, height] = [1, 3, 5, 7].map((i) => view.getUint16(at + i, true)) as [number, number, number, number];
  return { width: Math.max(view.getUint16(6, true), left + width), height: Math.max(view.getUint16(8, true), top + height) };
}

/** PNG, GIF, WebP ya da JPEG başlığındaki boy. Başka biçim tanınmaz. */
export function sizeOf(bytes: Uint8Array<ArrayBuffer>): { width: number; height: number } | undefined {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const text = (at: number, length: number) => String.fromCharCode(...bytes.subarray(at, at + length));
  const three = (at: number) => view.getUint16(at, true) | (view.getUint8(at + 2) << 16);
  try {
    if (text(1, 3) === "PNG" && text(12, 4) === "IHDR") return { width: view.getUint32(16), height: view.getUint32(20) };
    if (text(0, 4) === "GIF8") return gifSize(view);
    if (text(0, 4) === "RIFF" && text(8, 4) === "WEBP") {
      const kind = text(12, 4);
      if (kind === "VP8X") return { width: three(24) + 1, height: three(27) + 1 };
      if (kind === "VP8 ") return { width: view.getUint16(26, true) & 0x3fff, height: view.getUint16(28, true) & 0x3fff };
      if (kind !== "VP8L") return undefined;
      const packed = view.getUint32(21, true);
      return { width: (packed & 0x3fff) + 1, height: ((packed >>> 14) & 0x3fff) + 1 };
    }
    if (view.getUint16(0) !== 0xffd8) return undefined;
    for (let at = 2; ; ) {
      const marker = view.getUint8(at + 1);
      if (view.getUint8(at) !== 0xff) return undefined;
      // Bölümler arasında doldurma baytı olabilir.
      if (marker === 0xff) at++;
      // Boyu olmayan işaret başlıktan önce gelmez; boyu var sanılırsa sahte bir başlığa atlanırdı.
      else if (marker <= 0x01 || (marker >= 0xd0 && marker <= 0xd9)) return undefined;
      else if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) return { width: view.getUint16(at + 7), height: view.getUint16(at + 5) };
      else at += 2 + view.getUint16(at + 2);
    }
  } catch {
    // Başlık yarım kalmış.
    return undefined;
  }
}

/** Resmin bir bölümü. */
interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Bundan uzun resim dikey karttır. */
const UPRIGHT = 1.2;
/** Bundan küçük renk farkı zemin geçişidir. */
const FAINT_EDGE = 20;
/** Logonun boyu, zeminden bu kadar ayrılan noktalardan ölçülür. */
const STANDS_OUT = 44;
/** Satırda logodan sayılacak en az genişlik; süs şekilleri bundan dardır. */
const WIDE = 0.08;
/** Logo ile altındaki etiket arasında kalabilecek boşluk, kartın boyuna göre. */
const GAP = 0.06;
const ROOM = 0.03;
/** Logo kartın bundan çoğunu kaplıyorsa süs şekilleri de sayılmıştır. */
const TALLEST = 0.62;

/**
 * Dikey kartta logonun durduğu bölüm; en az kutunun oranında bir bant, yüksek logoda daha fazlası. Kartların üstünde ve altında süs şekilleri olabilir;
 * bu yüzden zemin silinmez, keskin kenarların toplandığı yer ortadan başlanarak aranır.
 */
export function bandOf(pixels: Uint8ClampedArray, width: number, height: number, ratio: number): Box | undefined {
  const band = Math.round(width / ratio);
  if (height < width * UPRIGHT || band >= height) return undefined;
  const [midX, midY] = [width >> 1, height >> 1];
  // Köşeleri yuvarlak kart da karttır; kenarlarının ortası doludur.
  const edges = [midX, (height - 1) * width + midX, midY * width, midY * width + width - 1];
  if (edges.some((i) => pixels[i * 4 + 3]! < 250)) return undefined;

  const ink = new Float64Array(height);
  for (let y = 0; y < height - 1; y++) {
    for (let x = 0; x < width - 1; x++) {
      const at = (y * width + x) * 4;
      let gap = 0;
      for (let c = 0; c < 3; c++) gap = Math.max(gap, Math.abs(pixels[at + c]! - pixels[at + 4 + c]!), Math.abs(pixels[at + c]! - pixels[at + width * 4 + c]!));
      if (gap > FAINT_EDGE) ink[y]! += gap;
    }
  }
  let middle = height / 2;
  for (let turn = 0; turn < 6; turn++) {
    let [sum, weight] = [0, 0];
    for (let y = Math.max(0, Math.ceil(middle - band / 2)); y < Math.min(height, middle + band / 2); y++) {
      sum += ink[y]! * y;
      weight += ink[y]!;
    }
    if (weight > 0) middle = sum / weight;
  }
  // Satırın zemini iki kenarındaki renktir. Ortanca alınır: kenardaki süs şekli ya da yazı rengi bozmasın.
  const side = Math.max(1, Math.round(width * 0.05));
  const ground = (y: number, c: number) => {
    const shades: number[] = [];
    for (let row = Math.max(0, y - 4); row <= Math.min(height - 1, y + 4); row += 2) {
      for (let x = 0; x < side; x++) shades.push(pixels[(row * width + x) * 4 + c]!, pixels[(row * width + width - 1 - x) * 4 + c]!);
    }
    return shades.sort((a, b) => a - b)[shades.length >> 1]!;
  };
  const filled = (y: number) => {
    const back = [ground(y, 0), ground(y, 1), ground(y, 2)];
    let wide = 0;
    for (let x = side; x < width - side; x++) {
      const at = (y * width + x) * 4;
      if (back.some((shade, c) => Math.abs(pixels[at + c]! - shade) > STANDS_OUT)) wide++;
    }
    return wide >= width * WIDE;
  };
  const reach = (step: 1 | -1) => {
    let last = Math.round(middle);
    for (let y = last; y >= 0 && y < height && Math.abs(y - last) <= height * GAP && Math.abs(y - middle) <= (height * TALLEST) / 2; y += step) if (filled(y)) last = y;
    return last;
  };
  const [top, bottom] = [reach(-1), reach(1)];
  const tall = Math.min(height, Math.max(band, Math.round(bottom - top + 1 + 2 * ROOM * height)));
  return { x: 0, y: Math.max(0, Math.min(Math.floor((top + bottom - tall) / 2), height - tall)), width, height: tall };
}

/** Kartın kenarında bu kadarı yanındaki dolguya karışır. */
const FADE = 0.06;

/**
 * Kartın bölümünü kutunun oranında çizer. Yüksek logoda iki yanda boşluk kalır; kartın kenar rengiyle dolar,
 * dikiş görünmesin diye kartın kenarı dolguya karışır.
 */
function drawCard(full: ImageBitmap, box: Box, width: number, height: number): ImageBitmap {
  const room = Math.max(box.width, (box.height * width) / height);
  const scale = Math.min(1, width / room);
  const [outWidth, outHeight] = [Math.max(1, Math.round(room * scale)), Math.max(1, Math.round(box.height * scale))];
  const canvas = new OffscreenCanvas(outWidth, outHeight);
  const context = canvas.getContext("2d")!;
  context.imageSmoothingQuality = "high";
  const cardWidth = box.width * scale;
  const left = (outWidth - cardWidth) / 2;
  if (left < 1) {
    context.drawImage(full, 0, box.y, box.width, box.height, 0, 0, outWidth, outHeight);
    return canvas.transferToImageBitmap();
  }
  const strip = Math.max(1, Math.round(box.width * 0.03));
  for (const [from, to] of [[0, 0], [box.width - strip, outWidth / 2]] as const) {
    // Birkaç noktaya indirilip açılır: kenardaki süs şekilleri çizgi bırakmaz.
    const shade = new OffscreenCanvas(1, 4);
    const pen = shade.getContext("2d")!;
    pen.imageSmoothingQuality = "high";
    pen.drawImage(full, from, box.y, strip, box.height, 0, 0, 1, 4);
    context.drawImage(shade, to, 0, outWidth / 2, outHeight);
  }
  const middle = new OffscreenCanvas(outWidth, outHeight);
  const pen = middle.getContext("2d")!;
  pen.imageSmoothingQuality = "high";
  pen.drawImage(full, 0, box.y, box.width, box.height, left, 0, cardWidth, outHeight);
  const mask = pen.createLinearGradient(left, 0, left + cardWidth, 0);
  for (const [at, alpha] of [[0, 0], [FADE, 1], [1 - FADE, 1], [1, 0]] as const) mask.addColorStop(at, `rgb(0 0 0 / ${alpha})`);
  pen.globalCompositeOperation = "destination-in";
  pen.fillStyle = mask;
  pen.fillRect(0, 0, outWidth, outHeight);
  context.drawImage(middle, 0, 0);
  return canvas.transferToImageBitmap();
}

/** Saydam ya da zemini silinen logo kutunun kenarına değmez. */
const INSET = 0.85;
/** Zemin bu boydaki kopyada silinir. Listede küçüktür: kaydırma durunca sekiz logo birden gelir. */
const SMALL = 200;
const LARGE = 512;

/** Aynı zemin sayılan renk farkı; ikincisi komşu noktalar içindir. */
const NEAR = 24;
const STEP = 14;

/**
 * Harflerin içinde kalan zemini siler. Zemin geçişli olabildiği için rengi, aynı satırda iki yanda silinen
 * zemine bakılarak bulunur ve oradan yayılır. `source` resmin kendisi, `pixels` zemini silinmiş hâlidir.
 */
export function clearPockets(source: Uint8ClampedArray, pixels: Uint8ClampedArray, width: number, height: number): void {
  const found: number[] = [];
  const isGround = (at: number) => pixels[at + 3] === 0 && source[at + 3]! > 250;
  for (let y = 0; y < height; y++) {
    const row = y * width;
    for (let x = 0, left = -1; x < width; x++) {
      if (isGround((row + x) * 4)) {
        left = x;
        continue;
      }
      let right = x + 1;
      while (right < width && !isGround((row + right) * 4)) right++;
      for (; left >= 0 && right < width && x < right; x++) {
        const at = (row + x) * 4;
        const share = (x - left) / (right - left);
        const near = [0, 1, 2].every((i) => Math.abs(source[at + i]! - (source[(row + left) * 4 + i]! * (1 - share) + source[(row + right) * 4 + i]! * share)) <= NEAR);
        if (near) found.push(row + x);
      }
      x = right - 1;
    }
  }
  for (const i of found) pixels[i * 4 + 3] = 0;
  for (let i = found.pop(); i !== undefined; i = found.pop()) {
    const x = i % width;
    for (const next of [x > 0 ? i - 1 : -1, x < width - 1 ? i + 1 : -1, i - width, i + width]) {
      if (next < 0 || next >= width * height || pixels[next * 4 + 3] === 0) continue;
      if ([0, 1, 2].some((c) => Math.abs(source[next * 4 + c]! - source[i! * 4 + c]!) > STEP)) continue;
      pixels[next * 4 + 3] = 0;
      found.push(next);
    }
  }
}

/**
 * Resmin gösterilecek bölümü. Dikey kart kendi zeminiyle kutuyu doldurur; öteki logoların zemini silinir ve
 * kutuya sığdırılır. Zemin ayrılamıyorsa (fotoğraf gibi) resmin tamamı.
 */
function cutLogo(full: ImageBitmap, side: number, ratio: number): { from: ImageBitmap | OffscreenCanvas; box: Box; card: boolean } {
  const scale = Math.min(1, side / Math.max(full.width, full.height));
  const [width, height] = [full.width, full.height].map((length) => Math.max(1, Math.round(length * scale))) as [number, number];
  const canvas = new OffscreenCanvas(width, height);
  const context = canvas.getContext("2d", { willReadFrequently: true })!;
  context.drawImage(full, 0, 0, width, height);
  const image = context.getImageData(0, 0, width, height);
  const band = bandOf(image.data, width, height, ratio);
  if (band) {
    const y = Math.round(band.y / scale);
    return { from: full, box: { x: 0, y, width: full.width, height: Math.min(full.height - y, Math.round(band.height / scale)) }, card: true };
  }
  const done = cutOut(image.data, width, height);
  if (!done) return { from: full, box: { x: 0, y: 0, width: full.width, height: full.height }, card: image.data[3]! > 250 };
  clearPockets(image.data, done.pixels, width, height);
  image.data.set(done.pixels);
  context.putImageData(image, 0, 0);
  return { from: canvas, box: done.box, card: false };
}

/** Dosyayı indirir ve boyunu söyler. */
async function download(url: string, maxPixels: number): Promise<{ bytes: Uint8Array<ArrayBuffer>; width: number; height: number }> {
  const reply = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!reply.ok) throw reply.status >= 500 ? new Error() : new BadPicture("http");
  const bytes = await readAll(reply);
  // Küçük dosya çok büyük bir resme açılabilir; boyu açmadan önce bilinmelidir.
  const size = sizeOf(bytes);
  if (!size) throw new BadPicture("bicim");
  if (size.width * size.height > maxPixels) throw new BadPicture("boy");
  return { bytes, ...size };
}

const decode = (bytes: Uint8Array<ArrayBuffer>, options: ImageBitmapOptions = {}): Promise<ImageBitmap> =>
  createImageBitmap(new Blob([bytes]), options).catch(() => {
    throw new BadPicture("bicim");
  });

/** Afişi kırpmadan, en çok gösterileceği boyda verir. Küçük resim büyütülmez; ekranda kutuya yayılır. */
export async function fetchPoster(url: string, width: number, height: number): Promise<Picture> {
  const file = await download(url, MAX_POSTER_PIXELS);
  const scale = Math.min(1, width / file.width, height / file.height);
  const bitmap = await decode(file.bytes, {
    resizeWidth: Math.max(1, Math.round(file.width * scale)),
    resizeHeight: Math.max(1, Math.round(file.height * scale)),
    resizeQuality: "medium",
  });
  return { bitmap, card: true };
}

/** Logoyu kutuda gösterileceği boyda verir; küçük resmi büyütmez. */
export async function fetchPicture(url: string, width: number, height: number): Promise<Picture> {
  const { bytes } = await download(url, MAX_PIXELS);
  const full = await decode(bytes);
  try {
    const { from, box, card } = cutLogo(full, Math.max(width, height) > SMALL ? LARGE : SMALL, width / height);
    if (card && from === full && full.height > full.width) return { bitmap: drawCard(full, box, width, height), card };
    const room = card ? 1 : INSET;
    const scale = Math.min(1, (width * room) / box.width, (height * room) / box.height);
    const bitmap = await createImageBitmap(from, box.x, box.y, box.width, box.height, {
      resizeWidth: Math.max(1, Math.round(box.width * scale)),
      resizeHeight: Math.max(1, Math.round(box.height * scale)),
      resizeQuality: "medium",
    });
    return { bitmap, card };
  } finally {
    full.close();
  }
}

/** Kanalın kendi rengi; logo kutusunda ve logosuz kanalın ışığında kullanılır. */
export const colorOf = (name: string): string => `hsl(${parseInt(hash53(fold(name)), 36) % 360} 50% 24%)`;

/** Kanalı ayırt etmeyen sözcükler. */
const PLAIN = new Set(["HD", "FHD", "UHD", "SD", "4K", "8K", "HEVC", "H264", "H265"]);

/** Logosu olmayan kanalın kutusundaki yazı, en çok üç karakter. */
export function initials(name: string): string {
  // Sağlayıcılar adın başına ülke kodu koyar: "TR: KANAL".
  const words = name.replace(/^\s*\p{L}{2,3}\s*[:|]\s*(?=\S)/u, "").toLocaleUpperCase("tr").split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  const [first, second] = words.some((word) => !PLAIN.has(word)) ? words.filter((word) => !PLAIN.has(word)) : words;
  if (!first) return [...name.trim()][0] ?? "";
  return first.length === 1 && second ? `${first} ${[...second][0]}` : [...first].slice(0, 3).join("");
}

const LIGHT_WIDTH = 64;
const LIGHT_HEIGHT = 36;

/**
 * Ekranın ışığı: seçili resmin küçültülüp bir kez yumuşatılmış hâli. Büyütme ve geçiş yalnızca
 * `transform` ve `opacity` ile yapılır; canlı bulanıklık TV'yi yorardı.
 */
export class Light {
  readonly #layers: HTMLCanvasElement[];
  #front = 0;

  constructor(host: HTMLElement) {
    this.#layers = [0, 1].map(() => {
      const layer = document.createElement("canvas");
      layer.width = LIGHT_WIDTH;
      layer.height = LIGHT_HEIGHT;
      layer.className = "isik";
      host.append(layer);
      return layer;
    });
  }

  /** Zemin siyaha döner; renk yalnızca içerikten gelir. */
  off(): void {
    for (const layer of this.#layers) layer.classList.remove("onde");
  }

  show(picture: Picture | undefined, name: string): void {
    this.#front = 1 - this.#front;
    const layer = this.#layers[this.#front]!;
    const context = layer.getContext("2d")!;
    context.fillStyle = colorOf(name);
    context.fillRect(0, 0, LIGHT_WIDTH, LIGHT_HEIGHT);
    if (picture) {
      // Önce birkaç noktaya indirilir, sonra yumuşatarak geri açılır.
      context.imageSmoothingQuality = "high";
      context.drawImage(picture.bitmap, 0, 0, 5, 3);
      context.drawImage(layer, 0, 0, 5, 3, 0, 0, LIGHT_WIDTH, LIGHT_HEIGHT);
    }
    this.#layers.forEach((one, i) => one.classList.toggle("onde", i === this.#front));
  }
}
