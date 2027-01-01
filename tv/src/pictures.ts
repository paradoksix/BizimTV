import { fold, hash53 } from "../../src/core/text.ts";

const AT_ONCE = 4;
const KEPT = 80;
const TIMEOUT_MS = 10_000;
/** Logo diye verilen dev görsel TV'nin belleğini doldurmasın. */
const MAX_BYTES = 4 * 1024 * 1024;

type Entry<P> = { result: Promise<P | undefined>; picture?: P };

/** Logo ve afişler: az sayıda indirme, sınırlı bellek. Açılmayan resim bir daha denenmez. */
export class Pictures<P = ImageBitmap> {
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
    if (known) {
      this.#known.delete(key);
      this.#known.set(key, known);
      return known.result;
    }
    const { promise, resolve } = defer<P | undefined>();
    const entry: Entry<P> = { result: promise };
    this.#known.set(key, entry);
    this.#waiting.push({
      key,
      start: async () => {
        const picture = await this.#load(url, width, height).catch(() => undefined);
        if (picture !== undefined) entry.picture = picture;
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

/** Resmi gösterileceği boyda çözer; küçük resmi büyütmez. */
export async function fetchPicture(url: string, width: number, height: number): Promise<ImageBitmap> {
  const reply = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  const blob = await reply.blob();
  if (!reply.ok || blob.size > MAX_BYTES) throw new Error("resim");
  const full = await createImageBitmap(blob);
  const scale = Math.min(1, width / full.width, height / full.height);
  if (scale === 1) return full;
  try {
    return await createImageBitmap(full, {
      resizeWidth: Math.max(1, Math.round(full.width * scale)),
      resizeHeight: Math.max(1, Math.round(full.height * scale)),
      resizeQuality: "medium",
    });
  } finally {
    full.close();
  }
}

/** Kanalın kendi rengi; logo kutusunda ve logosuz kanalın ışığında kullanılır. */
export const colorOf = (name: string): string => `hsl(${parseInt(hash53(fold(name)), 36) % 360} 50% 24%)`;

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

  show(picture: ImageBitmap | undefined, name: string): void {
    this.#front = 1 - this.#front;
    const layer = this.#layers[this.#front]!;
    const context = layer.getContext("2d")!;
    context.fillStyle = colorOf(name);
    context.fillRect(0, 0, LIGHT_WIDTH, LIGHT_HEIGHT);
    if (picture) {
      // Önce birkaç noktaya indirilir, sonra yumuşatarak geri açılır.
      context.imageSmoothingQuality = "high";
      context.drawImage(picture, 0, 0, 5, 3);
      context.drawImage(layer, 0, 0, 5, 3, 0, 0, LIGHT_WIDTH, LIGHT_HEIGHT);
    }
    this.#layers.forEach((one, i) => one.classList.toggle("onde", i === this.#front));
  }
}
