import type { Happening } from "./journal.ts";
import type { Archive, LiveList, ProfilePart, SavedAccount, SharedPart, TvSettings, ViewerData } from "./types.ts";

/** Anahtarla değer saklayan depo. Gerçeği IndexedDB'dir; `localStorage` anahtarı saklayamaz. */
export interface Store {
  get(key: string): Promise<unknown>;
  put(key: string, value: unknown): Promise<void>;
  delete(key: string): Promise<void>;
  clear(): Promise<void>;
}

export interface Entries {
  hesap: SavedAccount;
  liste: LiveList;
  arsiv: Archive;
  /** Cihaz anahtarı. */
  cihaz: string;
  ortak: SharedPart;
  /** Profillerin kayıtları, kimlikleriyle. */
  profiller: Record<string, ProfilePart>;
  /** Açık profil; "" ise daha seçilmedi. */
  acik: string;
  /** Ters giden son işler; yedeğe girmez. */
  gunluk: readonly Happening[];
  /** Profillerden önceki kayıtlar; ilk profile taşınınca silinir. */
  izleyen: ViewerData;
  ayarlar: TvSettings;
}

type Sealed = { iv: Uint8Array<ArrayBuffer>; data: ArrayBuffer };

const KEY = "anahtar";
const encoder = new TextEncoder();

/**
 * Cihazdaki şifreli kayıt. Anahtar dışarı verilemez; bu, meraklı bakışı ve kayıtlara sızmayı önler,
 * TV'nin deposunu ele geçirene karşı kesin koruma değildir.
 */
export class Vault {
  #lost = false;
  #closed = false;
  #clearing: Promise<void> | undefined;
  #writing: Promise<unknown> = Promise.resolve();
  readonly #store: Store;
  readonly #key: CryptoKey;

  private constructor(store: Store, key: CryptoKey) {
    this.#store = store;
    this.#key = key;
  }

  static async open(store: Store): Promise<Vault> {
    const known = await store.get(KEY);
    if (known instanceof CryptoKey) return new Vault(store, known);
    const key = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
    await store.put(KEY, key);
    return new Vault(store, key);
  }

  /** Var olan bir kayıt açılamadı: anahtar silinmiş, kayıt bozulmuş ya da depo onu vermiyor. */
  get lost(): boolean {
    return this.#lost;
  }

  /** Süren yazışlar bitince çözülür; biri başarısız olsa da. */
  get settled(): Promise<unknown> {
    return this.#writing;
  }

  async read<K extends keyof Entries>(name: K): Promise<Entries[K] | undefined> {
    await this.#writing;
    let sealed: unknown;
    try {
      sealed = await this.#store.get(name).catch(() => this.#store.get(name));
    } catch {
      // Biri okunamıyor diye ötekilerden vazgeçilmez. Hata geçici olabilir; kayıt silinmez, yenisi üstüne yazılır.
      this.#lost = true;
      return undefined;
    }
    if (sealed === undefined) return undefined;
    try {
      const { iv, data } = sealed as Sealed;
      const plain = await crypto.subtle.decrypt(this.#with(iv, name), this.#key, data);
      return JSON.parse(new TextDecoder().decode(plain)) as Entries[K];
    } catch {
      this.#lost = true;
      await this.#store.delete(name);
      return undefined;
    }
  }

  write<K extends keyof Entries>(name: K, value: Entries[K]): Promise<void> {
    return this.#next(async () => {
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const data = await crypto.subtle.encrypt(this.#with(iv, name), this.#key, encoder.encode(JSON.stringify(value)));
      await this.#store.put(name, { iv, data } satisfies Sealed);
    });
  }

  remove(name: keyof Entries): Promise<void> {
    return this.#next(() => this.#store.delete(name));
  }

  /** Her şeyi, şifreleme anahtarını da siler. Bundan sonra bu kasaya yazılamaz. Başarısız olursa yeniden istenebilir. */
  clear(): Promise<void> {
    this.#closed = true;
    return (this.#clearing ??= this.#writing.then(() => this.#store.clear()).catch((error: unknown) => {
      this.#clearing = undefined;
      throw error;
    }));
  }

  /** Yazışlar sıraya girer; yavaş kalan eski yazış yenisinin üstüne yazmaz. */
  #next(work: () => Promise<void>): Promise<void> {
    if (this.#closed) return Promise.resolve();
    const done = this.#writing.then(work);
    this.#writing = done.catch(() => {});
    return done;
  }

  /** Kaydın adı da doğrulanır: bir kayıt ötekinin yerine konamaz. */
  #with(iv: Uint8Array<ArrayBuffer>, name: string): AesGcmParams {
    return { name: "AES-GCM", iv, additionalData: encoder.encode(name) };
  }
}

export function indexedStore(name = "vitv"): Store {
  const database = new Promise<IDBDatabase>((resolve, reject) => {
    const opening = indexedDB.open(name, 1);
    opening.onupgradeneeded = () => opening.result.createObjectStore("kayit");
    opening.onsuccess = () => resolve(opening.result);
    opening.onerror = () => reject(opening.error);
  });
  const run = async <T>(mode: IDBTransactionMode, work: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> => {
    const transaction = (await database).transaction("kayit", mode);
    const request = work(transaction.objectStore("kayit"));
    return new Promise((resolve, reject) => {
      transaction.oncomplete = () => resolve(request.result);
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error);
    });
  };
  return {
    get: (key) => run("readonly", (store) => store.get(key)),
    put: async (key, value) => void (await run("readwrite", (store) => store.put(value, key))),
    delete: (key) => run("readwrite", (store) => store.delete(key)),
    clear: () => run("readwrite", (store) => store.clear()),
  };
}
