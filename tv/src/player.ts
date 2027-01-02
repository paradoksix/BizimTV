import type { AvPlay } from "./platform.ts";
import { languageOf, type Track } from "./tracks.ts";

export type PlayerState =
  | { kind: "idle" }
  | { kind: "opening" }
  /** `index`: tutan adresin sırası. `silent`: TV'nin çalabildiği ses izi yok. */
  | { kind: "playing"; index: number; silent: boolean }
  | { kind: "failed"; code: string };

/** Görüntünün ekrana yerleşmesi. */
export type Shape = "auto" | "fit" | "fill";

const MODES = { auto: "PLAYER_DISPLAY_MODE_AUTO_ASPECT_RATIO", fit: "PLAYER_DISPLAY_MODE_LETTER_BOX", fill: "PLAYER_DISPLAY_MODE_FULL_SCREEN" } as const;

const BUFFER_SEC = 4;
/** Ağır 4K kanal 8 saniyede açılıyordu. */
const OPENING_MS = 20_000;
/** TV kapatma komutunu hazırlanırken dinlemezse bu aralıkla yeniden verilir. */
const CLOSING_MS = 500;
/** Bazı dosyalarda sarma yanıtı hiç gelmez (yol haritası, 6. bölüm). */
const SEEKING_MS = 10_000;
/** TV başa sarmayı uygulamaz; sona sarılan film de hemen biterdi. */
const FIRST_MS = 1_000;
const TAIL_MS = 5_000;

/** Sarılabilecek en yakın konum. `total` bilinmiyorsa 0'dır. */
export const within = (ms: number, total: number): number => Math.max(FIRST_MS, total > 0 ? Math.min(ms, total - TAIL_MS) : ms);

interface Extras {
  /** Sarma bitti. Olmadıysa film eski yerinde sürer. */
  onSought?(done: boolean): void;
  /** `ms`: ekranda kalacağı süre. Resim türü altyazıda metin boştur. */
  onSubtitle?(text: string, ms: number): void;
}

/** İzin dili; bilgisi okunamayan iz yine listelenir. */
function languageIn(extra: string): string | undefined {
  try {
    const { language, track_lang } = JSON.parse(extra) as { language?: unknown; track_lang?: unknown };
    return languageOf(language || track_lang);
  } catch {
    return undefined;
  }
}

/** Oynayan yayının teknik bilgisi; okunamayan alan bulunmaz. */
export interface StreamFacts {
  width?: number;
  height?: number;
  /** Görüntü ve sesin biçimi: "H264", "AACL". */
  video?: string;
  audio?: string;
  /** Sesin kanal sayısı. */
  channels?: number;
}

/** Yalnızca kısa sayı ve kodlar alınır: dosyanın içinden gelen serbest metin ekrana taşınmaz. */
export function factsOf(av: AvPlay): StreamFacts {
  const fields = (type: Track["type"] | "VIDEO"): Record<string, unknown> => {
    try {
      return JSON.parse(av.getCurrentStreamInfo().find((track) => track.type === type)?.extra_info ?? "{}") ?? {};
    } catch {
      return {};
    }
  };
  const count = (value: unknown, pattern: RegExp) => (pattern.test(String(value)) && Number(value) > 0 ? Number(value) : undefined);
  const kind = (value: unknown) => (typeof value === "string" && /^[\w.-]{1,12}$/.test(value.trim()) ? value.trim() : undefined);
  const [video, audio] = [fields("VIDEO"), fields("AUDIO")];
  const facts = {
    width: count(video.Width, /^\d{1,5}$/),
    height: count(video.Height, /^\d{1,5}$/),
    video: kind(video.fourCC),
    audio: kind(audio.fourCC),
    channels: count(audio.channels, /^\d{1,2}$/),
  };
  return Object.fromEntries(Object.entries(facts).filter(([, value]) => value !== undefined));
}

/** Yalnızca hata adı ya da kodu alınır; iletinin metni yayın adresini taşır. */
function codeOf(error: unknown): string {
  const name = typeof error === "string" ? error : (error as { name?: unknown } | undefined)?.name;
  return typeof name === "string" && /^\w{1,60}$/.test(name) ? name : "UNKNOWN";
}

/** TV'nin tek oynatıcısını en son açan. Canlı yayın ve film onu sırayla kullanır; biri ötekinin yayınını kapatmaz. */
const owners = new WeakMap<AvPlay, Player>();

/**
 * Tek yayın açar. Eskisi tam kapanmadan yenisi açılmaz: hesap tek bağlantılı olabilir.
 * En son istek kazanır; eski yayının geç gelen yanıtları yok sayılır.
 */
