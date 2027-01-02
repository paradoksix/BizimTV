/** Samsung'un TV'ye özel arayüzlerine dokunan tek dosya. Ötekiler buradaki dar arayüzü görür ve TV'siz sınanır. */

export type AvState = "NONE" | "IDLE" | "READY" | "PLAYING" | "PAUSED";

export interface AvListener {
  oncurrentplaytime(ms: number): void;
  onstreamcompleted(): void;
  onerror(code: string): void;
  onbufferingprogress(percent: number): void;
  /** `duration`: ekranda kalacağı milisaniye. `type`: "0" yazı, "1" resim. */
  onsubtitlechange(duration: string, text: string, type: string): void;
}

/** `extra_info` JSON metnidir; dili sesin `language`, altyazının `track_lang` alanında yazar. */
export interface AvTrack {
  index: number;
  type: "VIDEO" | "AUDIO" | "TEXT";
  extra_info: string;
}

export interface AvPlay {
  getState(): AvState;
  open(url: string): void;
  setBufferingParam(option: "PLAYER_BUFFER_FOR_PLAY" | "PLAYER_BUFFER_FOR_RESUME", unit: "PLAYER_BUFFER_SIZE_IN_SECOND", amount: number): void;
  setListener(listener: AvListener): void;
  setDisplayRect(x: number, y: number, width: number, height: number): void;
  setDisplayMethod(mode: "PLAYER_DISPLAY_MODE_LETTER_BOX" | "PLAYER_DISPLAY_MODE_FULL_SCREEN" | "PLAYER_DISPLAY_MODE_AUTO_ASPECT_RATIO"): void;
  prepareAsync(done: () => void, failed: (error: unknown) => void): void;
  play(): void;
  pause(): void;
  /** Yanıtı gelene kadar başka komut verilmez; yanıt hiç gelmeyebilir. */
  seekTo(ms: number, done: () => void, failed: (error: unknown) => void): void;
  getDuration(): number;
  stop(): void;
  close(): void;
  getTotalTrackInfo(): AvTrack[];
  /** Şu an çalan izler. */
  getCurrentStreamInfo(): AvTrack[];
  /** Ses yalnızca oynarken değişir. */
  setSelectTrack(type: "AUDIO" | "TEXT", index: number): void;
}

export interface Platform {
  av: AvPlay;
  model(): string;
  /** TV'nin yazılım sürümü; okunamazsa boş. */
  firmware(): string;
  /** TV'nin boş belleği; uygulamanın kendi kullanımı okunamıyor. */
  freeMemoryMb(): number | undefined;
  /** Ağ geçidine bağlı mı. */
  online(): boolean;
  screenSaver(on: boolean): void;
  /** İstenen tuşlardan TV'nin desteklediklerini tek tek kaydeder; kod → ad. */
  keys(wanted: readonly string[]): ReadonlyMap<number, string>;
  exit(): void;
}

interface Webapis {
  avplay: AvPlay;
  productinfo: { getModel(): string; getFirmware(): string };
  network: { isConnectedToGateway(): boolean };
  appcommon: {
    AppCommonScreenSaverState: { SCREEN_SAVER_ON: number; SCREEN_SAVER_OFF: number };
    setScreenSaver(state: number, done: () => void, failed: () => void): void;
  };
}
interface Tizen {
  tvinputdevice: { getSupportedKeys(): { name: string; code: number }[]; registerKey(name: string): void };
  systeminfo: { getAvailableMemory(): number };
  application: { getCurrentApplication(): { exit(): void } };
}

/** Ek bir özellik okunamazsa uygulama durmaz. */
function attempt<T>(work: () => T, fallback: T): T {
  try {
    return work();
  } catch {
    return fallback;
  }
}

export function samsung(): Platform {
  const { webapis, tizen } = globalThis as unknown as { webapis: Webapis; tizen: Tizen };
  return {
    av: webapis.avplay,
    model: () => attempt(() => webapis.productinfo.getModel(), "") || "Samsung TV",
    firmware: () => attempt(() => webapis.productinfo.getFirmware(), "") || "",
    freeMemoryMb: () => {
      const bytes = attempt(() => tizen.systeminfo.getAvailableMemory(), 0);
      return bytes > 0 ? Math.round(bytes / 1e6) : undefined;
    },
    online: () => attempt(() => webapis.network.isConnectedToGateway(), true),
    screenSaver: (on) => attempt(() => {
      const { SCREEN_SAVER_ON, SCREEN_SAVER_OFF } = webapis.appcommon.AppCommonScreenSaverState;
      webapis.appcommon.setScreenSaver(on ? SCREEN_SAVER_ON : SCREEN_SAVER_OFF, () => {}, () => {});
    }, undefined),
    keys: (wanted) => {
      const supported = attempt(() => tizen.tvinputdevice.getSupportedKeys(), []).filter(({ name }) => wanted.includes(name));
      // Toplu kayıt, desteklenmeyen tek bir adda bütünüyle hata verir.
      return new Map(supported.filter(({ name }) => attempt(() => (tizen.tvinputdevice.registerKey(name), true), false)).map(({ name, code }) => [code, name]));
    },
    exit: () => tizen.application.getCurrentApplication().exit(),
  };
}
