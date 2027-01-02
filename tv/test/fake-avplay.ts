import type { AvListener, AvPlay, AvState, AvTrack } from "../src/platform.ts";

/** AVPlay'in belgedeki durum kurallarını uygulayan taklit. Hazırlık `ready()` ya da `refuse()` ile biter. */
export class FakeAvPlay implements AvPlay {
  readonly log: string[] = [];
  state: AvState = "NONE";
  tracks: ("VIDEO" | "AUDIO" | "TEXT")[] = ["VIDEO", "AUDIO"];
  /** Açıkken, hazırlık sürerken verilen kapatma işe yaramaz. */
  stubborn = false;
  listener: AvListener | undefined;
  #preparing: { done: () => void; failed: (error: unknown) => void } | undefined;

  /** Saniye değil, milisaniye; bilinmiyorsa 0. */
  duration = 0;
  /** Sarma sürerken öteki komutlar geri çevrilir. */
  #seeking: { done: () => void; failed: (error: unknown) => void } | undefined;
  /** İzlerin dil bilgisi, sırayla. */
  languages: (string | undefined)[] = [];
  current: Partial<Record<"AUDIO" | "TEXT", number>> = {};
  /** Çalan izlerin TV'nin yazdığı bilgisi. */
  info: Partial<Record<AvTrack["type"], unknown>> = {};

  #need(...states: AvState[]): void {
    if (this.#seeking) throw Object.assign(new Error("sarma sürüyor"), { name: "InvalidAccessError" });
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
  pause(): void {
    this.#need("PLAYING", "PAUSED");
    this.log.push("pause");
    this.state = "PAUSED";
  }
  seekTo(ms: number, done: () => void, failed: (error: unknown) => void): void {
    this.#need("READY", "PLAYING", "PAUSED");
    this.log.push(`seekTo ${ms}`);
    this.#seeking = { done, failed };
  }
  getDuration(): number {
    return this.duration;
  }
  setSelectTrack(type: "AUDIO" | "TEXT", index: number): void {
    this.#need(...(type === "AUDIO" ? ["PLAYING"] as const : ["PLAYING", "PAUSED"] as const));
    this.log.push(`select ${type} ${index}`);
    this.current[type] = index;
  }
  getCurrentStreamInfo() {
    this.#need("READY", "PLAYING", "PAUSED");
    const types = [...new Set([...Object.keys(this.info), ...Object.keys(this.current)])] as AvTrack["type"][];
    return types.map((type) => ({ index: (type !== "VIDEO" && this.current[type]) || this.tracks.indexOf(type), type, extra_info: (type in this.info ? this.info[type] : "{}") as string }));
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
    this.#seeking = undefined;
  }
  getTotalTrackInfo() {
    this.#need("READY", "PLAYING", "PAUSED");
    return this.tracks.map((type, index) => ({ index, type, extra_info: JSON.stringify(this.languages[index] === undefined ? {} : { [type === "TEXT" ? "track_lang" : "language"]: this.languages[index] }) }));
  }

  /** Sarma biter. */
  sought(): void {
    const { done } = this.#seeking!;
    this.#seeking = undefined;
    done();
  }
  /** Sarma olmadı. */
  unsought(): void {
    const { failed } = this.#seeking!;
    this.#seeking = undefined;
    failed({ name: "UnknownError" });
  }
  /** TV yanıt vermeden işi bıraktı. */
  forgetSeek(): void {
    this.#seeking = undefined;
  }
  get seeks(): number[] {
    return this.log.filter((line) => line.startsWith("seekTo ")).map((line) => Number(line.slice(7)));
  }

  /** Hazırlık biter; kapatılmış olsa da yanıt gelir. */
  ready(): void {
    const { done } = this.#preparing!;
    this.#preparing = undefined;
    if (this.state === "IDLE") this.state = "READY";
    done();
  }
  /** Bu hazırlığın yanıtı; yayın kapanıp yenisi açıldıktan sonra da verilebilir. */
  lateAnswer(): () => void {
    return this.#preparing!.done;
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
