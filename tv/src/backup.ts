import type { Fetch } from "../../src/core/types.ts";
import { digest, fit, isEmpty, readProfile, readShared, VERSION } from "./merge.ts";
import type { ProfilePart, SharedPart } from "./types.ts";

export type BackupState =
  /** TV sunucuya bağlı değil. */
  | { kind: "off" }
  | { kind: "reading" }
  /** `at`: sunucudaki son yazım. */
  | { kind: "ok"; at?: number }
  /** Sunucuya ulaşılamıyor; kendiliğinden yeniden denenir. */
  | { kind: "waiting" }
  /** Telefondaki sayfadan kaldırıldı. */
  | { kind: "removed" }
  | { kind: "refused"; code: string };

type Parts = Record<string, ProfilePart>;

interface Deps {
  server: string;
  deviceKey: string;
  fetch: Fetch;
  now(): number;
  local(): { shared: SharedPart; profiles: Parts };
  /** Hiçbir şey oynamıyorken çözülür: izlerken açık profil değişmesin. */
  idle(): Promise<void>;
  /** Sunucudan okunanlar yereldekilerle birleştirilir. Çakışmada yalnızca yeniden okunan gelir. */
  onRemote(shared: SharedPart | undefined, parts: Parts): void;
  onState(state: BackupState): void;
}

const SOON_MS = 30_000;
/** Kalınan yer film oynarken sürekli değişir. */
const PLACE_MS = 5 * 60_000;
const RETRY_MS = [1, 2, 5, 15].map((minutes) => minutes * 60_000);
const TIMEOUT_MS = 30_000;
const MAX_CLASHES = 3;
/** Sunucunun sınırı. */
const MAX_BYTES = 1_048_576;
const SMALL_BYTES = 512 * 1024;

const SHARED = "ortak";
const isNewer = (raw: unknown): boolean => typeof raw === "object" && raw !== null && "v" in raw && Number(raw.v) > VERSION;
/** Yalnızca kendiliğinden oluşmuş boş profil var. */
const isUntouched = (shared: SharedPart, parts: Parts): boolean => shared.profiles.every(({ auto }) => auto) && Object.values(parts).every(isEmpty);
const partOf = (id: string): string => `profil-${id}`;

interface Known {
  version: number;
  text: string;
  /** Daha yeni bir uygulama yazmış; biçimi bilinmediği için üstüne yazılmaz. */
  newer: boolean;
}

/** İşi yarıda kesen sorun; `state` kullanıcıya gösterilir. */
class Halt extends Error {
  readonly state: BackupState;
  constructor(state: BackupState) {
    super(state.kind);
    this.state = state;
  }
}

/**
 * Favorileri, kalınan yerleri, ayarları ve profilleri sunucuyla eşitler.
 * Kural: bu açılışta okunmamış parça yazılmaz. Yeni kurulan boş TV dolu yedeği böyle ezemez.
 */
export class Backup {
  readonly #deps: Deps;
  #state: BackupState = { kind: "off" };
  /** Sunucudaki hâli bilinen parçalar; yalnızca bunlar yazılabilir. */
  readonly #known = new Map<string, Known>();
  /** Artar; eski işin geç gelen yanıtı uygulanmaz. */
  #run = 0;
  #abort = new AbortController();
  #working: Promise<void> | undefined;
  #timer: ReturnType<typeof setTimeout> | undefined;
  #due = Infinity;
  /** Daha gönderilmemiş değişiklik var. */
  #dirty = false;
  /** Yedekten gelenler birleştiriliyor; farkı aynı iş yazar, değişiklik sayılmaz. */
  #absorbing = false;
  #failures = 0;
  #at: number | undefined;

  constructor(deps: Deps) {
    this.#deps = deps;
  }

  get state(): BackupState {
    return this.#state;
  }

  /** Okur, birleştirir, fark varsa yazar. Bitince ya da süre dolunca çözülür; geç kalan iş arkada sürer. */
  async start(waitMs?: number): Promise<void> {
    this.#end();
    this.#set({ kind: "reading" });
    const work = this.#sync();
    if (waitMs === undefined) return work;
    let timer: ReturnType<typeof setTimeout> | undefined;
    await Promise.race([work, new Promise((resolve) => (timer = setTimeout(resolve, waitMs)))]);
    clearTimeout(timer);
  }

