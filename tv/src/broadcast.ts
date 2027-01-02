import type { Channel, Format } from "../../src/core/types.ts";
import { Comeback } from "./comeback.ts";
import { playerText, stopText } from "./messages.ts";
import type { AvPlay } from "./platform.ts";
import { Player, type PlayerState, type Shape, type StreamFacts } from "./player.ts";
import type { Track } from "./tracks.ts";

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
  /** Kopan yayın yeniden açılırken biriktirilecek saniye. Çoğu yeniden kopma olasılığını azaltır. */
  bufferSec(): number;
  onState(state: BroadcastState): void;
  /** Tutan biçim. */
  onFormat(format: Format): void;
  /** Kanal geçerken uğranmadı, izlendi. */
  onWatched(channel: Channel): void;
  /** Yayın koptu, dondu ya da açılamadı; geri gelse de bildirilir. */
  onTrouble(code: string): void;
}

const WATCHED_MS = 15_000;

/** Tek yayını yönetir: açar, kopunca geri getirir, Ana Ekran'a çıkınca kapatır. */
export class Broadcast {
  readonly #deps: Deps;
  readonly #player: Player;
  readonly #comeback: Comeback;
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
  #time: number | undefined;

  constructor(deps: Deps) {
    this.#deps = deps;
    this.#player = new Player(deps.av, (state) => this.#heard(state), (ms) => this.#progress(ms));
    this.#comeback = new Comeback({
      online: deps.online,
      probe: deps.probe,
      single: deps.single,
      reached: () => this.#player.reached,
      open: () => this.#start(),
      close: () => this.#player.close(),
      onTrying: () => this.#trying(),
      onOffline: () => this.#set({ kind: "reconnecting", channel: this.#channel!, offline: true }),
      onTrouble: deps.onTrouble,
      onStalled: () => this.#state.kind === "playing" && this.#set({ ...this.#state, stalled: true }),
      onStop: (code, reason) => this.#stop(code, reason),
    });
  }

  get state(): BroadcastState {
    return this.#state;
  }

  /** Açık olan kanal; Ana Ekran'a çıkıldıysa dönünce açılacak olan. */
  get held(): Channel | undefined {
    return this.#state.kind !== "idle" ? this.#state.channel : this.#asleep ? this.#channel : undefined;
  }

  /** Şimdikinden önce oynayan kanal. */
  get previous(): Channel | undefined {
    return this.#played?.id === this.#channel?.id ? this.#before : this.#played;
  }

  shape(shape: Shape): void {
    this.#player.shape(shape);
  }

  /** Tutan biçim; M3U kanalında bilinmez. */
  get format(): Format | undefined {
    return this.#working?.format;
  }

  facts(): StreamFacts {
    return this.#player.facts();
  }

  /** Oynayan kanalın ses izleri. */
  audio(): Track[] {
    return this.#state.kind === "playing" ? this.#player.tracks().filter(({ type }) => type === "AUDIO") : [];
  }

  chosenAudio(): Track | undefined {
    const index = this.#player.current("AUDIO");
    return this.audio().find((track) => track.index === index);
  }

  select(track: Track): void {
    if (this.chosenAudio()?.index !== track.index) this.#player.select(track);
  }

  open(channel: Channel): void {
    this.#prepare(channel);
    this.#comeback.start();
  }

  retry(): void {
    if (this.#channel) this.open(this.#channel);
  }

  close(): void {
    this.#asleep = false;
    this.#comeback.cancel();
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
    this.#comeback.wake();
  }

  #prepare(channel: Channel): void {
    this.#asleep = false;
    this.#comeback.reset();
    this.#channel = channel;
    this.#urls = this.#deps.urls(channel);
    this.#working = undefined;
    this.#watched = false;
  }

  #start(): void {
    if (this.#working) this.#player.open([this.#working.url], { bufferSec: this.#deps.bufferSec() });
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
    if (state.kind === "failed") void this.#comeback.lost(state.code);
    if (state.kind !== "playing") return;
    const channel = this.#channel!;
    this.#working ??= this.#urls[state.index]!;
    if (this.#played?.id !== channel.id) this.#before = this.#played;
    this.#played = channel;
    this.#comeback.playing();
    if (!this.#watched) this.#comeback.later(WATCHED_MS, () => {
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
    this.#comeback.moving();
  }

  #stop(code: string, reason: "closed" | "taken"): void {
    const single = this.#deps.single();
    this.#set({ kind: "stopped", channel: this.#channel!, code, text: this.#working ? stopText(reason, single) : playerText(code, single) });
  }

  #set(state: BroadcastState): void {
    this.#state = state;
    this.#deps.onState(state);
  }
}
