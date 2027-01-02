import type { ErrorCode } from "../../../src/core/errors.ts";
import type { Category, Channel, Programme } from "../../../src/core/types.ts";
import { LongList } from "../long-list.ts";
import { make, type Screen } from "../navigation.ts";
import type { Light, Pictures } from "../pictures.ts";
import type { Listed } from "../viewer.ts";
import { type Arranging, quoted, sortChoices } from "./arranging.ts";
import { blankLogo, logoRows } from "./logo.ts";
import { type Hint, hintBar, menu, type Tab, tabItems, type Tabs } from "./menu.ts";
import { optionList } from "./options.ts";
import { programmeCard } from "./programme.ts";
import { ALL_HIDDEN, groupsItem, isAllHidden, isTroubled, troubleItems, troubleText } from "./trouble.ts";
import { undoBar } from "./undo.ts";

/** Ekranın gösterdiği liste. `categories` yoksa hesap daha hiç okunamamıştır; boşsa bütün kategoriler gizlidir. */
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
  /** Yeni gelen hesabın yedeği bekleniyor; yalnızca ana sayfa bekler. */
  restoring?: boolean;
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
  tabs: Tabs;
  hints: Hint[];
  onOpen(channel: Channel): void;
  /** Sarı tuş. Listede olmayan favori yalnızca çıkarılabilir. */
  onFavorite(entry: Listed): void;
  onSearch(): void;
  onRetry(): void;
  onChangeAccount(): void;
  arranging: Arranging;
}