  /** `place`: yalnızca kalınan yer değişti. */
  changed(place = false): void {
    if (!this.#linked || this.#absorbing) return;
    this.#dirty = true;
    // Ulaşılamıyorsa sıradaki deneme onu da götürür.
    if (this.#failures === 0) this.#schedule(place ? PLACE_MS : SOON_MS);
  }

  /** Bekleyen değişikliği hemen gönderir. */
  async flush(): Promise<void> {
    await this.#working;
    if (this.#dirty && this.#linked) await this.#sync();
  }

  stop(): void {
    this.#end();
    this.#set({ kind: "off" });
  }

  get #linked(): boolean {
    return this.#state.kind !== "off" && this.#state.kind !== "removed";
  }

  #end(): void {
    this.#run++;
    this.#abort.abort();
    this.#abort = new AbortController();
    this.#working = undefined;
    this.#cancel();
    this.#known.clear();
    [this.#dirty, this.#failures, this.#at] = [false, 0, undefined];
  }

  #set(state: BackupState): void {
    this.#state = state;
    this.#deps.onState(state);
  }

  /** Daha yakın bir gönderim varsa o durur. */
  #schedule(ms: number): void {
    const due = this.#deps.now() + ms;
    if (due >= this.#due) return;
    this.#cancel();
    this.#due = due;
    this.#timer = setTimeout(() => void this.#sync(), ms);
  }

  #cancel(): void {
    clearTimeout(this.#timer);
    this.#due = Infinity;
  }

  /** Aynı anda tek iş sürer. */
  #sync(): Promise<void> {
    const run = this.#run;
    const before = this.#working;
    const work = (async () => {
      await before;
      if (run !== this.#run) return;
      this.#cancel();
      this.#dirty = false;
      try {
        await this.#exchange(run);
        if (run !== this.#run) return;
        this.#failures = 0;
        this.#set({ kind: "ok", ...(this.#at === undefined ? {} : { at: this.#at }) });
      } catch (error) {
        if (run !== this.#run) return;
        // Beklenmeyen hata da yedeği kilitlemez, sonra yeniden denenir.
        const state: BackupState = error instanceof Halt ? error.state : { kind: "refused", code: "beklenmeyen" };
        this.#cancel();
        this.#set(state);
        if (state.kind === "removed") return;
        this.#dirty = true;
        this.#schedule(RETRY_MS[Math.min(this.#failures++, RETRY_MS.length - 1)]!);
      }
    })();
    this.#working = work;
    return work;
  }

  async #exchange(run: number): Promise<void> {
    for (let clashes = 0; ; ) {
      await this.#read(run);
      if (run !== this.#run) return;
      const clashed = await this.#write(run);
      if (run !== this.#run || !clashed) return;
      if (++clashes === MAX_CLASHES) throw new Halt({ kind: "waiting" });
    }
  }

  /** Bilinmeyen parçaları okur. Hepsi okunmadan hiçbiri uygulanmaz. */
  async #read(run: number): Promise<void> {
    const { now, local, idle, onRemote } = this.#deps;
    const found = new Map<string, Known>();
    const fetch = async (part: string): Promise<unknown> => {
      const { surum, veri, zaman } = await this.#call<{ surum: number; veri: unknown; zaman?: number }>("GET", part);
      if (!Number.isSafeInteger(surum)) throw new Halt({ kind: "refused", code: "bicim" });
      found.set(part, { version: surum, text: digest(veri ?? null), newer: isNewer(veri) });
      if (zaman !== undefined) this.#at = Math.max(this.#at ?? 0, zaman);
      return veri ?? null;
    };
    const shared = this.#known.has(SHARED) ? undefined : readShared(await fetch(SHARED), now());
    if (run !== this.#run) return;
    const marks = [...(shared?.profiles ?? []), ...local().shared.profiles];
    const wanted = [...new Set(marks.map(({ id }) => id))].filter((id) => !this.#known.has(partOf(id)));
    const read = await Promise.all(wanted.map(async (id) => [id, await fetch(partOf(id))] as const));
    if (run !== this.#run) return;
    // Silinmiş profilinki de verilir: hangi tarafın yeni olduğu birleşince belli olur.
    const parts = Object.fromEntries(read.flatMap(([id, raw]) => (raw === null ? [] : [[id, readProfile(raw, now())]])));
    if (shared || Object.keys(parts).length > 0) {
      await idle();
      if (run !== this.#run) return;
      this.#absorbing = true;
      try {
        onRemote(shared, parts);
      } finally {
        this.#absorbing = false;
      }
    }
    // Birleşmeden yazılabilir sayılmaz.
    for (const [part, state] of found) this.#known.set(part, state);
  }

  /** Sunucudakinden farklı parçaları yazar. Bu arada başka TV yazmışsa `true`. */
  async #write(run: number): Promise<boolean> {
    const { shared, profiles } = this.#deps.local();
    const wanted = new Map<string, SharedPart | ProfilePart | null>([[SHARED, shared]]);
    for (const { id, gone } of shared.profiles) wanted.set(partOf(id), gone ? null : (profiles[id] ?? null));
    let clashed = false;
    let refused: Halt | undefined;
    for (const [part, value] of wanted) {
      const known = this.#known.get(part);
      // Birleştirirken yeni bir profil çıkmış olabilir; okunmadan yazılmaz.
      if (!known) {
        clashed = true;
        continue;
      }
      if (known.newer) {
        if (digest(value) !== known.text) refused = new Halt({ kind: "refused", code: "yeni_surum" });
        continue;
      }
      if (value === null && known.version === 0) continue;
      // Sunucu parçayı çözemiyor: geçici olabilir, kullanılmamış TV üstüne yazmaz.
      if (part === SHARED && known.version > 0 && known.text === "null" && isUntouched(shared, profiles)) return false;
      const wrote = await this.#put(part, known, value && "favorites" in value ? fit(value, MAX_BYTES) : value).catch((error: unknown) => {
        // Sunucunun almadığı parça ötekileri durdurmaz.
        if (!(error instanceof Halt) || error.state.kind !== "refused") throw error;
        refused = error;
        return true;
      });
      if (run !== this.#run) return false;
      // Profil listesi yeniden okunmadan ötekiler yazılmaz; eski listeye göre yaşayan bir profil silinebilirdi.
      if (!wrote) return true;
    }
    if (refused) throw refused;
    return clashed;
  }

  async #put(part: string, known: Known, value: SharedPart | ProfilePart | null, last = false): Promise<boolean> {
    const text = digest(value);
    if (text === known.text || (known.text === "null" && value && "favorites" in value && isEmpty(value))) return true;
    const run = this.#run;
    try {
      const { surum } = await this.#call<{ surum: number }>("PUT", part, { surum: known.version, veri: value });
      if (run !== this.#run) return true;
      this.#known.set(part, { version: surum, text, newer: false });
      this.#at = this.#deps.now();
      return true;
    } catch (error) {
      if (run !== this.#run || !(error instanceof Halt) || error.state.kind !== "refused") throw error;
      if (error.state.code === "eski") {
        // Başka TV yazmış; öteki parçalara da dokunmuş olabilir, hepsi yeniden okunur.
        this.#known.clear();
        return false;
      }
      if (error.state.code === "cok_buyuk" && !last && value && "favorites" in value) return this.#put(part, known, fit(value, SMALL_BYTES), true);
      throw error;
    }
  }

  /** Sorun yalnızca koduyla anılır. */
  async #call<T>(method: string, part: string, body?: object): Promise<T> {
    const { server, deviceKey, fetch } = this.#deps;
    const controller = new AbortController();
    const cancel = () => controller.abort();
    const timer = setTimeout(cancel, TIMEOUT_MS);
    const ending = this.#abort.signal;
    ending.addEventListener("abort", cancel);
    let reply: Response;
    let data: unknown;
    try {
      reply = await fetch(`${server}/tv/yedek/${part}`, {
        method,
        headers: { authorization: `Bearer ${deviceKey}`, ...(body ? { "content-type": "application/json" } : {}) },
        signal: controller.signal,
        ...(body ? { body: JSON.stringify(body) } : {}),
      });
      data = await reply.json().catch(() => undefined);
    } catch {
      throw new Halt({ kind: "waiting" });
    } finally {
      clearTimeout(timer);
      ending.removeEventListener("abort", cancel);
    }
    if (reply.status === 401) throw new Halt({ kind: "removed" });
    if (reply.ok && typeof data === "object" && data !== null) return data as T;
    const { hata } = (data ?? {}) as { hata?: unknown };
    throw new Halt({ kind: "refused", code: typeof hata === "string" && /^[a-z_]{1,24}$/.test(hata) ? hata : `http_${reply.status}` });
  }
}
