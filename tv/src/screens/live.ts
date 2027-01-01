import { type ErrorCode, ERROR_TEXT } from "../../../src/core/errors.ts";
import type { Category, Channel } from "../../../src/core/types.ts";
import { LongList } from "../long-list.ts";
import { make, type Screen } from "../navigation.ts";
import type { Light, Pictures } from "../pictures.ts";
import { drawLogo, tint } from "./logo.ts";

/** Ekranın gösterdiği liste. `categories` yoksa hesap daha hiç okunamamıştır. */
export interface LiveView {
  categories?: Category[];
  /** Listenin okunduğu an. */
  at?: number;
  problem?: ErrorCode;
  /** Listenin arkasındaki yayının sorunu. */
  lost?: string;
  busy: boolean;
}

interface Deps {
  view(): LiveView;
  pictures: Pictures;
  light: Light;
  /** Arkada yayın sürüyorsa ışık çizilmez. */
  playing(): boolean;
  onOpen(channel: Channel): void;
  onRetry(): void;
  onChangeAccount(): void;
}

export interface LiveScreen extends Screen {
  /** Liste ya da sorun değişti. Odak, kanalın kimliğiyle korunur. */
  update(): void;
  /** Yalnızca üstteki durum satırı değişti. */
  status(): void;
  /** Açık kategorinin kanalları. */
  readonly channels: readonly Channel[];
}

/** CH'nin götürdüğü satır. */
const PAGE = 8;
const LOGO = { width: 92, height: 50 };
/** Logolar ve ışık, kaydırma bu kadar durunca istenir. */
const SETTLE_MS = 150;
const clock = new Intl.DateTimeFormat("tr-TR", { hour: "2-digit", minute: "2-digit" });
const moment = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });

