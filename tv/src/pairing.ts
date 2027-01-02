import type { Fetch, Source } from "../../src/core/types.ts";

export type PairingState =
  | { step: "asking" }
  /** Sunucuya ulaşılamıyor; kendiliğinden yeniden denenir. */
  | { step: "offline" }
  /** Aynı anda çok fazla TV kod bekliyor. */
  | { step: "full" }
  /** Sunucunun gizli değerleri eksik. */
  | { step: "unready" }
  /** `backupOnly`: kullanıcı önceki kodla yalnızca yedeği bağladı, hesap hâlâ yok. */
  | { step: "code"; code: string; minutes: number; backupOnly: boolean };

type Reply = { durum: "bekliyor"; kalanSn: number } | { durum: "onay"; kaynak: Source | null } | { durum: "yok" };

const POLL_MS = 3_000;
const OFFLINE_MS = 5_000;
const BUSY_MS = 30_000;
const TIMEOUT_MS = 10_000;

export function newDeviceKey(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return btoa(String.fromCharCode(...bytes)).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

const ID_LETTERS = "abcdefghijklmnopqrstuvwxyz012345";

export const newProfileId = (): string => [...crypto.getRandomValues(new Uint8Array(12))].map((byte) => ID_LETTERS[byte % 32]).join("");

/** Ağ hatasında `status` 0'dır. */
async function call<T>(server: string, key: string, f: Fetch, method: string, body?: object): Promise<{ status: number; data?: T }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const reply = await f(`${server}/tv/esles`, {
      method,
      headers: { authorization: `Bearer ${key}`, ...(body ? { "content-type": "application/json" } : {}) },
      signal: controller.signal,
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    return reply.ok ? { status: reply.status, data: (await reply.json()) as T } : { status: reply.status };
  } catch {
    return { status: 0 };
  } finally {
    clearTimeout(timer);
  }
}

/** Hesabı aldığını bildirir; TV'nin yedeğe bağlanıp bağlanmadığını verir. `undefined`: bildirilemedi, yeniden denenmeli. */
export async function acknowledge(server: string, deviceKey: string, f: Fetch): Promise<boolean | undefined> {
  const { data } = await call<{ bagli: boolean }>(server, deviceKey, f, "DELETE");
  return data && data.bagli === true;
}

interface Options {
  server: string;
  deviceKey: string;
  model: string;
  fetch: Fetch;
  onState(state: PairingState): void;
  /** Hesap kasaya yazılınca biter. Hata verirse aynı onay yeniden istenir. "Aldım"ı bundan sonra uygulama der. */
  onAccount(source: Source): Promise<void>;
  /** TV yedeğe bağlandı, hesap gelmedi. `true`: yeni kod gerekmez. */
  onBackup?(): boolean;
}

/** Kod ister, ekranda tutar, onayı bekler. Hesap gelince ya da `stop()` ile biter. */
export class Pairing {
  readonly #options: Options;
  #run = 0;
  #backupOnly = false;

  constructor(options: Options) {
    this.#options = options;
  }

  start(): void {
    void this.#loop(++this.#run);
  }

  stop(): void {
    this.#run++;
  }

  async #loop(run: number): Promise<void> {
    const { server, deviceKey, model, fetch, onState } = this.#options;
    const active = () => run === this.#run;
    const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
    onState({ step: "asking" });
    while (active()) {
      const { status, data } = await call<{ kod: string; kalanSn: number }>(server, deviceKey, fetch, "POST", { model });
      if (!active()) return;
      if (data) {
        if (await this.#follow(data.kod, data.kalanSn, active, wait)) return;
        continue;
      }
      onState({ step: status === 0 ? "offline" : status === 429 ? "full" : "unready" });
      await wait(status === 0 ? OFFLINE_MS : BUSY_MS);
    }
  }

  /** Kod ekrandayken onayı bekler. Hesap alındıysa `true`; yeni kod gerekiyorsa `false`. */
  async #follow(code: string, seconds: number, active: () => boolean, wait: (ms: number) => Promise<unknown>): Promise<boolean> {
    const { server, deviceKey, fetch, onState, onAccount } = this.#options;
    const show = (left: number) => onState({ step: "code", code, minutes: Math.ceil(left / 60), backupOnly: this.#backupOnly });
    const until = Date.now() + seconds * 1000;
    show(seconds);
    for (;;) {
      await wait(POLL_MS);
      if (!active()) return false;
      const { data } = await call<Reply>(server, deviceKey, fetch, "GET");
      if (!active()) return false;
      if (!data) {
        // Kısa kesintide kod durur; süresi dolduysa artık işe yaramaz.
        if (Date.now() >= until) return false;
      } else if (data.durum === "bekliyor") {
        show(data.kalanSn);
      } else if (data.durum === "yok") {
        return false;
      } else if (data.kaynak === null) {
        const linked = await acknowledge(server, deviceKey, fetch);
        if (linked === undefined) continue;
        if (!active()) return false;
        if (linked && this.#options.onBackup?.()) return true;
        this.#backupOnly = true;
        return false;
      } else if (await onAccount(data.kaynak).then(() => true, () => false)) {
        return true;
      }
    }
  }
}
