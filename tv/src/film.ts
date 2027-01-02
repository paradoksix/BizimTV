import { Comeback } from "./comeback.ts";
import { playerText, stopText } from "./messages.ts";
import type { AvPlay } from "./platform.ts";
import { Player, type PlayerState, type Shape, type StreamFacts, within } from "./player.ts";
import { subtitleText, type Track } from "./tracks.ts";

export type FilmState =
  | { kind: "idle" }
  | { kind: "opening" }
  /** `ms`: sararken gidilecek yer. `total`: bilinmiyorsa 0. */
  | { kind: "playing"; ms: number; total: number; paused: boolean; seeking: boolean; stalled: boolean; silent: boolean }
  | { kind: "reconnecting"; offline: boolean }
  | { kind: "stopped"; code: string; text: string }
  | { kind: "ended" };

interface Deps {
  av: AvPlay;
  online(): boolean;
  probe(): Promise<boolean>;
  /** Hesap aynı anda tek yayına izin veriyor. */
  single(): boolean;
  /** Kopan film yeniden açılırken biriktirilecek saniye. */
  bufferSec(): number;
  onState(state: FilmState): void;
  /** Kalınan yer. */
  onPlace(ms: number, total: number): void;
  /** Ekrana yazılacak altyazı; boşsa silinir. */
  onSubtitle(text: string): void;
  /** Film koptu, dondu ya da açılamadı; geri gelse de bildirilir. */
  onTrouble(code: string): void;
}

/** Art arda basışlar tek sarmada birleşir. */
const GATHER_MS = 400;
const PLACE_MS = 30_000;
/** Bitime bundan az kala gelen "bitti" gerçekten bitiştir; daha erken geleni kopmadır. */
const END_MS = 30_000;
const WHAT = "Video";

/** Tek filmi ya da bölümü yönetir: açar, sarar, kopunca kaldığı yerden geri getirir. */
export class Film {
  readonly #deps: Deps;
  readonly #player: Player;
  readonly #comeback: Comeback;
  #state: FilmState = { kind: "idle" };
  #url: string | undefined;
  /** Son bilinen ya da gidilecek konum. */
  #ms = 0;
  /** TV'nin son bildirdiği süre; sarma olmazsa buna dönülür. */
  #real = 0;
  #total = 0;
  #played = false;
  #paused = false;
  #asleep = false;
  /** Duraklamışken koptu; sürdürülünce açılır. */
  #dropped = false;
  #silent = false;
  #gathering: ReturnType<typeof setTimeout> | undefined;
  #placedAt = 0;
  /** Seçilen izler; yeniden açılınca yine seçilir. */
  #audio: Track | undefined;
  #text: Track | undefined;
  /** Ekrandaki altyazının kalkacağı konum. */
  #until: number | undefined;

