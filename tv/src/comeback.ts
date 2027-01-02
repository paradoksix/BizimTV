import { type Verdict, Watchdog } from "./watchdog.ts";

interface Deps {
  /** Ağ geçidine bağlı mı. */
  online(): boolean;
  /** ViTV'nin sunucusu yanıt veriyor mu. */
  probe(): Promise<boolean>;
  /** Hesap aynı anda tek yayına izin veriyor. */
  single(): boolean;
  /** Son açılan yayından veri gelmişti. */
  reached(): boolean;
  open(): void;
  close(): void;
  /** Açılıyor ya da açılacak. */
  onTrying(): void;
  /** İnternet bekleniyor. */
  onOffline(): void;
  /** Süre bir süredir ilerlemiyor. */
  onStalled(): void;
  /** Koptu, dondu ya da açılamadı; her seferinde bir kez. */
  onTrouble(code: string): void;
  onStop(code: string, reason: "closed" | "taken"): void;
}

const STALLED_MS = 1_500;
/** Sağlayıcı bağlantıyı kapatmadan susabilir; o zaman hata olayı gelmez (yol haritası, D3). */
const FROZEN_MS = 8_000;
const STEADY_MS = 60_000;
const GATEWAY_MS = 1_000;
const PROBE_MS = 15_000;

type Timer = ReturnType<typeof setTimeout>;

/** Kopan ya da donan yayını geri getirir. Canlı yayın ve film birlikte kullanır. */
export class Comeback {
  readonly #deps: Deps;
  readonly #dog = new Watchdog(() => performance.now());
  /** Yayın sağlam oynamadan yaşanan kopuşlar. */
  #cuts = 0;
  #playingSince: number | undefined;
  /** Bekleyen işler. Vazgeçilince ikisi de yenilenir; eski işler bir daha yayın açamaz. */
  #timers: Timer[] = [];
  #turn = {};
  #stalling: Timer[] = [];

  constructor(deps: Deps) {
    this.#deps = deps;
  }

  /** Kullanıcı başka bir şey açtı ya da "Yeniden dene" dedi. */
  reset(): void {
    this.cancel();
    this.#playingSince = undefined;
    this.#cuts = 0;
    this.#dog.reset();
  }

  start(): void {
    this.cancel();
    this.#deps.onTrying();
    this.#dog.opening();
    this.#deps.open();
  }

  playing(): void {
    this.#playingSince = performance.now();
    this.#dog.playing();
  }

  /** Süre ilerledi. Bir daha ilerlemezse önce söylenir, sonra kopmuş sayılır. */
  moving(): void {
    this.still();
    this.#stalling = [setTimeout(this.#deps.onStalled, STALLED_MS), setTimeout(() => void this.lost("STALLED"), FROZEN_MS)];
  }

  /** Sürenin durması beklenen bir şeydir. */
  still(): void {
    this.#stalling.forEach(clearTimeout);
    this.#stalling = [];
  }

  async lost(code: string): Promise<void> {
    this.cancel();
    const turn = this.#turn;
    this.#deps.onTrouble(code);
    this.#deps.close();
    if (this.#playingSince !== undefined && performance.now() - this.#playingSince >= STEADY_MS) this.#cuts = 0;
    this.#playingSince = undefined;
    this.#cuts++;
    if (code === "NO_ADDRESS") return this.#deps.onStop(code, "closed");

    this.#deps.onTrying();
    let offline = !this.#deps.online();
    let missing: "gateway" | "server" = "gateway";
    // İlk kopuşta yoklama beklenmez; yayın çoğunlukla hemen geri gelir.
    if (!offline && this.#cuts > 1) {
      offline = !(await this.#deps.probe());
      if (turn !== this.#turn) return;
      missing = "server";
    }
    const verdict: Verdict = this.#dog.failed(offline, this.#deps.single() && this.#deps.reached());
    if (verdict.kind === "wait") this.#await(missing);
    else if (verdict.kind === "stop") this.#deps.onStop(code, verdict.reason);
    else if (verdict.afterMs === 0) this.start();
    else this.later(verdict.afterMs, () => this.start());
  }

  /** TV uyandı; ağ hemen gelmeyebilir. */
  wake(): void {
    if (this.#deps.online()) this.start();
    else this.#await("gateway");
  }

  /** İnternet gelene kadar bekler. Ağ geçidine her saniye, sunucuya arada bir bakılır. */
  #await(missing: "gateway" | "server"): void {
    // Dönüşte ilk deneme de tutmazsa hemen yoklansın.
    this.#cuts = Math.max(this.#cuts, 1);
    this.#deps.onOffline();
    const turn = this.#turn;
    let asked = performance.now();
    const look = async () => {
      if (!this.#deps.online()) {
        missing = "gateway";
      } else if (missing === "gateway") {
        return this.start();
      } else if (performance.now() - asked >= PROBE_MS) {
        asked = performance.now();
        const found = await this.#deps.probe();
        if (turn !== this.#turn) return;
        if (found) return this.start();
      }
      this.later(GATEWAY_MS, () => void look());
    };
    this.later(GATEWAY_MS, () => void look());
  }

  /** Yayın kapanır ya da yeniden açılırsa yapılmaz. */
  later(ms: number, work: () => void): void {
    this.#timers.push(setTimeout(work, ms));
  }

  cancel(): void {
    this.#timers.forEach(clearTimeout);
    this.still();
    this.#timers = [];
    this.#turn = {};
  }
}
