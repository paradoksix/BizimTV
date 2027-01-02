import { ERROR_TEXT, type ErrorCode } from "../../../src/core/errors.ts";
import type { BackupState } from "../backup.ts";
import { LongList } from "../long-list.ts";
import { make, type Screen } from "../navigation.ts";
import type { Light } from "../pictures.ts";
import type { TvSettings } from "../types.ts";
import { menu, tabItems, type Tabs } from "./menu.ts";
import { type Choice, choiceRow, cycle, ON_OFF, optionList } from "./options.ts";
import { lookChoices, SAMPLE_TEXT, subtitleBox } from "./subtitle-look.ts";

interface Deps {
  tabs: Tabs;
  light: Light;
  settings(): TvSettings;
  onChange(change: Partial<TvSettings>): void;
  /** Açık profilin adı ve profil sayısı. */
  profile(): { name: string; count: number };
  onPeople(): void;
  onGroups(): void;
  lists(): ListState;
  /** Kanalları, filmleri ve dizileri yeniler. */
  onRefresh(): void;
  backup(): BackupState;
  /** TV daha önce sunucuya bağlanmıştı. */
  wasLinked(): boolean;
  /** Hemen yedekler; bağlı değilse bağlama ekranını açar. */
  onBackup(): void;
  onAccount(): void;
  onRemoveAccount(): void;
  onErase(): void;
  version: string;
  onAbout(): void;
  onDiagnosis(): void;
}

/** Yayın listesinin durumu. */
export interface ListState {
  /** Kanalların son okunduğu an. */
  at?: number;
  busy: boolean;
  problem?: ErrorCode;
  /** Okunamayan film ya da dizi listesi. */
  unread: string[];
}

export const moment = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });

/** Bağlanması gereken TV. */
export const needsLink = ({ kind }: BackupState): boolean => kind === "off" || kind === "removed";

function backupRow(state: BackupState, wasLinked: boolean, asked: boolean): { value: string; note: string } {
  const what = "Favoriler, kalınan yerler, ayarlar ve profiller kendi sunucunuzda yedeklenir; IPTV şifresi yedeğe girmez.";
  if (state.kind === "removed" && wasLinked) return { value: "Kaldırıldı", note: "Bu TV sunucudan kaldırıldı. Yeniden bağlamak için OK’a basın." };
  if (needsLink(state)) return { value: "Bağlı değil", note: `${what} Bağlamak için OK’a basın.` };
  if (state.kind === "reading") return { value: "Bakılıyor", note: what };
  if (state.kind === "waiting") return { value: "Bekliyor", note: "Sunucuya ulaşılamıyor. Değişiklikler TV’de durur, kendiliğinden yeniden denenir." };
  if (state.kind === "refused") return { value: "Yedeklenemedi", note: `Sunucu yedeği almadı (${state.code}). Kendiliğinden yeniden denenir.` };
  return { value: "at" in state && state.at ? moment.format(state.at) : "Açık", note: asked ? "Yedek güncel." : `${what} Hemen yedeklemek için OK’a basın.` };
}

function listRow({ at, busy, problem, unread }: ListState): { value: string; note: string } {
  const value = busy ? "Yenileniyor" : at ? moment.format(at) : "Okunamadı";
  const wrong = problem ? ERROR_TEXT[problem] : unread.length > 0 ? `${unread.join(" ve ")} listesi yenilenemedi` : undefined;
  if (wrong && !busy) return { value, note: `${wrong}. ${at ? "Son okunan liste duruyor. " : ""}Yeniden denemek için OK’a basın.` };
  return { value, note: "Kanallar, filmler ve diziler 12 saatte bir kendiliğinden yenilenir. Şimdi yenilemek için OK’a basın." };
}

/** Sıradaki bölüm, bölümün bitmesine bu kadar saniye kala sayılmaya başlar. */
const DEFAULT_LEAD = 10;
const LEADS = [5, 10, 15, 20, 30, 45, 60, 90, 120].map((seconds) => [seconds, `${seconds} saniye`] as const);
/** Bilinmeyen kayıt ilk değere döner. */
const leadOf = ({ lead = DEFAULT_LEAD }: TvSettings): number => (LEADS.some(([seconds]) => seconds === lead) ? lead : DEFAULT_LEAD);

