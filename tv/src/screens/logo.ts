import type { Channel } from "../../../src/core/types.ts";
import { colorOf, type Light, type Pictures } from "../pictures.ts";

/** Kanalın logosunu kutuya çizer. Logo yoksa ya da açılmazsa kutu boş kalır, `false` döner. */
export async function drawLogo(box: HTMLElement, channel: Channel, pictures: Pictures, width: number, height: number): Promise<boolean> {
  const picture = channel.logo ? await pictures.want(channel.logo, width, height) : undefined;
  if (!picture) return false;
  const canvas = document.createElement("canvas");
  canvas.width = picture.width;
  canvas.height = picture.height;
  canvas.getContext("2d")!.drawImage(picture, 0, 0);
  box.replaceChildren(canvas);
  return true;
}

export const tint = (el: HTMLElement, channel: Channel): void => {
  el.style.backgroundColor = colorOf(channel.name);
};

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
