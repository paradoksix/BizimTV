import type { Channel } from "../../../src/core/types.ts";
import { colorOf, type Pictures } from "../pictures.ts";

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
