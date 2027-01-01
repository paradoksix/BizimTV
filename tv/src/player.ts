import type { AvPlay } from "./platform.ts";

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

/** Yalnızca hata adı ya da kodu alınır; iletinin metni yayın adresini taşır. */
function codeOf(error: unknown): string {
  const name = typeof error === "string" ? error : (error as { name?: unknown } | undefined)?.name;
  return typeof name === "string" && /^\w{1,60}$/.test(name) ? name : "UNKNOWN";
}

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

  /** `onProgress`: oynayan yayının süresi; ilerlemese de TV'nin her bildirişinde gelir. */
  constructor(av: AvPlay, onState: (state: PlayerState) => void, onProgress: (ms: number) => void = () => {}) {
    this.#av = av;
    this.#onState = onState;
    this.#onProgress = onProgress;
  }

  /** Adresler sırayla denenir; oynamaya başlayan yayın kesilirse ötekine geçilmez. */
  open(urls: string[], bufferSec = BUFFER_SEC): void {
    if (urls.length === 0) {
      this.#fail("NO_ADDRESS");
      return;
    }
    this.#wanted = urls;
    this.#bufferSec = bufferSec;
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
    this.#session = undefined;
    this.#index = index;
    clearTimeout(this.#timer);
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
    let started = false;
    this.#reached = false;
    const failed = (error: unknown) => {
      if (!mine()) return;
      if (!started && index + 1 < urls.length) this.#settle(index + 1);
      else this.#fail(codeOf(error));
    };
    this.#timer = setTimeout(() => failed("TIMEOUT"), OPENING_MS);
    const av = this.#av;
    try {
      av.open(urls[index]!);
      for (const option of ["PLAYER_BUFFER_FOR_PLAY", "PLAYER_BUFFER_FOR_RESUME"] as const) av.setBufferingParam(option, "PLAYER_BUFFER_SIZE_IN_SECOND", this.#bufferSec);
      av.setListener({
        oncurrentplaytime: (ms) => {
          if (!mine() || (!started && ms <= 0)) return;
          if (!started) {
            started = true;
            clearTimeout(this.#timer);
            this.#onState({ kind: "playing", index, silent: this.#silent() });
          }
          this.#onProgress(ms);
        },
        onstreamcompleted: () => failed("ENDED"),
        onerror: (code) => failed(code),
        onbufferingprogress: (percent) => {
          if (mine() && percent > 0) this.#reached = true;
        },
      });
      av.setDisplayRect(0, 0, 1920, 1080);
      this.#fit();
      av.prepareAsync(
        () => {
          // Bu arada vazgeçildiyse TV şimdi kapatılabilir; yoksa bağlantı açık kalırdı.
          if (!mine()) return this.#late();
          try {
            av.play();
          } catch (error) {
            failed(error);
          }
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