export class Player {
  readonly #av: AvPlay;
  readonly #onState: (state: PlayerState) => void;
  readonly #onProgress: (ms: number) => void;
  /** Açılması istenen yayının adresleri. */
  #wanted: string[] | undefined;
  /** Denenen ya da sıradaki adres. */
  #index = 0;
  #bufferSec = BUFFER_SEC;
  #reached = false;
  /** Eski çözünürlüklü kanalların noktaları kare değildir; otomatik seçilmezse insanlar ince görünür. */
  #shape: Shape = "auto";
  /** Şu anki yayın; her açılışta yenilenir. */
  #session: object | undefined;
  #timer: ReturnType<typeof setTimeout> | undefined;
  readonly #extras: Extras;
  /** Şu anki yayın oynamaya başladı. */
  #started = false;
  #from = 0;
  /** Süren sarma ve arkasından istenen. Sürerken TV başka komut kabul etmez. */
  #seeking = false;
  #next: number | undefined;
  #seekTimer: ReturnType<typeof setTimeout> | undefined;
  /** Sarma bitince ya da film sürünce uygulanacaklar. */
  #paused = false;
  #selected = new Map<Track["type"], Track>();
  #tracks: Track[] = [];

  /** `onProgress`: oynayan yayının süresi; ilerlemese de TV'nin her bildirişinde gelir. */
  constructor(av: AvPlay, onState: (state: PlayerState) => void, onProgress: (ms: number) => void = () => {}, extras: Extras = {}) {
    this.#extras = extras;
    this.#av = av;
    this.#onState = onState;
    this.#onProgress = onProgress;
  }

