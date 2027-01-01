import { type ErrorCode, ERROR_TEXT } from "../../../src/core/errors.ts";
import type { Category, Channel, Programme } from "../../../src/core/types.ts";
import { LongList } from "../long-list.ts";
import { make, type Screen } from "../navigation.ts";
import type { Light, Pictures } from "../pictures.ts";
import type { Listed } from "../viewer.ts";
import { drawLogo, tint } from "./logo.ts";
import { menu } from "./menu.ts";
import { programmeCard } from "./programme.ts";

/** Ekranın gösterdiği liste. `categories` yoksa hesap daha hiç okunamamıştır. */
export interface LiveView {
  categories?: Category[];
  favorites: Listed[];
  /** En yenisi başta. */
  recent: Listed[];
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
  /** Açık olan kanal. */
  current(): Channel | undefined;
  isFavorite(channel: Channel): boolean;
  /** Süren program ve sonrakiler; bilgi yoksa boş. */
  programmes(channel: Channel): Promise<Programme[]>;
  /** TV'nin gönderebildiği renkli tuşların ne yaptığı. */
  hints: { color: "sari" | "mavi"; label: string }[];
  onOpen(channel: Channel): void;
  /** Sarı tuş. Listede olmayan favori yalnızca çıkarılabilir. */
  onFavorite(entry: Listed): void;
  onRetry(): void;
  onChangeAccount(): void;
}

export interface LiveScreen extends Screen {
  /** Liste, favoriler ya da sorun değişti. Odak, kanalın kimliğiyle korunur. */
  update(): void;
  /** Yalnızca yayının durumu değişti. */
  status(): void;
  /** Kanalı, açık listede yoksa kendi kategorisinde odaklar. */
  reveal(channel: Channel): void;
  /** Açık listenin kanalları. */
  readonly channels: readonly Channel[];
}

/** Sol sütunun satırı: favoriler, son izlenenler ya da sağlayıcının kategorisi. */
interface Group {
  id: string;
  name: string;
  rows(): Listed[];
  /** Boşken sağda yazan. */
  empty?: string;
}

const FAVORITES = "favoriler";
const RECENT = "son-izlenenler";
/** CH'nin götürdüğü satır. */
const PAGE = 8;
const LOGO = { width: 92, height: 50 };
/** Logolar ve ışık, kaydırma bu kadar durunca istenir. */
const SETTLE_MS = 150;
/** Program bilgisi, odak bu kadar durunca istenir. */
const TELL_MS = 300;
const moment = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });

const keyOf = ({ name, channel }: Listed): string => channel?.id ?? `?${name}`;
const same = (a: Listed[], b: Listed[]) => a.length === b.length && a.every(({ name, channel }, i) => name === b[i]!.name && channel === b[i]!.channel);

