/**
 * Uydurma sağlayıcının Cloudflare'deki hâli; TV provası için ayrı bir Worker olarak yayınlanır.
 * İstekler tek bir Durable Object'te işlenir: bitmeyen yayın ve büyük arşiv, Worker'ın işlemci sınırına sığmaz.
 */
import { panel, VIDEO } from "./panel.ts";
import { rehearsal, type Log, type Samples } from "./prova.ts";

interface Env {
  /** Örnek dosyaların durduğu adres, sonunda bölü çizgisiyle. */
  ORNEK: string;
  KAYIT_ANAHTARI?: string;
  PROVA: { idFromName(name: string): unknown; get(id: unknown): { fetch(request: Request): Promise<Response> } };
}
interface Storage {
  put(key: string, value: string): Promise<void>;
  list(): Promise<Map<string, string>>;
  deleteAll(): Promise<void>;
}

const PASSED = ["content-length", "content-range", "accept-ranges"];

const ranged = (url: string, request?: Request) => {
  const range = request?.headers.get("range");
  return fetch(url, { method: request?.method === "HEAD" ? "HEAD" : "GET", headers: range ? { range } : {} });
};

/** Barındıran site videoyu genel dosya türüyle verir ve bazı oynatıcılar onu açmaz; gerçek panel gibi doğru türle verilir. */
async function video(request: Request): Promise<Response> {
  const file = await ranged(VIDEO, request);
  const headers = new Headers({ "content-type": "video/mp4" });
  for (const name of PASSED) {
    const value = file.headers.get(name);
    if (value) headers.set(name, value);
  }
  return new Response(file.body, { status: file.status, headers });
}

export class Prova {
  #extra: ReturnType<typeof rehearsal>;

  constructor({ storage }: { storage: Storage }, env: Env) {
    const samples: Samples = (name, request) => ranged(env.ORNEK + name, request);
    let count = 0;
    const log: Log = {
      add: (text) => storage.put(`${Date.now()}-${String(count++).padStart(6, "0")}`, text),
      read: async () => [...(await storage.list()).values()].join("\n"),
      clear: () => storage.deleteAll(),
    };
    this.#extra = rehearsal(samples, env.KAYIT_ANAHTARI, log);
  }

  async fetch(request: Request): Promise<Response> {
    const extra = await this.#extra(request);
    if (extra) return extra;
    const reply = await panel(request);
    return reply.headers.get("location") === VIDEO ? video(request) : reply;
  }
}

export default {
  fetch: (request: Request, env: Env): Promise<Response> => env.PROVA.get(env.PROVA.idFromName("prova")).fetch(request),
};