  /** Adresler sırayla denenir; oynamaya başlayan yayın kesilirse ötekine geçilmez. `from`: bu konumdan başlar. */
  open(urls: string[], { bufferSec = BUFFER_SEC, from = 0 }: { bufferSec?: number; from?: number } = {}): void {
    if (urls.length === 0) {
      this.#fail("NO_ADDRESS");
      return;
    }
    owners.set(this.#av, this);
    this.#wanted = urls;
    this.#bufferSec = bufferSec;
    this.#from = from;
    this.#onState({ kind: "opening" });
    this.#settle(0);
  }

  close(): void {
    this.#wanted = undefined;
    this.#settle(0);
    this.#onState({ kind: "idle" });
  }

  /** Son açılan yayından veri geldi; oynamadan kesilmiş olsa da bağlantı kurulmuştu. */
  get reached(): boolean {
    return this.#reached;
  }

  /** Oynayan yayına hemen, sonrakilere açılırken uygulanır. */
  shape(shape: Shape): void {
    this.#shape = shape;
    if (this.#session && this.#state() !== "NONE") this.#fit();
  }

  get seeking(): boolean {
    return this.#seeking;
  }

  /** Bilinmiyorsa 0. */
  get duration(): number {
    try {
      return Math.max(0, Number(this.#av.getDuration()) || 0);
    } catch {
      return 0;
    }
  }

  /** Açılırken, sararken ve kapalıyken boştur. */
  facts(): StreamFacts {
    return this.#started && !this.#seeking ? factsOf(this.#av) : {};
  }

  pause(): void {
    this.#paused = true;
    if (!this.#seeking) this.#apply();
  }

  resume(): void {
    this.#paused = false;
    if (!this.#seeking) this.#apply();
  }

  /** Sarma sürerken yenisi istenirse yalnızca sonuncusu uygulanır. */
  seek(ms: number): void {
    if (!this.#started) return;
    if (this.#seeking) this.#next = ms;
    else this.#seek(ms, (done) => this.#sought(done));
  }

  /** Sarma sürerken son bilinen izler. */
  tracks(): Track[] {
    if (this.#started && !this.#seeking) this.#read();
    return this.#tracks;
  }

  select(track: Track): void {
    if (!this.#started) return;
    this.#selected.set(track.type, track);
    if (!this.#seeking) this.#apply();
  }

  /** Çalan izin sırası. TV söyleyemezse türünün ilk izidir. */
  current(type: Track["type"]): number | undefined {
    const chosen = this.#selected.get(type);
    if (chosen) return chosen.index;
    try {
      const playing = this.#seeking ? undefined : this.#av.getCurrentStreamInfo().find((track) => track.type === type);
      if (playing) return playing.index;
    } catch {
      // Aşağıdaki varsayım kullanılır.
    }
    return this.#tracks.find((track) => track.type === type)?.index;
  }

  #read(): void {
    try {
      this.#tracks = this.#av.getTotalTrackInfo().flatMap(({ type, index, extra_info }) => {
        if (type === "VIDEO") return [];
        const language = languageIn(extra_info);
        return [{ type, index, ...(language ? { language } : {}) }];
      });
    } catch {
      this.#tracks = [];
    }
  }

  /** TV'nin durumunu istenene getirir. Ses izi yalnızca oynarken değişir; duraklamışsa sürünce uygulanır. */
  #apply(): void {
    const attempt = (work: () => void) => {
      try {
        work();
      } catch {
        // TV'nin o an yapamadığı iş yayını düşürmesin.
      }
    };
    if (!this.#started) return;
    if (!this.#paused && this.#state() === "PAUSED") attempt(() => this.#av.play());
    for (const [type, { index }] of this.#selected) {
      if (type === "AUDIO" && this.#state() !== "PLAYING") continue;
      attempt(() => this.#av.setSelectTrack(type, index));
      this.#selected.delete(type);
    }
    if (this.#paused && this.#state() === "PLAYING") attempt(() => this.#av.pause());
  }

  #seek(ms: number, then: (done: boolean) => void): void {
    const session = this.#session;
    let over = false;
    const finish = (done: boolean) => {
      if (over || this.#session !== session) return;
      over = true;
      clearTimeout(this.#seekTimer);
      this.#seeking = false;
      then(done);
    };
    this.#seeking = true;
    this.#seekTimer = setTimeout(() => finish(false), SEEKING_MS);
    try {
      this.#av.seekTo(Math.round(ms), () => finish(true), () => finish(false));
    } catch {
      finish(false);
    }
  }

  #sought(done: boolean): void {
    const next = this.#next;
    this.#next = undefined;
    if (next !== undefined) return this.#seek(next, (later) => this.#sought(later));
    this.#apply();
    this.#extras.onSought?.(done);
  }

  #fit(): void {
    try {
      this.#av.setDisplayMethod(MODES[this.#shape]);
    } catch {
      // Oranı seçemeyen TV'de yayın yine sürsün.
    }
  }

  #fail(code: string): void {
    this.#wanted = undefined;
    this.#settle(0);
    this.#onState({ kind: "failed", code });
  }

  /** Eski yayını kapatır; kapandıysa istenen yayının `index`'inci adresini açar. */
  #settle(index: number): void {
    this.#session = this.#next = undefined;
    this.#started = this.#seeking = this.#paused = false;
    this.#selected.clear();
    this.#tracks = [];
    this.#index = index;
    clearTimeout(this.#timer);
    clearTimeout(this.#seekTimer);
    if (owners.get(this.#av) !== this) return;
    if (this.#state() !== "NONE") {
      try {
        this.#av.stop();
        this.#av.close();
      } catch {
        // Hazırlanırken verilen komut geri çevrilebilir; aşağıda yeniden denenir.
      }
      if (this.#state() !== "NONE") {
        this.#timer = setTimeout(() => this.#settle(index), CLOSING_MS);
        return;
      }
    }
    if (this.#wanted) this.#start(this.#wanted, index);
  }

  #start(urls: string[], index: number): void {
    const session = (this.#session = {});
    const mine = () => this.#session === session;
    /** Açılırken yapılamayan sarma. */
    let owed = 0;
    this.#reached = false;
    const failed = (error: unknown) => {
      if (!mine()) return;
      if (!this.#started && index + 1 < urls.length) this.#settle(index + 1);
      else this.#fail(codeOf(error));
    };
    const hurry = () => {
      clearTimeout(this.#timer);
      this.#timer = setTimeout(() => failed("TIMEOUT"), OPENING_MS);
    };
    hurry();
    const av = this.#av;
    const play = () => {
      try {
        av.play();
      } catch (error) {
        failed(error);
      }
    };
    try {
      av.open(urls[index]!);
      for (const option of ["PLAYER_BUFFER_FOR_PLAY", "PLAYER_BUFFER_FOR_RESUME"] as const) av.setBufferingParam(option, "PLAYER_BUFFER_SIZE_IN_SECOND", this.#bufferSec);
      av.setListener({
        oncurrentplaytime: (ms) => {
          if (!mine() || this.#seeking || (!this.#started && ms <= 0)) return;
          if (!this.#started) {
            clearTimeout(this.#timer);
            const silent = this.#silent();
            this.#read();
            this.#started = true;
            if (owed) this.seek(owed);
            this.#onState({ kind: "playing", index, silent });
          }
          this.#onProgress(ms);
        },
        onstreamcompleted: () => failed("ENDED"),
        onerror: (code) => failed(code),
        onbufferingprogress: (percent) => {
          if (mine() && percent > 0) this.#reached = true;
        },
        onsubtitlechange: (duration, text, type) => {
          if (mine()) this.#extras.onSubtitle?.(type === "1" ? "" : String(text), Number(duration) || 0);
        },
      });
      av.setDisplayRect(0, 0, 1920, 1080);
      this.#fit();
      av.prepareAsync(
        () => {
          // Bu arada vazgeçildiyse TV şimdi kapatılabilir; yoksa bağlantı açık kalırdı.
          if (!mine()) return this.#late();
          if (!this.#from) return play();
          const from = within(this.#from, this.duration);
          hurry();
          this.#seek(from, (done) => {
            if (!done) owed = from;
            hurry();
            play();
          });
        },
        (error) => (mine() ? failed(error) : this.#late()),
      );
    } catch (error) {
      failed(error);
    }
  }

  /** Eski yayının hazırlığı bitti. Yeni bir yayın açılmışsa ona dokunulmaz. */
  #late(): void {
    if (!this.#session) this.#settle(this.#index);
  }

  #state(): string {
    try {
      return this.#av.getState();
    } catch {
      return "NONE";
    }
  }

  #silent(): boolean {
    try {
      const types = this.#av.getTotalTrackInfo().map(({ type }) => type);
      return types.includes("VIDEO") && !types.includes("AUDIO");
    } catch {
      return false;
    }
  }
}
