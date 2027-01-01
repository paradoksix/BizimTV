import { fold, hash53 } from "../../src/core/text.ts";

const AT_ONCE = 4;
const KEPT = 80;
const TIMEOUT_MS = 10_000;
/** Ağ yüzünden gelmeyen resim bu kadar sonra yeniden istenebilir. */
const RETRY_MS = 30_000;
/** Logo diye verilen dev görsel TV'nin belleğini doldurmasın. Açılmış resim nokta başına 4 bayt tutar. */
const MAX_BYTES = 4 * 1024 * 1024;
const MAX_PIXELS = 2048 * 2048;

/** Açılmış resim. `back`: kartın düz zemin rengi; zemini saydam ya da karışıksa yoktur. */
export interface Picture {
  bitmap: ImageBitmap;
  back?: string;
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

/** Sıkıştırma, düz zeminin rengini noktadan noktaya bu kadar oynatabilir. */
const NOISE = 12;
const PAD = 0.06;
/** Bundan saydam nokta boş sayılır. */
const FAINT = 16;

/** Dört köşesi aynı renkte ya da saydam olan resmin içeriği; böyle değilse resmin tamamı. */
export function contentBox(pixels: Uint8ClampedArray, width: number, height: number): { x: number; y: number; width: number; height: number; back?: string } {
  const whole = { x: 0, y: 0, width, height };
  const clear = (at: number) => pixels[at + 3]! < FAINT;
  const near = (a: number, b: number) => [0, 1, 2, 3].every((i) => Math.abs(pixels[a + i]! - pixels[b + i]!) <= NOISE);
  const corners = [0, width - 1, (height - 1) * width, height * width - 1].map((i) => i * 4);
  const isClear = corners.every(clear);
  if (!isClear && corners.some((at) => clear(at) || !near(at, 0))) return whole;

  let [left, top, right, bottom] = [width, height, -1, -1];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const at = (y * width + x) * 4;
      if (isClear ? clear(at) : near(at, 0)) continue;
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = y;
    }
  }
  if (right < 0) return whole;
  const padX = Math.round((right - left + 1) * PAD);
  const padY = Math.round((bottom - top + 1) * PAD);
  const [x, y] = [Math.max(0, left - padX), Math.max(0, top - padY)];
  return {
    x,
    y,
    width: Math.min(width, right + 1 + padX) - x,
    height: Math.min(height, bottom + 1 + padY) - y,
    ...(isClear ? {} : { back: `rgb(${pixels[0]} ${pixels[1]} ${pixels[2]})` }),
  };
}

/** Kırpılacak yer, resmin küçük bir kopyasında aranır; büyük resmin noktalarını okumak TV'yi yorar. */
const MEASURED = 160;

function contentOf(full: ImageBitmap): { x: number; y: number; width: number; height: number; back?: string } {
  const scale = Math.min(1, MEASURED / Math.max(full.width, full.height));
  const [width, height] = [full.width, full.height].map((side) => Math.max(1, Math.round(side * scale))) as [number, number];
  const context = new OffscreenCanvas(width, height).getContext("2d", { willReadFrequently: true })!;
  context.drawImage(full, 0, 0, width, height);
  const box = contentBox(context.getImageData(0, 0, width, height).data, width, height);
  const [x, y] = [Math.floor(box.x / scale), Math.floor(box.y / scale)];
  return {
    ...box,
    x,
    y,
    width: Math.max(1, Math.min(full.width - x, Math.ceil(box.width / scale))),
    height: Math.max(1, Math.min(full.height - y, Math.ceil(box.height / scale))),
  };
}

/** Resmin içeriğini gösterileceği boyda çözer; küçük resmi büyütmez. */
export async function fetchPicture(url: string, width: number, height: number): Promise<Picture> {
  const reply = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!reply.ok) throw reply.status >= 500 ? new Error() : new BadPicture("http");
  const bytes = await readAll(reply);
  // Küçük dosya çok büyük bir resme açılabilir; boyu açmadan önce bilinmelidir.
  const size = sizeOf(bytes);
  if (!size) throw new BadPicture("bicim");
  if (size.width * size.height > MAX_PIXELS) throw new BadPicture("boy");
  const full = await createImageBitmap(new Blob([bytes])).catch(() => {
    throw new BadPicture("bicim");
  });
  try {
    const box = contentOf(full);
    const scale = Math.min(1, width / box.width, height / box.height);
    const bitmap = await createImageBitmap(full, box.x, box.y, box.width, box.height, {
      resizeWidth: Math.max(1, Math.round(box.width * scale)),
      resizeHeight: Math.max(1, Math.round(box.height * scale)),
      resizeQuality: "medium",
    });
    return { bitmap, ...(box.back ? { back: box.back } : {}) };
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
