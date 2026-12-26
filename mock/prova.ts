/**
 * TV denemelerinin uydurma sağlayıcıya eklediği adresler (docs/vitv-yol-haritasi.md, 3. bölüm):
 *   /live/kullanici/parola/21.ts  hiç bitmeyen TS; ?ilk= baştaki birikim, ?sonra= kaçıncı saniyede, ?nasil= bitir|kopar|sus
 *   /_kimlik                      bu isteğin ve son yayın isteğinin User-Agent'ı
 *   /ornek/<dosya>, /afis/N.jpg   örnek dosyalar; her N aynı resmi ayrı adresten verir
 *   /_kayit/<anahtar>             deneme uygulamasının sonuçları: POST ekler, GET okur, DELETE siler
 */
import { endless, type Ending } from "./yayin.ts";

/** Örnek dosyayı okur; istek, varsa Range başlığı için verilir. */
export type Samples = (name: string, request?: Request) => Promise<Response>;

export interface Log {
  add(text: string): Promise<void>;
  read(): Promise<string>;
  clear(): Promise<void>;
}

const TYPES: Record<string, string> = { ts: "video/mp2t", mkv: "video/x-matroska", mp4: "video/mp4", jpg: "image/jpeg" };
const PASSED = ["content-length", "content-range", "accept-ranges"];
const MAX_LOG = 64 * 1024;

function inMemory(): Log {
  let lines: string[] = [];
  return { add: async (text) => void lines.push(text), read: async () => lines.join("\n"), clear: async () => void (lines = []) };
}

/** Bu adreslerden biri değilse undefined döner; istek uydurma sağlayıcıya gider. */
export function rehearsal(samples: Samples, key?: string, log: Log = inMemory()): (request: Request) => Promise<Response | undefined> {
  let clip: Uint8Array | undefined;
  let player: string | null = null;

  async function sample(name: string, request?: Request): Promise<Response> {
    const file = await samples(name, request);
    if (!file.ok) return new Response("", { status: file.status });
    const headers = new Headers({ "content-type": TYPES[name.split(".").pop()!] ?? "application/octet-stream" });
    for (const passed of PASSED) {
      const value = file.headers.get(passed);
      if (value) headers.set(passed, value);
    }
    return new Response(file.body, { status: file.status, headers });
  }

  return async (request) => {
    const { pathname, searchParams } = new URL(request.url);
    if (pathname === "/_kimlik") return Response.json({ istek: request.headers.get("user-agent"), yayin: player });
    if (pathname === "/live/kullanici/parola/21.ts") {
      player = request.headers.get("user-agent");
      clip ??= new Uint8Array(await (await samples("yayin.ts")).arrayBuffer());
      const after = Number(searchParams.get("sonra")) || undefined;
      const how = (searchParams.get("nasil") ?? "bitir") as Ending["how"];
      const body = endless(clip, { seconds: 3.2, burst: Number(searchParams.get("ilk") ?? 4), ...(after ? { after } : {}), ...(how ? { how } : {}) });
      return new Response(body, { headers: { "content-type": "video/mp2t", "cache-control": "no-store" } });
    }
    const [, name] = /^\/ornek\/([\w-]+\.\w+)$/.exec(pathname) ?? [];
    if (name) return sample(name, request);
    if (pathname.startsWith("/ornek/")) return new Response("", { status: 404 });
    if (/^\/afis\/\d+\.jpg$/.test(pathname)) return sample("afis.jpg");
    if (pathname.startsWith("/_kayit/")) {
      if (!key || pathname !== `/_kayit/${key}`) return new Response("", { status: 404 });
      if (request.method === "POST") await log.add((await request.text()).slice(0, MAX_LOG));
      else if (request.method === "DELETE") await log.clear();
      else return new Response(await log.read(), { headers: { "content-type": "text/plain; charset=utf-8" } });
      return new Response(null, { status: 204 });
    }
    return undefined;
  };
}
