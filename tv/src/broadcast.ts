import type { Channel, Format } from "../../src/core/types.ts";
import { playerText, stopText } from "./messages.ts";
import type { AvPlay } from "./platform.ts";
import { Player, type PlayerState, type Shape } from "./player.ts";
import { type Verdict, Watchdog } from "./watchdog.ts";

export type BroadcastState =
  | { kind: "idle" }
  | { kind: "opening"; channel: Channel }
  /** `silent`: TV'nin çalabildiği ses izi yok. `stalled`: süre bir süredir ilerlemiyor. */
  | { kind: "playing"; channel: Channel; silent: boolean; stalled: boolean }
  | { kind: "reconnecting"; channel: Channel; offline: boolean }
  | { kind: "stopped"; channel: Channel; code: string; text: string };

interface Deps {
  av: AvPlay;
  /** Ağ geçidine bağlı mı. */
  online(): boolean;
  /** ViTV'nin sunucusu yanıt veriyor mu. */
  probe(): Promise<boolean>;
  urls(channel: Channel): { url: string; format?: Format }[];
  /** Hesap aynı anda tek yayına izin veriyor. */
  single(): boolean;
  onState(state: BroadcastState): void;
  /** Tutan biçim. */
  onFormat(format: Format): void;
  /** Kanal geçerken uğranmadı, izlendi. */
  onWatched(channel: Channel): void;
}

/** Kopan yayın yeniden açılırken daha çok biriktirilir; yeniden kopma olasılığı azalır. */
const REOPEN_BUFFER_SEC = 6;
const STALLED_MS = 1_500;
/** Sağlayıcı bağlantıyı kapatmadan susabilir; o zaman hata olayı gelmez (yol haritası, D3). */
const FROZEN_MS = 8_000;
const WATCHED_MS = 15_000;
const STEADY_MS = 60_000;
const GATEWAY_MS = 1_000;
const PROBE_MS = 15_000;

type Timer = ReturnType<typeof setTimeout>;

/** Tek yayını yönetir: açar, kopunca geri getirir, Ana Ekran'a çıkınca kapatır. */
export class Broadcast {
  readonly #deps: Deps;
  readonly #player: Player;
  readonly #dog = new Watchdog(() => performance.now());
  #state: BroadcastState = { kind: "idle" };
  #channel: Channel | undefined;
  /** Son oynayan kanal ve ondan önceki. */
  #played: Channel | undefined;
  #before: Channel | undefined;
  #urls: { url: string; format?: Format }[] = [];
  /** Oynamış olan adres; kopunca yalnızca o açılır. */
  #working: { url: string; format?: Format } | undefined;
  #watched = false;
  #asleep = false;
  /** Yayın sağlam oynamadan yaşanan kopuşlar. */
  #cuts = 0;
  #playingSince: number | undefined;
  #time: number | undefined;
  /** Bekleyen işler. Vazgeçilince ikisi de yenilenir; eski işler bir daha yayın açamaz. */
  #timers: Timer[] = [];
  #turn = {};
  #stalling: Timer[] = [];

  constructor(deps: Deps) {
    this.#deps = deps;
    this.#player = new Player(deps.av, (state) => this.#heard(state), (ms) => this.#progress(ms));
  }

  get state(): BroadcastState {
    return this.#state;
  }

  /** Şimdikinden önce oynayan kanal. */
  get previous(): Channel | undefined {
    return this.#played?.id === this.#channel?.id ? this.#before : this.#played;
  }

  shape(shape: Shape): void {
    this.#player.shape(shape);
  }

  open(channel: Channel): void {
    this.#prepare(channel);
    this.#start();
  }

