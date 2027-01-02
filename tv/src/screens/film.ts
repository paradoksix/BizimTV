import type { FilmState } from "../film.ts";
import { Hold } from "../hold.ts";
import { reconnectingText, SILENT_TEXT, STALLED_TEXT } from "../messages.ts";
import { type Action, make, type Screen } from "../navigation.ts";
import type { Light, Picture } from "../pictures.ts";
import type { Shape } from "../player.ts";
import { TimeEntry } from "../time-entry.ts";
import type { Track } from "../tracks.ts";
import type { SubtitleLook } from "../types.ts";
import { type Choice, nameOfTrack, optionList, shapeChoices, shapeName, trackChoices } from "./options.ts";
import { lookChoices, SAMPLE_TEXT, subtitleBox } from "./subtitle-look.ts";

/** Oynayan filmin ya da bölümün ekranda görünen bilgisi. */
export interface FilmView {
  name: string;
  /** "2. sezon 5. bölüm · Adı" */
  episode?: string;
  poster?: Promise<Picture | undefined>;
}

/** Bölüm biterken köşede görünen sıradaki bölüm. */
export interface Upcoming {
  /** "6. bölüm · Adı" */
  title: string;
  seconds: number;
}

interface Deps {
  light: Light;
  onToggle(): void;
  onSeek(ms: number): void;
  /** Verilen konuma. */
  onGo(ms: number): void;
  onRetry(): void;
  onLeave(): void;
  onHidden(): void;
  /** Favoriyi değiştirir, yeni durumu döndürür. */
  onFavorite(): boolean;
  shape(): Shape;
  onShape(shape: Shape): void;
  tracks(): Track[];
  chosen(type: Track["type"]): Track | undefined;
  /** `undefined`: altyazı kapalı. */
  onTrack(type: Track["type"], track: Track | undefined): void;
  /** Sıradaki bölüm biliniyor mu. */
  hasNext(): boolean;
  onNext(): void;
  /** Sayım sürüyorsa sıradaki bölüm. */
  upcoming(): Upcoming | undefined;
  /** Karttan hemen geçildi. */
  onSkip(): void;
  /** Kart kapatıldı; bölüm sonuna kadar izlenecek. */
  onDismiss(): void;
  look(): SubtitleLook | undefined;
  onLook(look: SubtitleLook): void;
}

export interface FilmScreen extends Screen {
  /** Açılacak film; durumu sonra gelir. */
  show(view: FilmView): void;
  state(state: FilmState): void;
  subtitle(text: string): void;
  /** Süresi bilinmeyen bölüm bitti: sıradakini söyler, vazgeçilmezse `ms` sonra açar. */
  offer(title: string, ms: number): void;
  /** Sayımı bırakır; sürüyorduysa `true`. */
  cancel(): boolean;
}

const OPEN_MS = 5_000;
const SILENT_MS = 8_000;
const NOTICE_MS = 2_000;
/** Seçenek listesi açıkken denetimler daha geç kapanır. Görünüm ayarlanırken filmin konuşması da beklenebilir. */
const CHOOSING_MS = 20_000;
const TUNING_MS = 60_000;
const clock = new Intl.DateTimeFormat("tr-TR", { hour: "2-digit", minute: "2-digit" });

/** 1:05:09 ya da 5:09. */
export function timeText(ms: number): string {
  const seconds = Math.floor(ms / 1_000);
  const two = (value: number) => String(value).padStart(2, "0");
  const [hours, minutes] = [Math.floor(seconds / 3_600), Math.floor(seconds / 60) % 60];
  return hours > 0 ? `${hours}:${two(minutes)}:${two(seconds % 60)}` : `${minutes}:${two(seconds % 60)}`;
}