export function liveScreen({ view, pictures, light, playing, onOpen, onRetry, onChangeAccount }: Deps): LiveScreen {
  let column: "actions" | "categories" | "channels" = "channels";
  let action = 0;
  let category: Category | undefined;
  let settling: ReturnType<typeof setTimeout> | undefined;
  let ticking: ReturnType<typeof setInterval> | undefined;
  /** Çizilmiş ama logosu gelmemiş satırlar. Kaydırma isteği iptal edebilir; gelene kadar her duruşta yeniden istenir. */
  const bare = new Map<HTMLElement, { row: HTMLElement; channel: Channel }>();

  const time = make("saat");
  const status = make("durum-metni");
  const buttons = [make("dugme", "Yeniden dene"), make("dugme", "Hesabı değiştir")];
  const bar = make("durum", "", status, make("dugmeler", "", ...buttons));
  const categoryHost = make("kategoriler");
  const channelHost = make("kanallar");
  const el = make("ekran canli", "", make("perde"), make("ust", "", make("sekme", "Canlı TV"), time), bar, categoryHost, channelHost);

  const categories = new LongList<Category>(categoryHost, {
    rowHeight: 78,
    rows: 9,
    draw: ({ name }) => make("kategori", name),
  });
  const channels = new LongList<Channel>(channelHost, {
    rowHeight: 98,
    rows: PAGE,
    draw: (channel) => {
      const box = make("logo");
      tint(box, channel);
      const row = make("kanal", "", make("no", String(channel.no ?? "")), box, make("ad", channel.name));
      bare.set(box, { row, channel });
      return row;
    },
  });

  /** Kaydırma durunca görünen satırların logosu ve seçili kanalın ışığı gelir. */
  function settle(): void {
    clearTimeout(settling);
    pictures.cancel();
    settling = setTimeout(() => {
      for (const [box, { row, channel }] of bare) {
        if (!row.isConnected) bare.delete(box);
        else void drawLogo(box, channel, pictures, LOGO.width, LOGO.height).then((drawn) => drawn && bare.delete(box));
      }
      void glow();
    }, SETTLE_MS);
  }

  async function glow(): Promise<void> {
    const channel = channels.item;
    if (!channel || playing() || el.hidden) return;
    const picture = channel.logo ? await pictures.want(channel.logo, LOGO.width, LOGO.height) : undefined;
    if (channels.item === channel && !playing() && !el.hidden) light.show(picture, channel.name);
  }

  function choose(next: Category | undefined, focus: number): void {
    category = next;
    // Numaralar alt alta hizalı dursun.
    const digits = String(next?.channels.at(-1)?.no ?? 0).length;
    channelHost.style.setProperty("--basamak", String(Math.max(2, digits)));
    channels.set(next?.channels ?? [], focus);
    settle();
  }

  /** Odaktaki düğme. Gizlenen düğme odağı ötekine bırakır, görününce geri alır. */
  const offered = () => (buttons[0]!.hidden ? 1 : action);

  function draw(): void {
    const listed = Boolean(category);
    const { problem, lost, at, categories: all, busy } = view();
    categoryHost.hidden = channelHost.hidden = !listed;
    el.classList.toggle("bos", !listed);
    if (lost) status.textContent = lost;
    else if (busy) status.textContent = listed ? "Yenileniyor" : "Bağlanılıyor";
    else if (problem) status.textContent = `${ERROR_TEXT[problem]}${at ? `. Son liste: ${moment.format(at)}` : ""}`;
    else status.textContent = all ? "Gösterilecek kanal yok" : "Bağlanılıyor";
    bar.hidden = listed && !problem && !lost;
    // İlk bağlantı sürerken yinelenecek bir şey yoktur ama hesap değiştirilebilir.
    buttons[0]!.hidden = !listed && busy;
    if (!listed) column = "actions";
    else if (column === "actions" && bar.hidden) column = "channels";
    categories.activate(listed && column === "categories");
    channels.activate(listed && column === "channels");
    buttons.forEach((button, i) => button.classList.toggle("odak", column === "actions" && i === offered()));
  }

  function update(): void {
    const wasListed = Boolean(category);
    const all = view().categories ?? [];
    const place = Math.max(0, all.findIndex(({ id }) => id === category?.id));
    const next = all[place];
    const held = channels.item?.id;
    const found = next?.channels.findIndex(({ id }) => id === held) ?? -1;
    // Kanal kalktıysa aynı sırada duran komşusu seçilir; kategori kalktıysa ilk kategorinin ilki.
    const focus = found >= 0 ? found : next?.id === category?.id ? channels.index : 0;
    categories.set(all, place);
    choose(next, focus);
    if (!wasListed && next) column = "channels";
    draw();
  }

  function moved(): void {
    if (column === "categories") choose(categories.item, 0);
    else settle();
  }

  function press(pressed: Parameters<Screen["press"]>[0]): boolean {
    if (pressed === "back") return false;
    if (column === "actions") {
      if (pressed === "left" || pressed === "right") action = pressed === "right" ? 1 : 0;
      if (pressed === "down" && category) column = "channels";
      if (pressed === "ok") (offered() === 0 ? onRetry : onChangeAccount)();
      draw();
      return true;
    }
    const list = column === "channels" ? channels : categories;
    if (pressed === "next" || pressed === "previous") {
      // CH yukarı, listede de yukarı gider.
      if (list.move(pressed === "next" ? -PAGE : PAGE)) moved();
      draw();
      return true;
    }
    if (pressed === "up" || pressed === "down") {
      if (list.move(pressed === "down" ? 1 : -1)) {
        moved();
      } else if (pressed === "up" && !bar.hidden) {
        column = "actions";
      }
    } else if (column === "channels") {
      if (pressed === "left") column = "categories";
      if (pressed === "ok" && channels.item) onOpen(channels.item);
    } else if (pressed === "right" || pressed === "ok") {
      column = "channels";
    }
    draw();
    return true;
  }

  const tick = () => (time.textContent = clock.format());
  return {
    el,
    update,
    status: () => {
      draw();
      // Arkadaki yayın kesilince zemin yeniden ışıktır.
      void glow();
    },
    get channels() {
      return category?.channels ?? [];
    },
    press,
    shown: () => {
      tick();
      ticking = setInterval(tick, 5_000);
      draw();
      settle();
    },
    hidden: () => {
      clearInterval(ticking);
      clearTimeout(settling);
    },
  };
}