const DEFAULT_BUFFER = 6;
const BUFFERS = [4, 6, 10, 15].map((seconds) => [seconds, `${seconds} saniye`] as const);
/** Kopan yayının sürmesi için dolacak tampon. Bilinmeyen kayıt ilk değere döner. */
export const bufferSec = ({ buffer = DEFAULT_BUFFER }: TvSettings): number => (BUFFERS.some(([seconds]) => seconds === buffer) ? buffer : DEFAULT_BUFFER);

const SHIFT = { step: 30, most: 720 };
/** Program saatlerine eklenen dakika. Bilinmeyen kayıt kaydırmaz. */
export const shiftMin = ({ shift = 0 }: TvSettings): number => (shift % SHIFT.step === 0 && Math.abs(shift) <= SHIFT.most ? shift : 0);

/** "+1 saat 30 dakika" */
export function shiftName(minutes: number): string {
  if (minutes === 0) return "Kaydırma yok";
  const [hours, rest] = [Math.floor(Math.abs(minutes) / 60), Math.abs(minutes) % 60];
  return `${minutes < 0 ? "-" : "+"}${[...(hours ? [`${hours} saat`] : []), ...(rest ? [`${rest} dakika`] : [])].join(" ")}`;
}

type Row = Choice & { note: string };

/** Ayarlar. Sağ, Sol ve OK değeri değiştirir; değişiklik hemen geçerlidir. */
export function settingsScreen(deps: Deps): Screen & { update(): void } {
  const { tabs, light, settings, onChange } = deps;
  /** "Yedek"te OK'a basıldı; sonucu yazar. */
  let asked = false;
  let inMenu = false;
  let ticking: ReturnType<typeof setInterval> | undefined;

  const top = menu(tabItems("settings", tabs, () => (inMenu = false)));
  const host = make("ayarlar");
  const part = make("ayar-bolumu");
  const text = make("");
  const note = make("ayar-notu", "", part, text);
  const main = make("", "", top.el, host, note);
  /** Altyazının görünümü, filmdeki gibi bütün ekranda denenir. */
  const looks = optionList();
  const sample = subtitleBox();
  const scene = make("ayar-sahnesi", "", sample.el, looks.el);
  const el = make("ekran ayar-ekrani", "", main, scene);
  const list = new LongList<Row>(host, { rowHeight: 98, rows: 8, draw: (row) => choiceRow("ayar", row) });

  /** Bölümler; satırlar art arda dizilir, bölümün adı açıklamanın üstünde yazar. */
  function parts(): [string, Row[]][] {
    const now = settings();
    const auto = now.auto ?? true;
    const shift = shiftMin(now);
    const { name, count } = deps.profile();
    return [["Oynatma", [
      { label: "Sonraki bölümü kendiliğinden aç", note: "Dizide bölüm bitince sıradaki açılır. Kapalıyken bölüm listesine dönülür.", ...cycle(ON_OFF, auto, (value) => onChange({ auto: value })) },
      ...(auto ? [{ label: "Geri sayım", note: "Bölümün bitmesine bu kadar kala sağ altta sıradaki bölüm görünür ve sayım başlar.", ...cycle(LEADS, leadOf(now), (lead) => onChange({ lead })) }] : []),
      { label: "Kopmaya karşı tampon", note: "Kopan yayın bu kadar veri dolunca sürer. Yüksek değer yeniden kopmayı azaltır, dönüşü uzatır. Kanal ve film açılışını etkilemez.", ...cycle(BUFFERS, bufferSec(now), (buffer) => onChange({ buffer })) },
    ]], ["Görünüm", [
      {
        label: "Altyazı görünümü",
        note: "Boyut, yazı tipi, renk, kenar, zemin ve ekrandaki yeri. Film oynarken altyazı listesinden de değişir.",
        more: () => lookChoices(settings().look, (look) => onChange({ look })),
      },
      { label: "Kategoriler", note: "İzlemediğiniz kategorileri gizleyin, sıralarını değiştirin, yetişkin kategorilerini açın ya da kapatın.", act: deps.onGroups },
    ]], ["Yayın listesi", [
      {
        label: "Program saati",
        note: "Programlar yayından bir saat erken yazıyorsa +1 saat seçin.",
        value: shiftName(shift),
        // Uçta durur; basılı tutulunca öteki uca atlamasın.
        change: (way) => onChange({ shift: Math.max(-SHIFT.most, Math.min(shift + way * SHIFT.step, SHIFT.most)) }),
      },
      { label: "Listeyi yenile", ...listRow(deps.lists()), act: deps.onRefresh },
    ]], ["Kişiler ve yedek", [
      { label: "Profiller", value: name, note: "Evdeki herkesin favorileri, kaldığı yerler ve altyazı ayarı ayrı olur.", act: deps.onPeople },
      ...(count > 1 ? [{ label: "Açılışta kim izliyor diye sor", note: "Kapalıyken ViTV son kullanılan profille açılır.", ...cycle(ON_OFF, now.ask ?? false, (ask) => onChange({ ask })) }] : []),
      {
        label: "Yedek",
        ...backupRow(deps.backup(), deps.wasLinked(), asked),
        act: () => {
          asked = true;
          deps.onBackup();
        },
      },
    ]], ["Hesap", [
      { label: "Hesabı değiştir", note: "Yeni hesap gelene kadar şimdiki kullanılır.", act: deps.onAccount },
      { label: "Hesabı sil", note: "IPTV hesabı ve kanal listesi TV’den silinir. Favoriler ve profiller kalır.", act: deps.onRemoveAccount },
      { label: "Her şeyi sil", note: "ViTV ilk kurulduğu hâline döner. Sunucudaki yedek durur.", act: deps.onErase },
    ]], ["Hakkında", [
      { label: "Hakkında", value: deps.version, note: "Sürüm, TV modeli ve yazı tiplerinin lisansı.", act: deps.onAbout },
      { label: "Tanılama", note: "Bir sorun olduğunda bakılacak yer: son yayının bilgisi, program bilgisi sınaması ve son olaylar.", act: deps.onDiagnosis },
    ]]];
  }

  function draw(): void {
    main.hidden = looks.isOpen;
    scene.hidden = !looks.isOpen;
    sample.look(settings().look);
    sample.show(SAMPLE_TEXT);
    const all = parts();
    list.set(all.flatMap(([, rows]) => rows), list.index);
    list.activate(!inMenu);
    top.activate(inMenu);
    const { item } = list;
    part.textContent = all.find(([, rows]) => rows.some((row) => row === item))?.[0] ?? "";
    text.textContent = item?.note ?? "";
  }

  return {
    el,
    update: draw,
    press: (action, held) => {
      if (looks.isOpen) {
        looks.press(action, held);
      } else if (action === "back") {
        return false;
      } else if (inMenu) {
        if (action === "down") inMenu = false;
        else top.press(action);
      } else if (action === "up" || action === "down") {
        asked = false;
        if (!list.move(action === "down" ? 1 : -1) && action === "up") inMenu = true;
      } else if (action === "ok" && list.item?.more) {
        looks.open(list.item.more, true);
      } else if (action === "ok" && list.item?.act) {
        list.item.act();
      } else if (action === "left" || action === "right" || action === "ok") {
        list.item?.change?.(action === "left" ? -1 : 1);
      }
      if (!el.hidden) draw();
      return true;
    },
    shown: () => {
      light.off();
      top.tick();
      ticking = setInterval(top.tick, 5_000);
      inMenu = false;
      asked = false;
      draw();
    },
    hidden: () => {
      clearInterval(ticking);
      looks.close();
    },
  };
}

export const leadMs = (settings: TvSettings): number => leadOf(settings) * 1_000;