export interface LiveScreen extends Screen {
  /** Liste, favoriler ya da sorun değişti. Odak, kanalın kimliğiyle korunur. */
  update(): void;
  /** Profil değişti; kategori ve odak baştan seçilir. */
  reset(): void;
  /** Yalnızca yayının durumu değişti. */
  status(): void;
  /** Program bilgisini yeniden sorar. */
  tell(): void;
  /** Kanalı, açık listede yoksa kendi kategorisinde odaklar. `home`: her durumda kendi kategorisinde. */
  reveal(channel: Channel, home?: boolean): void;
  /** Kanalı favorilerde odaklar; CH favorilerde ilerler. */
  revealFavorite(channel: Channel): void;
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
const LOGO = { width: 108, height: 62 };
/** Program bilgisi, odak bu kadar durunca istenir. */
const TELL_MS = 300;

const keyOf = ({ name, channel }: Listed): string => channel?.id ?? `?${name}`;
const same = (a: Listed[], b: Listed[]) => a.length === b.length && a.every(({ name, channel }, i) => name === b[i]!.name && channel === b[i]!.channel);

export function liveScreen({ view, pictures, light, playing, current, isFavorite, programmes, tabs, hints, onOpen, onFavorite, onSearch, onRetry, onChangeAccount, arranging }: Deps): LiveScreen {
  let column: "menu" | "groups" | "channels" = "channels";
  let groups: Group[] = [];
  let group: Group | undefined;
  let rows: Listed[] = [];
  /** Gösterecek kategori yoktu, boş favorilerde kalındı; kategori açılınca o gösterilir. */
  let stranded = false;
  let telling: ReturnType<typeof setTimeout> | undefined;
  let ticking: ReturnType<typeof setInterval>[] = [];
  /** Programı gösterilen ya da istenen kanal. */
  let told: Channel | undefined;
  /** Çizilmiş satırlar; yıldız ve oynuyor işareti üstlerinde değişir. */
  const drawn = new Map<HTMLElement, Channel>();

  /** Menüden başka sekmeye geçildi. Arama ve hesap ekranından dönünce ise odak yerinde kalır. */
  let left = false;
  const leave = (tab: Tab) => {
    left = tab !== "search";
    tabs.go(tab);
  };
  const top = menu([
    ...tabItems("live", { ...tabs, go: leave }, () => void (group && enter())),
    ...troubleItems(view, onRetry, onChangeAccount),
    groupsItem(() => isAllHidden(view()), arranging.onAll),
  ]);
  const groupHost = make("kategoriler");
  const channelHost = make("kanallar");
  const empty = make("liste-bos");
  const programme = programmeCard();
  const keys = hintBar(hints);
  const undo = undoBar(() => draw());
  const sorting = optionList();
  const el = make("ekran canli", "", make("perde"), top.el, groupHost, channelHost, empty, programme.el, keys, undo.el, sorting.el);

  // Gösterilene kadar ışık yakmaz, program istemez.
  el.hidden = true;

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
      blankLogo(box, channel);
      const row = make("kanal", "", make("no", String(channel.no ?? "")), box, make("ad", name), make("suruyor"), make("yildiz"));
      logos.add(row, box, channel);
      drawn.set(row, channel);
      mark(row, channel);
      return row;
    },
  });

  const logos = logoRows({ pictures, light, ...LOGO, lit: () => (playing() || el.hidden ? undefined : channelList.item?.channel) });

  function mark(row: HTMLElement, channel: Channel): void {
    row.classList.toggle("favori", isFavorite(channel));
    row.classList.toggle("oynayan", current()?.id === channel.id);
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

  /** Kaçıncı soruş; program saati değişince eskisinin yanıtı boş gelir ve sayılmaz. */
  let asking = 0;
  async function explain(channel: Channel): Promise<void> {
    const mine = ++asking;
    const list = await programmes(channel);
    if (mine === asking && told?.id === channel.id) programme.show(list);
  }

  function choose(next: Group | undefined, focus: number): void {
    group = next;
    rows = next?.rows() ?? [];
    // Numaralar alt alta hizalı dursun.
    const longest = rows.reduce((most, { channel }) => Math.max(most, channel?.no ?? 0), 0);
    channelHost.style.setProperty("--basamak", String(Math.max(2, String(longest).length)));
    channelList.set(rows, focus);
    // Görünmeyen ekranın logoları istenmez; açık ekranınkilerin sırasını bozardı.
    if (!el.hidden) logos.settle();
  }

  /** Kanal sütununa geçer; boş listede kategoride kalır. Gösterecek kategori yoksa onları açan düğmeye gider. */
  const enter = () => {
    column = rows.length > 0 ? "channels" : isAllHidden(view()) ? "menu" : "groups";
  };

  function draw(): void {
    const listed = Boolean(group);
    /** Odak, geri alma şeridinde ya da seçenek listesinde. */
    const away = undo.isOpen || sorting.isOpen;
    groupHost.hidden = channelHost.hidden = !listed;
    keys.hidden = !listed || undo.isOpen;
    el.classList.toggle("bos", !listed);
    const { status } = top;
    const troubled = isTroubled(view());
    status.textContent = troubled ? troubleText(view()) : ALL_HIDDEN;
    status.hidden = !troubled && !isAllHidden(view());
    empty.hidden = !listed || rows.length > 0;
    empty.textContent = group?.empty ?? "";
    if (!listed) column = "menu";
    top.activate(!away && column === "menu");
    // Son kanalı da kalkan sütunda odak kalmaz. Düğmesi kalkan üst satırda kalır: o anda basılan OK kanal açmasın.
    if (listed && column === "channels") enter();
    top.activate(!away && column === "menu");
    groupList.activate(!away && listed && column === "groups");
    channelList.activate(!away && listed && column === "channels");
    for (const [row, channel] of drawn) {
      // Ekran sayfada değilken de satırlar listede durur.
      if (row.parentNode) mark(row, channel);
      else drawn.delete(row);
    }
    tell();
  }

  function update(): void {
    const first = !group;
    const { categories, favorites, recent } = view();
    groups = categories ? [
      { id: FAVORITES, name: "Favoriler", rows: () => view().favorites, empty: "Bir kanalda sarı tuşa basın ya da denetimlerden Favori’yi seçin" },
      { id: RECENT, name: "Son izlenenler", rows: () => view().recent, empty: "İzlediğiniz kanallar burada görünür" },
      ...categories.map(({ id, name, channels }) => ({ id, name, rows: () => channels.map((channel) => ({ name: channel.name, channel })) })),
    ] : [];
    const freed = stranded && groups.length > 2;
    const kept = freed ? undefined : group?.id;
    const wanted = kept ?? (favorites.length > 0 ? FAVORITES : undefined);
    const found = groups.findIndex(({ id }) => id === wanted);
    // Kategori kalktıysa ilk kategori açılır.
    const place = found >= 0 ? found : groups.length > 2 ? 2 : 0;
    stranded = groups.length === 2 && (stranded || found < 0);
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
    if ((first || freed) && next) enter();
    draw();
  }

  function moved(): void {
    if (column === "groups") choose(groupList.item, 0);
    else logos.settle();
  }

  /** Sağlayıcının kategorisi; favoriler ve son izlenenler gizlenmez, taşınmaz. */
  const own = (): Group | undefined => (group && group.id !== FAVORITES && group.id !== RECENT ? group : undefined);

  /** Kategoriyi ve kanalı yeniden seçer. */
  function select(id: string, held: string | undefined): void {
    const place = groups.findIndex((one) => one.id === id);
    if (place < 0) return;
    groupList.set(groups, place);
    choose(groups[place], Math.max(0, groups[place]!.rows().findIndex((row) => keyOf(row) === held)));
  }

  /** Kırmızı tuş: kategori gizlenir, odak komşusuna geçer. */
  function hide({ id, name }: Group): void {
    const was = column;
    const held = channelList.item && keyOf(channelList.item);
    const place = groups.findIndex((one) => one.id === id);
    const beside = groups[place + 1] ?? (place > 2 ? groups[place - 1] : undefined);
    choose(beside, 0);
    arranging.onHide([id], true);
    undo.offer(`${quoted(name)} gizlendi`, () => {
      arranging.onHide([id], false);
      select(id, held);
      column = was;
    });
  }

  function press(pressed: Parameters<Screen["press"]>[0], held: boolean): boolean {
    if (sorting.isOpen) {
      sorting.press(pressed, held);
      draw();
      return true;
    }
    if (undo.isOpen && undo.press(pressed)) {
      draw();
      return true;
    }
    if (pressed === "back") return false;
    if (pressed === "blue" && group) {
      onSearch();
      return true;
    }
    if (column === "menu") {
      if (pressed === "down" && group) {
        enter();
        if (column === "menu") column = "groups";
      } else {
        top.press(pressed);
      }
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
    } else if (pressed === "red" && own() && arranging.ready()) {
      hide(own()!);
    } else if (pressed === "green" && arranging.ready()) {
      const chosen = own();
      sorting.open(() => sortChoices(arranging, chosen), true);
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
    reset: () => {
      group = undefined;
      update();
    },
    tell: () => void (told && explain(told)),
    status: () => {
      draw();
      // Arkadaki yayın kesilince zemin yeniden ışıktır.
      void logos.glow();
    },
    reveal: (channel, home = false) => {
      const placeIn = (list: Listed[]) => list.findIndex((row) => row.channel?.id === channel.id);
      const here = placeIn(rows);
      if (here >= 0 && !(home && (group?.id === FAVORITES || group?.id === RECENT))) {
        channelList.move(here - channelList.index);
      } else {
        const found = groups.findIndex(({ id, rows: list }) => id !== FAVORITES && id !== RECENT && placeIn(list()) >= 0);
        // Kategorisi gizliyse ve açık liste boşaldıysa ilk kategori açılır; CH'nin ilerleyeceği bir liste olsun.
        const place = found < 0 && home && rows.length === 0 && groups.length > 2 ? 2 : found;
        if (place < 0) return;
        groupList.set(groups, place);
        choose(groups[place], Math.max(0, placeIn(groups[place]!.rows())));
      }
      column = "channels";
      draw();
    },
    revealFavorite: (channel) => {
      const place = groups.findIndex(({ id }) => id === FAVORITES);
      const at = groups[place]?.rows().findIndex((row) => row.channel?.id === channel.id) ?? -1;
      if (at < 0) return;
      groupList.set(groups, place);
      choose(groups[place], at);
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
      // Menüden başka sekmeye geçilmişti; dönünce odak listededir.
      if (left && group) enter();
      left = false;
      update();
      logos.settle();
    },
    hidden: () => {
      ticking.forEach(clearInterval);
      undo.close();
      sorting.close();
      logos.stop();
      tell();
    },
  };
}
