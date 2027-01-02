import { make } from "../navigation.ts";
import { fetchPoster, type Light, type Pictures } from "../pictures.ts";
import { isDone, type ListedTitle } from "../viewer.ts";

export const POSTER = { width: 220, height: 330 };
/** Afişler ve ışık, kaydırma bu kadar durunca istenir. */
const SETTLE_MS = 150;

export const keyOf = ({ title, name }: ListedTitle): string => title?.id ?? `?${name}`;

const YEAR = /\s*[([]((?:19|20)\d\d)[)\]]/;

/** Sağlayıcı yılı çoğunlukla filmin adına yazar. Üst bilgide yıl ayrı durur, adda yinelenmez. */
export function titleParts({ name, title }: ListedTitle): { name: string; year?: number } {
  const [, written] = YEAR.exec(name) ?? [];
  const year = title?.year ?? (written ? Number(written) : undefined);
  const short = written && Number(written) === year ? name.replace(YEAR, "").trim() : name;
  return { name: short || name, ...(year ? { year } : {}) };
}

interface Deps {
  pictures: Pictures;
  light: Light;
  /** Kalınan yer; yoksa ya da bitmişse çizgi çizilmez. */
  placeOf(entry: ListedTitle): { ms: number; total: number } | undefined;
  isWatched(entry: ListedTitle): boolean;
  /** Işığın geleceği öğe; ışık çizilmeyecekse yoktur. */
  lit(): ListedTitle | undefined;
}

export interface Posters {
  draw(entry: ListedTitle): HTMLElement;
  /** Kaydırma durunca afişleri ve ışığı ister. */
  settle(): void;
  glow(): Promise<void>;
  stop(): void;
}

export function drawPicture(box: HTMLElement, bitmap: ImageBitmap): void {
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0);
  box.replaceChildren(canvas);
}

const WIDE = { width: 1920, height: 1080 };

/** Ekranı kaplayan görsel. Aynı anda tek olsun diye ekran gizlenince bırakılır. */
export function wideImage(host: HTMLElement): { show(url: string): Promise<void>; clear(): void } {
  /** Her istekte yenilenir; geç gelen görsel çizilmez. */
  let turn = {};
  return {
    show: async (url) => {
      const mine = (turn = {});
      const picture = await fetchPoster(url, WIDE.width, WIDE.height).catch(() => undefined);
      if (picture && turn === mine) drawPicture(host, picture.bitmap);
      picture?.bitmap.close();
    },
    clear: () => {
      turn = {};
      host.replaceChildren();
    },
  };
}

/** Afiş kartları ve ışık. Gelmeyen afişin yerinde ad yazar. */
export function posters({ pictures, light, placeOf, isWatched, lit }: Deps): Posters {
  /** Çizilmiş ama afişi gelmemiş kartlar; gelene kadar her duruşta yeniden istenir. */
  const bare = new Map<HTMLElement, { box: HTMLElement; url: string }>();
  let settling: ReturnType<typeof setTimeout> | undefined;
  const want = (url: string) => pictures.want(url, POSTER.width, POSTER.height);

  async function fill(el: HTMLElement, { box, url }: { box: HTMLElement; url: string }): Promise<void> {
    const picture = await want(url);
    if (!bare.has(el)) return;
    if (picture) drawPicture(box, picture.bitmap);
    if (picture || pictures.isBroken(url, POSTER.width, POSTER.height)) box.classList.remove("bekliyor");
    if (picture) bare.delete(el);
  }

  async function glow(): Promise<void> {
    const entry = lit();
    if (!entry) return;
    const url = entry.title?.poster;
    const picture = url ? await want(url) : undefined;
    const now = lit();
    if (now && (now.title?.id ?? now.name) === (entry.title?.id ?? entry.name)) light.show(picture, entry.name);
  }

  return {
    draw: (entry) => {
      const { title, name } = entry;
      const box = make("afis-resmi", name);
      const el = make(title ? "afis" : "afis yok", "", box);
      el.setAttribute("aria-label", title ? name : `${name}, listede yok`);
      if (!title) el.append(make("afis-notu", "Listede yok"));
      const place = placeOf(entry);
      if (place && place.total > 0 && !isDone(place)) {
        const filled = make("ilerleme-dolu");
        filled.style.transform = `scaleX(${Math.min(1, place.ms / place.total).toFixed(3)})`;
        el.append(make("ilerleme", "", filled));
      }
      if (isWatched(entry)) el.append(make("izlendi"));
      if (title?.poster) {
        // Ad, afiş gelmeyeceği anlaşılınca yazılır; her kaydırmada yanıp sönerdi.
        box.classList.add("bekliyor");
        bare.set(el, { box, url: title.poster });
      }
      return el;
    },
    settle: () => {
      clearTimeout(settling);
      pictures.cancel();
      settling = setTimeout(() => {
        // Işık ve seçili raf önce gelir.
        void glow();
        const waiting = [...bare].filter(([el]) => el.isConnected || !bare.delete(el));
        const here = (el: HTMLElement) => (el.closest(".raf")?.querySelector(".odak") ? 0 : 1);
        for (const [el, one] of waiting.sort(([a], [b]) => here(a) - here(b))) void fill(el, one);
      }, SETTLE_MS);
    },
    glow,
    stop: () => {
      clearTimeout(settling);
      pictures.cancel();
    },
  };
}
