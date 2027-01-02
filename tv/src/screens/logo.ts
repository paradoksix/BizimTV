import type { Channel } from "../../../src/core/types.ts";
import { colorOf, initials, type Light, type Pictures } from "../pictures.ts";

/**
 * Kanalın logosunu kutuya çizer. Açılamazsa baş harfleri kalır, `false` döner.
 * `still`: kutu beklerken başka kanala verilmedi mi.
 */
export async function drawLogo(box: HTMLElement, channel: Channel, pictures: Pictures, width: number, height: number, still = () => true): Promise<boolean> {
  const picture = channel.logo ? await pictures.want(channel.logo, width, height) : undefined;
  if (!still()) return false;
  if (!picture) {
    if (!channel.logo || pictures.isBroken(channel.logo, width, height)) letter(box, channel);
    return false;
  }
  const { bitmap, card } = picture;
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0);
  delete box.dataset.harf;
  // Kanalın rengi logonun rengiyle çakışabilir; logo koyu, yansız kutuda durur.
  box.style.backgroundColor = "";
  box.classList.toggle("kartli", card);
  box.replaceChildren(canvas);
  return true;
}

const letter = (box: HTMLElement, channel: Channel): void => {
  box.dataset.harf = initials(channel.name);
};

/** Boş logo kutusu: kanalın rengi ve logosu yoksa baş harfleri. */
export function blankLogo(box: HTMLElement, channel: Channel): void {
  box.replaceChildren();
  delete box.dataset.harf;
  box.style.backgroundColor = colorOf(channel.name);
  if (!channel.logo) letter(box, channel);
}

/** Logolar ve ışık, kaydırma bu kadar durunca istenir. */
const SETTLE_MS = 150;

interface Options {
  pictures: Pictures;
  light: Light;
  width: number;
  height: number;
  /** Işığın geleceği kanal; ışık çizilmeyecekse yoktur. */
  lit(): Channel | undefined;
}

/** Uzun listenin logoları ve seçili kanalın ışığı. */
export function logoRows({ pictures, light, width, height, lit }: Options): { add(row: HTMLElement, box: HTMLElement, channel: Channel): void; settle(): void; glow(): Promise<void>; stop(): void } {
  /** Çizilmiş ama logosu gelmemiş satırlar. Kaydırma isteği iptal edebilir; gelene kadar her duruşta yeniden istenir. */
  const bare = new Map<HTMLElement, { row: HTMLElement; channel: Channel }>();
  let settling: ReturnType<typeof setTimeout> | undefined;

  async function glow(): Promise<void> {
    const channel = lit();
    if (!channel) return;
    const picture = channel.logo ? await pictures.want(channel.logo, width, height) : undefined;
    if (lit() === channel) light.show(picture, channel.name);
  }

  return {
    add: (row, box, channel) => void bare.set(box, { row, channel }),
    settle: () => {
      clearTimeout(settling);
      pictures.cancel();
      settling = setTimeout(() => {
        for (const [box, { row, channel }] of bare) {
          if (!row.isConnected) bare.delete(box);
          else void drawLogo(box, channel, pictures, width, height).then((drawn) => drawn && bare.delete(box));
        }
        void glow();
      }, SETTLE_MS);
    },
    glow,
    stop: () => clearTimeout(settling),
  };
}