  retry(): void {
    if (this.#channel) this.open(this.#channel);
  }

  close(): void {
    this.#asleep = false;
    this.#cancel();
    this.#player.close();
    this.#set({ kind: "idle" });
  }

  /** Hesap değişti: eski hesabın kanallarına dönülemez. */
  forget(): void {
    this.close();
    this.#channel = this.#played = this.#before = undefined;
  }

  /** Ana Ekran'a çıkıldı. Duran yayında açık bir şey yoktur; nedeni ekranda kalır. */
  sleep(): void {
    if (this.#state.kind === "idle" || this.#state.kind === "stopped") return;
    this.close();
    this.#asleep = true;
  }

  wake(): void {
    if (!this.#asleep || !this.#channel) return;
    this.#prepare(this.#channel);
    // TV uyanınca ağ hemen gelmeyebilir.
    if (this.#deps.online()) this.#start();
    else this.#await("gateway");
  }

  #prepare(channel: Channel): void {
    this.#asleep = false;
    this.#cancel();
    this.#channel = channel;
    this.#urls = this.#deps.urls(channel);
    this.#working = this.#playingSince = undefined;
    this.#watched = false;
    this.#cuts = 0;
    this.#dog.reset();
  }

  #start(): void {
    this.#cancel();
    this.#trying();
    this.#dog.opening();
    if (this.#working) this.#player.open([this.#working.url], REOPEN_BUFFER_SEC);
    else this.#player.open(this.#urls.map(({ url }) => url));
  }

  /** Yayın açılıyor ya da açılacak. Hiç oynamamış kanal hâlâ "açılıyor"dur. */
  #trying(): void {
    const channel = this.#channel!;
    const next: BroadcastState = this.#working ? { kind: "reconnecting", channel, offline: false } : { kind: "opening", channel };
    const now = this.#state;
    const same = now.kind === next.kind && now.channel === channel && !(now.kind === "reconnecting" && now.offline);
    if (!same) this.#set(next);
  }

  #heard(state: PlayerState): void {
    if (state.kind === "failed") void this.#lost(state.code);
    if (state.kind !== "playing") return;
    const channel = this.#channel!;
    this.#working ??= this.#urls[state.index]!;
    if (this.#played?.id !== channel.id) this.#before = this.#played;
    this.#played = channel;
    this.#playingSince = performance.now();
    this.#dog.playing();
    if (!this.#watched) this.#later(WATCHED_MS, () => {
      this.#watched = true;
      this.#deps.onWatched(channel);
    });
    this.#time = undefined;
    this.#set({ kind: "playing", channel, silent: state.silent, stalled: false });
    if (this.#working.format) this.#deps.onFormat(this.#working.format);
  }

  /** TV, süre ilerlemese de bildirir; yalnızca değişen süre yayının sürdüğünü gösterir. */
  #progress(time: number): void {
    const state = this.#state;
    if (state.kind !== "playing" || time === this.#time) return;
    this.#time = time;
    if (state.stalled) this.#set({ ...state, stalled: false });
    this.#stalling.forEach(clearTimeout);
    this.#stalling = [
      setTimeout(() => this.#set({ ...state, stalled: true }), STALLED_MS),
      setTimeout(() => void this.#lost("STALLED"), FROZEN_MS),
    ];
  }

  async #lost(code: string): Promise<void> {
    this.#cancel();
    const turn = this.#turn;
    this.#player.close();
    if (this.#playingSince !== undefined && performance.now() - this.#playingSince >= STEADY_MS) this.#cuts = 0;
    this.#playingSince = undefined;
    this.#cuts++;
    if (code === "NO_ADDRESS") return this.#stop(code, "closed");

    this.#trying();
    let offline = !this.#deps.online();
    let missing: "gateway" | "server" = "gateway";
    // İlk kopuşta yoklama beklenmez; yayın çoğunlukla hemen geri gelir.
    if (!offline && this.#cuts > 1) {
      offline = !(await this.#deps.probe());
      if (turn !== this.#turn) return;
      missing = "server";
    }
    const verdict: Verdict = this.#dog.failed(offline, { single: this.#deps.single(), reached: this.#player.reached });
    if (verdict.kind === "wait") this.#await(missing);
    else if (verdict.kind === "stop") this.#stop(code, verdict.reason);
    else if (verdict.afterMs === 0) this.#start();
    else this.#later(verdict.afterMs, () => this.#start());
  }

  /** İnternet gelene kadar bekler. Ağ geçidine her saniye, sunucuya arada bir bakılır. */
  #await(missing: "gateway" | "server"): void {
    // Dönüşte ilk deneme de tutmazsa hemen yoklansın.
    this.#cuts = Math.max(this.#cuts, 1);
    this.#set({ kind: "reconnecting", channel: this.#channel!, offline: true });
    const turn = this.#turn;
    let asked = performance.now();
    const look = async () => {
      if (!this.#deps.online()) {
        missing = "gateway";
      } else if (missing === "gateway") {
        return this.#start();
      } else if (performance.now() - asked >= PROBE_MS) {
        asked = performance.now();
        const found = await this.#deps.probe();
        if (turn !== this.#turn) return;
        if (found) return this.#start();
      }
      this.#later(GATEWAY_MS, () => void look());
    };
    this.#later(GATEWAY_MS, () => void look());
  }

  #stop(code: string, reason: "closed" | "taken"): void {
    const single = this.#deps.single();
    this.#set({ kind: "stopped", channel: this.#channel!, code, text: this.#working ? stopText(reason, single) : playerText(code, single) });
  }

  #later(ms: number, work: () => void): void {
    this.#timers.push(setTimeout(work, ms));
  }

  #cancel(): void {
    this.#timers.forEach(clearTimeout);
    this.#stalling.forEach(clearTimeout);
    this.#timers = [];
    this.#stalling = [];
    this.#turn = {};
  }

  #set(state: BroadcastState): void {
    this.#state = state;
    this.#deps.onState(state);
  }
}