export function liveScreen({ view, pictures, light, playing, current, isFavorite, programmes, hints, onOpen, onFavorite, onRetry, onChangeAccount }: Deps): LiveScreen {
  let column: "menu" | "groups" | "channels" = "channels";
  let groups: Group[] = [];
  let group: Group | undefined;
  let rows: Listed[] = [];
  let settling: ReturnType<typeof setTimeout> | undefined;
  let telling: ReturnType<typeof setTimeout> | undefined;
  let ticking: ReturnType<typeof setInterval>[] = [];
  /** Programı gösterilen ya da istenen kanal. */
  let told: Channel | undefined;
  /** Çizilmiş ama logosu gelmemiş satırlar. Kaydırma isteği iptal edebilir; gelene kadar her duruşta yeniden istenir. */
  const bare = new Map<HTMLElement, { row: HTMLElement; channel: Channel }>();
  /** Çizilmiş satırlar; yıldız ve oynuyor işareti üstlerinde değişir. */
  const drawn = new Map<HTMLElement, Channel>();

  const top = menu([
    { label: "Canlı TV", current: true, run: () => group && enter() },
    // İlk bağlantı sürerken yinelenecek bir şey yoktur ama hesap değiştirilebilir.
    { label: "Yeniden dene", action: true, shown: () => troubled() && !(!group && view().busy), run: onRetry },
    { label: "Hesabı değiştir", action: true, shown: () => troubled(), run: onChangeAccount },
  ]);
  const groupHost = make("kategoriler");
  const channelHost = make("kanallar");
  const empty = make("liste-bos");
  const programme = programmeCard();
  const keys = make("ipuclari", "", ...hints.map(({ color, label }) => make("ipucu", "", make(`tus ${color}`), make("", label))));
  const el = make("ekran canli", "", make("perde"), top.el, groupHost, channelHost, empty, programme.el, keys);

  const groupList = new LongList<Group>(groupHost, {
    rowHeight: 78,
    rows: 9,
    draw: ({ name }) => make("kategori", name),
  });
  const channelList = new LongList<Listed>(channelHost, {
    rowHeight: 98,
    rows: PAGE,
    draw: ({ name, channel }) => {
      if (!channel) return make("kanal yok", "", make("no"), make("logo"), make("ad", name), make("yok-notu", "Listede yok"));
      const box = make("logo");
      tint(box, channel);
      const row = make("kanal", "", make("no", String(channel.no ?? "")), box, make("ad", name), make("suruyor"), make("yildiz"));
      bare.set(box, { row, channel });
      drawn.set(row, channel);
      mark(row, channel);
      return row;
    },
  });

  function mark(row: HTMLElement, channel: Channel): void {
    row.classList.toggle("favori", isFavorite(channel));
    row.classList.toggle("oynayan", current()?.id === channel.id);
  }

  /** Gösterilecek bir sorun var ya da liste yok. */
  const troubled = (): boolean => {
    const { problem, lost } = view();
    return !group || problem !== undefined || lost !== undefined;
  };

  /** Kaydırma durunca görünen satırların logosu ve seçili kanalın ışığı gelir. */
  function settle(): void {
    clearTimeout(settling);
    pictures.cancel();
    settling = setTimeout(() => {
      for (const [box, { row, channel }] of bare) {
        if (!row.isConnected) bare.delete(box);
        else void drawLogo(box, channel, pictures, LOGO.width, LOGO.height).then((done) => done && bare.delete(box));
      }
      void glow();
    }, SETTLE_MS);
  }

  async function glow(): Promise<void> {
    const channel = channelList.item?.channel;
    if (!channel || playing() || el.hidden) return;
    const picture = channel.logo ? await pictures.want(channel.logo, LOGO.width, LOGO.height) : undefined;
    if (channelList.item?.channel === channel && !playing() && !el.hidden) light.show(picture, channel.name);
  }

  /** Yalnızca üstünde durulan kanalın programı istenir. */
  function tell(): void {
    const channel = column === "channels" && !el.hidden ? channelList.item?.channel : undefined;
    if (channel?.id === told?.id) return;
    told = channel;
    programme.show([]);
    clearTimeout(telling);
    if (channel) telling = setTimeout(() => void explain(channel), TELL_MS);
  }

  async function explain(channel: Channel): Promise<void> {
    const list = await programmes(channel);
    if (told?.id === channel.id) programme.show(list);
  }

  function choose(next: Group | undefined, focus: number): void {
    group = next;
    rows = next?.rows() ?? [];
    // Numaralar alt alta hizalı dursun.
    const longest = rows.reduce((most, { channel }) => Math.max(most, channel?.no ?? 0), 0);
    channelHost.style.setProperty("--basamak", String(Math.max(2, String(longest).length)));
    channelList.set(rows, focus);
    settle();
  }

  /** Kanal sütununa geçer; boş listede kategoride kalır. */
  const enter = () => {
    column = rows.length > 0 ? "channels" : "groups";
  };

  function draw(): void {
    const listed = Boolean(group);
    const { problem, lost, at, categories: all, busy } = view();
    groupHost.hidden = channelHost.hidden = keys.hidden = !listed;
    el.classList.toggle("bos", !listed);
    const { status } = top;
    if (lost) status.textContent = lost;
    else if (busy) status.textContent = listed ? "Yenileniyor" : "Bağlanılıyor";
    else if (problem) status.textContent = `${ERROR_TEXT[problem]}${at ? `. Son liste: ${moment.format(at)}` : ""}`;
    else status.textContent = all ? "Gösterilecek kanal yok" : "Bağlanılıyor";
    status.hidden = !troubled();
    empty.hidden = !listed || rows.length > 0;
    empty.textContent = group?.empty ?? "";
    if (!listed) column = "menu";
    top.activate(column === "menu");
    // Son kanalı ya da düğmesi kalkan sütunda odak kalmaz.
    if (listed && (column === "channels" || (column === "menu" && top.stranded))) enter();
    top.activate(column === "menu");
    groupList.activate(listed && column === "groups");
    channelList.activate(listed && column === "channels");
    for (const [row, channel] of drawn) {
      if (row.isConnected) mark(row, channel);
      else drawn.delete(row);
    }
    tell();
  }

  function update(): void {
    const first = !group;
    const { categories, favorites, recent } = view();
    groups = categories?.length ? [
      { id: FAVORITES, name: "Favoriler", rows: () => view().favorites, empty: "Bir kanalda sarı tuşa basın ya da denetimlerden Favori’yi seçin" },
      { id: RECENT, name: "Son izlenenler", rows: () => view().recent, empty: "İzlediğiniz kanallar burada görünür" },
      ...categories.map(({ id, name, channels }) => ({ id, name, rows: () => channels.map((channel) => ({ name: channel.name, channel })) })),
    ] : [];
    const wanted = group?.id ?? (favorites.length > 0 ? FAVORITES : undefined);
    const found = groups.findIndex(({ id }) => id === wanted);
    // Kategori kalktıysa sağlayıcının ilk kategorisi açılır.
    const place = found >= 0 ? found : Math.min(2, groups.length - 1);
    const next = groups[place];
    groupList.set(groups, Math.max(0, place));

    // Yayın sürerken son izlenenlerin sırası değişmez; CH iki kanal arasında gidip gelirdi.
    const frozen = next?.id === RECENT && next.id === group?.id && el.hidden && recent.length > 0;
    if (frozen || (next && next.id === group?.id && same(rows, next.rows()))) {
      group = next;
    } else {
      const held = channelList.item && keyOf(channelList.item);
      const now = next?.rows() ?? [];
      const at = now.findIndex((row) => keyOf(row) === held);
      // Kanal kalktıysa aynı sırada duran komşusu seçilir; kategori kalktıysa ilkinin ilki.
      choose(next, at >= 0 ? at : next?.id === group?.id ? channelList.index : 0);
    }
    if (first && next) enter();
    draw();
  }

  function moved(): void {
    if (column === "groups") choose(groupList.item, 0);
    else settle();
  }

  function press(pressed: Parameters<Screen["press"]>[0]): boolean {
    if (pressed === "back") return false;
    if (column === "menu") {
      if (pressed === "down" && group) enter();
      else top.press(pressed);
      draw();
      return true;
    }
    const list = column === "channels" ? channelList : groupList;
    const item = column === "channels" ? channelList.item : undefined;
    if (pressed === "next" || pressed === "previous") {
      // CH yukarı, listede de yukarı gider.
      if (list.move(pressed === "next" ? -PAGE : PAGE)) moved();
    } else if (pressed === "up" || pressed === "down") {
      if (list.move(pressed === "down" ? 1 : -1)) moved();
      else if (pressed === "up") column = "menu";
    } else if (pressed === "yellow" && item) {
      onFavorite(item);
    } else if (column === "channels") {
      if (pressed === "left") column = "groups";
      if (pressed === "ok" && item?.channel) onOpen(item.channel);
    } else if (pressed === "right" || pressed === "ok") {
      enter();
    }
    draw();
    return true;
  }

  return {
    el,
    update,
    status: () => {
      draw();
      // Arkadaki yayın kesilince zemin yeniden ışıktır.
      void glow();
    },
    reveal: (channel) => {
      const placeIn = (list: Listed[]) => list.findIndex((row) => row.channel?.id === channel.id);
      const here = placeIn(rows);
      if (here >= 0) {
        channelList.move(here - channelList.index);
      } else {
        const place = groups.findIndex(({ id, rows: list }) => id !== FAVORITES && id !== RECENT && placeIn(list()) >= 0);
        if (place < 0) return;
        groupList.set(groups, place);
        choose(groups[place], placeIn(groups[place]!.rows()));
      }
      column = "channels";
      draw();
    },
    get channels() {
      return rows.flatMap(({ channel }) => channel ?? []);
    },
    press,
    shown: () => {
      top.tick();
      ticking = [setInterval(top.tick, 5_000), setInterval(() => told && void explain(told), 60_000)];
      update();
      settle();
    },
    hidden: () => {
      ticking.forEach(clearInterval);
      clearTimeout(settling);
      tell();
    },
  };
}