  constructor(deps: Deps) {
    this.#deps = deps;
    this.#player = new Player(deps.av, (state) => this.#heard(state), (ms) => this.#progress(ms), {
      onSought: (done) => this.#sought(done),
      onSubtitle: (text, ms) => this.#say(text, ms),
    });
    this.#comeback = new Comeback({
      online: deps.online,
      probe: deps.probe,
      single: deps.single,
      reached: () => this.#player.reached,
      open: () => this.#player.open([this.#url!], { from: this.#ms, ...(this.#played ? { bufferSec: deps.bufferSec() } : {}) }),
      close: () => this.#player.close(),
      onTrying: () => this.#trying(),
      onOffline: () => this.#set({ kind: "reconnecting", offline: true }),
      onTrouble: deps.onTrouble,
      onStalled: () => this.#playing({ stalled: true }),
      onStop: (code, reason) => {
        const single = deps.single();
        this.#set({ kind: "stopped", code, text: this.#played ? stopText(reason, single, WHAT) : playerText(code, single, WHAT) });
      },
    });
  }

  get state(): FilmState {
    return this.#state;
  }

  /** `from`: bu konumdan; 0 baştan. */
  open(url: string, from: number, paused = false): void {
    this.#prepare();
    this.#audio = this.#text = undefined;
    this.#url = url;
    this.#ms = this.#real = from > 0 ? within(from, 0) : 0;
    this.#total = 0;
    this.#paused = paused;
    this.#comeback.start();
  }

  toggle(): void {
    if (this.#state.kind !== "playing") return;
    this.#paused = !this.#paused;
    if (this.#dropped) return this.#reopen();
    // Bekleyen sarma önce gönderilir; duraklatma onun arkasından uygulanır.
    if (this.#gathering) this.#go();
    if (this.#paused) {
      this.#comeback.still();
      this.#player.pause();
      if (!this.#player.seeking) this.#place();
    } else {
      this.#player.resume();
      if (!this.#player.seeking) this.#comeback.moving();
    }
    this.#playing({ stalled: false });
  }

  /** Art arda basışlar birleşir. Duraklamış film gidilen yerden sürer. */
  seekBy(ms: number): void {
    if (this.#state.kind !== "playing") return;
    this.#ms = within(this.#ms + Math.round(ms), this.#total);
    this.#paused = false;
    clearTimeout(this.#gathering);
    this.#gathering = setTimeout(() => this.#go(), GATHER_MS);
    this.#comeback.still();
    this.#clear();
    this.#playing({ seeking: true, stalled: false });
  }

  /** Verilen konuma beklemeden gider. */
  seekTo(ms: number): void {
    this.seekBy(ms - this.#ms);
    if (this.#gathering) this.#go();
  }

  retry(): void {
    if (!this.#url || this.#state.kind !== "stopped") return;
    const played = this.#played;
    this.#prepare();
    this.#played = played;
    this.#paused = false;
    this.#comeback.start();
  }

  close(): void {
    this.#asleep = false;
    // Her kanal açılışı filmi kapatır; kapalı film canlı yayının ekranına karışmaz.
    if (this.#state.kind === "idle") return;
    this.#shut();
    this.#set({ kind: "idle" });
  }

  /** Ana Ekran'a çıkıldı. Duran filmde açık bir şey yoktur; nedeni ekranda kalır. */
  sleep(): void {
    const { kind } = this.#state;
    if (kind === "idle" || kind === "stopped" || kind === "ended") return;
    this.close();
    this.#asleep = true;
  }

  /** Kaldığı yerden sürer; çıkmadan duraklatılmışsa duraklamış kalır. */
  wake(): void {
    if (!this.#asleep || !this.#url) return;
    this.#prepare();
    this.#comeback.wake();
  }

  shape(shape: Shape): void {
    this.#player.shape(shape);
  }

  facts(): StreamFacts {
    return this.#player.facts();
  }

  tracks(): Track[] {
    return this.#player.tracks();
  }

  /** Seçili iz; altyazı kapalıysa yoktur. */
  chosen(type: Track["type"]): Track | undefined {
    if (type === "TEXT") return this.#text;
    const index = this.#audio?.index ?? this.#player.current("AUDIO");
    return this.tracks().find((track) => track.type === type && track.index === index);
  }

  /** `undefined`: altyazı kapalı. */
  select(track: Track | undefined): void {
    if (!track || track.type === "TEXT") {
      this.#clear();
      this.#text = track;
      if (track) this.#player.select(track);
    } else if (this.chosen("AUDIO")?.index !== track.index) {
      this.#audio = track;
      this.#player.select(track);
    }
  }

  /** Duraklamışken kopan filmi son konumdan açar. */
  #reopen(): void {
    this.#prepare();
    this.#played = true;
    this.#comeback.start();
  }

  #prepare(): void {
    this.#asleep = this.#dropped = this.#played = this.#silent = false;
    clearTimeout(this.#gathering);
    this.#gathering = undefined;
    this.#clear();
    this.#comeback.reset();
  }

  /** Yerini yazar ve bağlantıyı kapatır. */
  #shut(): void {
    this.#place();
    this.#played = false;
    clearTimeout(this.#gathering);
    this.#gathering = undefined;
    this.#clear();
    this.#comeback.cancel();
    this.#player.close();
  }

  #trying(): void {
    const next: FilmState = this.#played ? { kind: "reconnecting", offline: false } : { kind: "opening" };
    const now = this.#state;
    if (now.kind !== next.kind || (now.kind === "reconnecting" && now.offline)) this.#set(next);
  }

  #heard(state: PlayerState): void {
    if (state.kind === "failed") return this.#failed(state.code);
    if (state.kind !== "playing") return;
    this.#played = true;
    this.#silent = state.silent;
    this.#total = this.#player.duration;
    this.#placedAt = performance.now();
    this.#comeback.playing();
    if (this.#audio) this.#player.select(this.#audio);
    if (this.#text) this.#player.select(this.#text);
    if (this.#paused) this.#player.pause();
    this.#set({ kind: "playing", ms: this.#ms, total: this.#total, paused: this.#paused, seeking: this.#player.seeking, stalled: false, silent: this.#silent });
  }

  #failed(code: string): void {
    const playing = this.#state.kind === "playing";
    clearTimeout(this.#gathering);
    this.#gathering = undefined;
    this.#clear();
    if (code === "ENDED" && playing && (this.#total === 0 || this.#total - this.#ms < END_MS)) {
      this.#comeback.cancel();
      if (this.#total > 0) this.#ms = this.#total;
      this.#place();
      this.#played = false;
      return this.#set({ kind: "ended" });
    }
    this.#place();
    if (playing && this.#paused) {
      // Duraklamış film bağlantı istemez; sürdürülünce açılır.
      this.#dropped = true;
      this.#comeback.cancel();
      this.#deps.onTrouble(code);
      return this.#playing({ seeking: false, stalled: false });
    }
    void this.#comeback.lost(code);
  }

  #progress(ms: number): void {
    const state = this.#state;
    if (state.kind !== "playing" || ms === this.#real) return;
    this.#real = ms;
    if (this.#gathering || this.#player.seeking) return;
    // TV duraklatmayı o an yapamamış olabilir.
    if (this.#paused) return this.#player.pause();
    this.#ms = ms;
    if (this.#total === 0) this.#total = this.#player.duration;
    if (this.#until !== undefined && ms >= this.#until) this.#clear();
    this.#comeback.moving();
    if (performance.now() - this.#placedAt >= PLACE_MS) this.#place();
    this.#playing({ stalled: false });
  }

  /** Birikmiş sarmayı gönderir. */
  #go(): void {
    clearTimeout(this.#gathering);
    this.#gathering = undefined;
    if (this.#dropped) return this.#reopen();
    this.#player.seek(this.#ms);
    // Sarma bitince uygulanır.
    this.#player.resume();
  }

  #sought(done: boolean): void {
    // Bu arada yeniden basıldıysa sarma sürüyor sayılır.
    if (this.#gathering) return;
    if (done) this.#real = this.#ms;
    else this.#ms = this.#real;
    if (done) this.#place();
    if (!this.#paused) this.#comeback.moving();
    this.#playing({ seeking: false });
  }

  #say(raw: string, ms: number): void {
    if (!this.#text) return;
    const text = subtitleText(raw);
    if (!text) return this.#clear();
    this.#until = ms > 0 ? this.#ms + ms : Infinity;
    this.#deps.onSubtitle(text);
  }

  #clear(): void {
    if (this.#until === undefined) return;
    this.#until = undefined;
    this.#deps.onSubtitle("");
  }

  #place(): void {
    if (!this.#played) return;
    this.#placedAt = performance.now();
    this.#deps.onPlace(this.#ms, this.#total);
  }

  #playing(change: { seeking?: boolean; stalled?: boolean }): void {
    if (this.#state.kind !== "playing") return;
    this.#set({ ...this.#state, ms: this.#ms, total: this.#total, paused: this.#paused, ...change });
  }

  #set(state: FilmState): void {
    this.#state = state;
    this.#deps.onState(state);
  }
}
