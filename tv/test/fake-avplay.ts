import type { AvListener, AvPlay, AvState } from "../src/platform.ts";

/** AVPlay'in belgedeki durum kurallarını uygulayan taklit. Hazırlık `ready()` ya da `refuse()` ile biter. */
export class FakeAvPlay implements AvPlay {
  readonly log: string[] = [];
  state: AvState = "NONE";
  tracks: ("VIDEO" | "AUDIO" | "TEXT")[] = ["VIDEO", "AUDIO"];
  /** Açıkken, hazırlık sürerken verilen kapatma işe yaramaz. */
  stubborn = false;
  listener: AvListener | undefined;
  #preparing: { done: () => void; failed: (error: unknown) => void } | undefined;

  #need(...states: AvState[]): void {
    if (!states.includes(this.state)) throw Object.assign(new Error("yanlış durum"), { name: "InvalidStateError" });
  }

  getState(): AvState {
    return this.state;
  }
  open(url: string): void {
    this.#need("NONE");
    this.log.push(`open ${url}`);
    this.state = "IDLE";
  }
  setBufferingParam(option: string, _: string, amount: number): void {
    this.#need("IDLE");
    this.log.push(`${option} ${amount}`);
  }
  setListener(listener: AvListener): void {
    this.log.push("setListener");
    this.listener = listener;
  }
  setDisplayRect(...rect: number[]): void {
    this.log.push(`rect ${rect.join(" ")}`);
  }
  /** Açıkken görüntü oranı seçilemez. */
  fixedShape = false;
  setDisplayMethod(mode: string): void {
    if (this.fixedShape) throw Object.assign(new Error("yok"), { name: "NotSupportedError" });
    this.log.push(mode);
  }
  prepareAsync(done: () => void, failed: (error: unknown) => void): void {
    this.#need("IDLE");
    this.log.push("prepareAsync");
    this.#preparing = { done, failed };
  }
  play(): void {
    this.#need("READY", "PAUSED");
    this.log.push("play");
    this.state = "PLAYING";
  }
  stop(): void {
    if (this.stubborn && this.#preparing) return;
    this.log.push("stop");
    if (this.state !== "NONE") this.state = "IDLE";
  }
  close(): void {
    if (this.stubborn && this.#preparing) return;
    this.log.push("close");
    this.state = "NONE";
  }
  getTotalTrackInfo() {
    this.#need("READY", "PLAYING", "PAUSED");
    return this.tracks.map((type, index) => ({ index, type, extra_info: "{}" }));
  }

  /** Hazırlık biter; kapatılmış olsa da yanıt gelir. */
  ready(): void {
    const { done } = this.#preparing!;
    this.#preparing = undefined;
    if (this.state === "IDLE") this.state = "READY";
    done();
  }
  /** Açılış tamponu doluyor: bağlantı kuruldu ve veri geliyor. */
  fill(percent: number): void {
    this.listener!.onbufferingprogress(percent);
  }
  refuse(name: string): void {
    const { failed } = this.#preparing!;
    this.#preparing = undefined;
    failed({ name, message: "http://panel.example:8080/live/kullanici/parola/1.ts" });
  }
  time(ms: number): void {
    this.listener!.oncurrentplaytime(ms);
  }
  get opened(): string[] {
    return this.log.filter((line) => line.startsWith("open ")).map((line) => line.slice(5));
  }
}