/** Tam ekran film: denetimler, altyazı, açılma ve durma. */
export function filmScreen(deps: Deps): FilmScreen {
  const { light } = deps;
  let current: FilmState = { kind: "idle" };
  let view: FilmView = { name: "" };
  let open = false;
  /** Odak ilerleme çizgisindeyse yoktur. */
  let chosen: number | undefined;
  let failedChoice = 0;
  let closing: ReturnType<typeof setTimeout> | undefined;
  /** Süre sayı tuşuyla sorulmaya başlandı. */
  let typed = false;
  let quiet: ReturnType<typeof setTimeout> | undefined;
  let noticed: ReturnType<typeof setTimeout> | undefined;

  const opening = make("aciliyor-logo");
  const foot = make("aciliyor-alt", "", make("aciliyor-ad"), make("aciliyor-durum", "Açılıyor"));
  const reason = make("hata-metni");
  const code = make("hata-kodu");
  const failedButtons = [make("dugme buyuk", "Yeniden dene"), make("dugme buyuk", "Geri dön")];
  const failed = make("hata", "", reason, code, make("dugmeler", "", ...failedButtons));
  const waiting = make("bekleniyor");
  const silent = make("sessiz", SILENT_TEXT);
  const notice = make("bildirim");
  const subtitle = subtitleBox();
  /** Filmin söylediği altyazı; görünüm ayarlanırken yoksa örneği yazar. */
  let said = "";

  const soonTitle = make("sonraki-adi");
  const soonCount = make("sonraki-sayi");
  const soonButton = make("dugme", "Şimdi aç");
  const soon = make("sonraki", "", make("sonraki-ust", "", make("", "Sıradaki bölüm"), soonCount), soonTitle, soonButton);

  const entryDigits = make("haneler");
  const entryBox = make("zamana-git", "", make("", "Şu dakikaya git"), entryDigits);
  let entry: TimeEntry | undefined;
  const hold = new Hold();

  const nextLabel = make("baslik", "Sıradaki bölüm");
  const nextTitle = make("ust-not");
  const nextIn = make("sayim");
  const next = make("siradaki", "", nextLabel, nextTitle, nextIn, make("dugmeler", "", make("dugme buyuk odak", "Şimdi aç")));
  next.hidden = true;
  let counting: ReturnType<typeof setInterval>[] = [];

  const time = make("saat");
  const title = make("baslik");
  const episode = make("bolum-adi");
  const passed = make("gecen");
  const left = make("kalan-sure");
  const filled = make("ilerleme-dolu");
  const line = make("cizgi", "", make("ilerleme", "", filled));
  line.setAttribute("aria-label", "İlerleme");
  const sign = make("durakladi");
  const sound = make("deger");
  const caption = make("deger");
  const shape = make("deger");
  const menu = optionList();
  const of = (type: Track["type"]) => deps.tracks().filter((track) => track.type === type);

  type What = "audio" | "subtitle" | "shape";
  const offers = (what: What) => (what === "audio" ? of("AUDIO").length > 1 : what === "shape" || of("TEXT").length > 0);
  function choicesOf(what: What): Choice[] {
    if (what === "shape") return shapeChoices(deps.shape(), deps.onShape);
    if (what === "audio") return trackChoices(of("AUDIO"), deps.chosen("AUDIO"), (track) => deps.onTrack("AUDIO", track));
    const now = deps.chosen("TEXT");
    return [{ label: "Görünüm", more: () => lookChoices(deps.look(), deps.onLook) }, { label: "Kapalı", chosen: now === undefined, pick: () => deps.onTrack("TEXT", undefined) }, ...trackChoices(of("TEXT"), now, (track) => deps.onTrack("TEXT", track))];
  }
  const button = (el: HTMLElement, shown: () => boolean, run: () => void) => ({ el, shown, run });
  const buttons = [
    button(make("dugme", "", make("", "Ses"), sound), () => offers("audio"), () => menu.open(() => choicesOf("audio"), false)),
    button(make("dugme", "", make("", "Altyazı"), caption), () => offers("subtitle"), () => menu.open(() => choicesOf("subtitle"), false)),
    button(make("dugme", "", make("", "Görüntü"), shape), () => true, () => menu.open(() => choicesOf("shape"), false)),
    button(make("dugme", "Zamana git"), () => current.kind === "playing" && current.total > 0, ask),
    button(make("dugme", "Sonraki bölüm"), deps.hasNext, deps.onNext),
  ];
  const controls = make("denetimler", "", time, make("denetim-ustu", "", title, episode, make("zaman", "", sign, passed, line, left)), make("dugmeler", "", ...buttons.map(({ el }) => el)), menu.el, entryBox);
  const el = make("ekran oynatici film", "", make("golge"), opening, foot, failed, next, soon, subtitle.el, waiting, silent, controls, notice);
  notice.hidden = true;

  const offered = () => buttons.filter(({ shown }) => shown());

  function draw(): void {
    const { kind } = current;
    opening.hidden = foot.hidden = kind !== "opening";
    failed.hidden = kind !== "stopped";
    failedButtons.forEach((one, i) => one.classList.toggle("odak", i === failedChoice));
    const busy = current.kind === "playing" && (current.stalled || current.seeking);
    waiting.hidden = kind !== "reconnecting" && !busy;
    waiting.textContent = current.kind === "reconnecting" ? reconnectingText(current.offline) : STALLED_TEXT;
    controls.hidden = !open;
    el.classList.toggle("golgeli", open);

    const upcoming = current.kind === "playing" && !menu.isOpen && !entry ? deps.upcoming() : undefined;
    soon.hidden = !upcoming;
    soonTitle.textContent = upcoming?.title ?? "";
    soonCount.textContent = upcoming ? String(upcoming.seconds) : "";
    // Denetimler açıkken odak onlardadır.
    soonButton.classList.toggle("odak", !open);
    el.classList.toggle("sonrakili", upcoming !== undefined);

    // Görünüm ayarlanırken denetimler çekilir; altyazı filmin üstünde, gerçek yerinde görünür.
    const tuning = menu.level > 1;
    el.classList.toggle("altyazi-ayari", tuning);
    subtitle.look(deps.look());
    subtitle.show(said || (tuning ? SAMPLE_TEXT : ""));
    el.classList.toggle("secenekli", menu.isOpen || entry !== undefined);
    entryBox.hidden = !entry;
    entryDigits.replaceChildren(...(entry?.groups ?? []).flatMap((group, i) => [
      ...(i > 0 ? [make("iki-nokta", ":")] : []),
      ...group.map(({ digit, focused }) => make(focused ? "rakam odak" : "rakam", String(digit))),
    ]));
    if (!open || current.kind !== "playing") return;

    const { ms, total, paused } = current;
    time.textContent = clock.format();
    passed.textContent = timeText(ms);
    left.textContent = total > 0 ? `-${timeText(Math.max(0, total - ms))}` : "";
    filled.style.transform = `scaleX(${total > 0 ? Math.min(1, ms / total).toFixed(4) : 0})`;
    sign.classList.toggle("surer", !paused);
    sound.textContent = nameOfTrack(of("AUDIO"), deps.chosen("AUDIO"));
    caption.textContent = nameOfTrack(of("TEXT"), deps.chosen("TEXT")) || "Kapalı";
    shape.textContent = shapeName(deps.shape());
    const shown = offered();
    if (chosen !== undefined) chosen = Math.min(chosen, shown.length - 1);
    const elsewhere = menu.isOpen || entry !== undefined;
    line.classList.toggle("odak", !elsewhere && chosen === undefined);
    for (const one of buttons) {
      one.el.hidden = !shown.includes(one);
      one.el.classList.toggle("odak", !elsewhere && chosen !== undefined && one === shown[chosen]);
    }
  }

  function close(): void {
    clearTimeout(closing);
    menu.close();
    entry = undefined;
    open = false;
    chosen = undefined;
    draw();
  }

  /** Denetimleri açar ya da açık tutar. Duraklamışken kendiliğinden kapanmazlar. */
  function touch(): void {
    open = true;
    clearTimeout(closing);
    // Yazılan süre yarıda kaybolmasın.
    if (!(current.kind === "playing" && current.paused) && !entry) closing = setTimeout(close, [OPEN_MS, CHOOSING_MS, TUNING_MS][Math.min(menu.level, 2)]);
  }

  /** Gidilecek süreyi sorar. */
  function ask(): void {
    if (current.kind !== "playing" || current.total === 0) return;
    entry = new TimeEntry(current.ms, current.total);
    touch();
  }

  /** Süre yazılırken bütün tuşlar onundur. */
  function enter(action: Action): void {
    if (action === "left" || action === "right") entry!.move(action === "right" ? 1 : -1);
    if (action === "up" || action === "down") entry!.change(action === "up" ? 1 : -1);
    if (action.startsWith("digit")) entry!.type(Number(action.slice(5)));
    if (action === "ok") deps.onGo(entry!.ms);
    if (action === "ok" || action === "back") {
      entry = undefined;
      chosen = undefined;
      // Sayı tuşuyla açıldıysa vazgeçince film olduğu gibi sürer.
      if (action === "back" && typed) return close();
      touch();
    }
  }

  function tell(text: string): void {
    notice.textContent = text;
    notice.hidden = false;
    clearTimeout(noticed);
    noticed = setTimeout(() => (notice.hidden = true), NOTICE_MS);
  }

  function cancel(): boolean {
    const was = counting.length > 0;
    counting.forEach(clearInterval);
    counting = [];
    next.hidden = true;
    return was;
  }

  function press(action: Action, held: boolean): boolean {
    if (counting.length > 0) {
      if (action === "ok") {
        cancel();
        deps.onNext();
      }
      return action !== "back";
    }
    if (current.kind === "stopped") {
      if (action === "left" || action === "right") failedChoice = action === "right" ? 1 : 0;
      if (action === "ok") (failedChoice === 0 ? deps.onRetry : deps.onLeave)();
      return action !== "back";
    }
    if (action === "yellow") {
      tell(deps.onFavorite() ? "Favorilere eklendi" : "Favorilerden çıkarıldı");
      return true;
    }
    if (current.kind !== "playing") return action !== "back";

    if (entry) {
      enter(action);
      return true;
    }
    if (action.startsWith("digit") && !menu.isOpen && current.total > 0) {
      typed = !open;
      ask();
      enter(action);
      return true;
    }
    if (!open && deps.upcoming()) {
      if (action === "ok" || action === "back") {
        (action === "ok" ? deps.onSkip : deps.onDismiss)();
        return true;
      }
    }

    const wanted: What | undefined = action === "red" ? "audio" : action === "green" ? "subtitle" : action === "blue" ? "shape" : undefined;
    if (wanted) {
      if (menu.isOpen) close();
      else if (offers(wanted)) {
        // Renkli tuşla açılan liste kapanınca denetimler de kapanır.
        const direct = !open;
        menu.open(() => choicesOf(wanted), direct);
        touch();
      }
      return true;
    }
    if (menu.isOpen) {
      if (menu.press(action, held)) close();
      else touch();
      return true;
    }
    if (action === "back") {
      if (!open) return false;
      close();
      return true;
    }
    const onLine = !open || chosen === undefined;
    if (action === "ok") {
      touch();
      if (onLine) deps.onToggle();
      else {
        typed = false;
        offered()[chosen!]!.run();
        if (menu.isOpen) touch();
      }
    } else if (action === "left" || action === "right") {
      const way = action === "right" ? 1 : -1;
      touch();
      if (onLine) deps.onSeek(way * hold.step(performance.now(), held, current.total));
      else chosen = Math.max(0, Math.min(chosen! + way, offered().length - 1));
    } else if (action === "up" || action === "down") {
      // İlk basış yalnızca açar.
      if (open) chosen = action === "down" ? (chosen ?? 0) : undefined;
      touch();
    }
    return true;
  }

  return {
    el,
    show: (shown) => {
      view = shown;
      opening.textContent = shown.name;
      foot.firstElementChild!.textContent = shown.episode ?? "";
      title.textContent = shown.name;
      episode.textContent = shown.episode ?? "";
      light.show(undefined, shown.name);
      void shown.poster?.then((picture) => picture && view === shown && !el.hidden && light.show(picture, shown.name));
    },
    state: (state) => {
      const before = current;
      current = state;
      const playing = state.kind === "playing";
      if (!playing) close();
      // Duraklayınca ne izlendiği ve nerede kalındığı görünür.
      if (playing && state.paused && !(before.kind === "playing" && before.paused)) touch();
      if (playing && !state.paused && before.kind === "playing" && before.paused && open) touch();
      if (!playing) {
        clearTimeout(quiet);
        silent.hidden = true;
      } else if (before.kind !== "playing") {
        silent.hidden = !state.silent;
        quiet = setTimeout(() => (silent.hidden = true), SILENT_MS);
      }
      if (state.kind === "stopped") {
        reason.textContent = state.text;
        code.textContent = state.code;
        failedChoice = 0;
      }
      draw();
    },
    offer: (title, ms) => {
      cancel();
      nextTitle.textContent = title;
      const until = performance.now() + ms;
      const tick = () => (nextIn.textContent = `${Math.max(1, Math.ceil((until - performance.now()) / 1_000))} saniye sonra açılır`);
      tick();
      next.hidden = false;
      counting = [setInterval(tick, 250), setTimeout(() => {
        cancel();
        deps.onNext();
      }, ms)];
    },
    cancel,
    subtitle: (text) => {
      said = text;
      draw();
    },
    press: (action, held) => {
      const used = press(action, held);
      if (!el.hidden) draw();
      return used;
    },
    hidden: () => {
      cancel();
      close();
      deps.onHidden();
    },
  };
}
