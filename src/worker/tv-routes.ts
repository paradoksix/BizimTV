import { json, readFields, refused } from "./http.ts";
import { isReady, keyDigest } from "./session.ts";
import { tvOf } from "./tv.ts";

const MAX_PART = 1024 * 1024;
/** Parçanın çevresindeki alanlara ve kaçış karakterlerine pay. */
const MAX_PART_BODY = MAX_PART + 64 * 1024;

const PART_PATH = /^\/tv\/yedek\/(ortak|profil-[a-z0-9]{1,16})$/;

/** Çerez kullanılmadığı için her kökene açıktır. "*" `Authorization`'ı kapsamaz, adıyla yazılır. */
const DEVICE_CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-headers": "authorization, content-type",
  "access-control-allow-methods": "GET, POST, PUT, DELETE",
};

/** ViTV'nin yolları. Kimlik, TV'nin kendi ürettiği anahtardır. */
export async function device(request: Request, url: URL, env: Env): Promise<Response> {
  const reply = request.method === "OPTIONS" ? new Response(null, { status: 204 }) : await answer(request, url.pathname, env);
  for (const [name, value] of Object.entries(DEVICE_CORS)) reply.headers.set(name, value);
  return reply;
}

async function answer(request: Request, path: string, env: Env): Promise<Response> {
  const route = `${request.method} ${path}`;
  if (route === "GET /tv/yokla") return new Response(null, { status: 204, headers: { "cache-control": "no-store" } });
  if (!(await isReady(env))) return refused(503, "ayarsiz");
  const key = /^Bearer ([\w-]{43})$/.exec(request.headers.get("authorization") ?? "")?.[1];
  if (!key) return refused(401, "anahtar");

  const id = await keyDigest(key);
  const tv = tvOf(env);
  switch (route) {
    case "POST /tv/esles": {
      const fields = await readFields(request);
      if (fields instanceof Response) return fields;
      const asked = await tv.ask(id, fields.model);
      return "error" in asked ? refused(429, asked.error) : json(asked);
    }
    case "GET /tv/esles":
      return json(await tv.pairing(id));
    case "DELETE /tv/esles":
      return json(await tv.taken(id));
    case "POST /tv/ayril":
      await tv.remove(id);
      return json({ ok: true });
  }

  const part = PART_PATH.exec(path)?.[1];
  if (part && request.method === "GET") {
    const found = await tv.read(id, part);
    if ("error" in found) return refused(401, found.error);
    const { text, ...rest } = found;
    return json({ ...rest, veri: text === null ? null : JSON.parse(text) });
  }
  if (part && request.method === "PUT") return save(request, env, id, part);
  return refused(404, "yok");
}

async function save(request: Request, env: Env, id: string, part: string): Promise<Response> {
  const fields = await readFields(request, MAX_PART_BODY);
  if (fields instanceof Response) return fields;
  const { surum, veri } = fields;
  if (!Number.isSafeInteger(surum) || (surum as number) < 0 || veri === undefined) return refused(400, "bicim");
  const text = veri === null ? null : JSON.stringify(veri);
  if (text !== null && new TextEncoder().encode(text).byteLength > MAX_PART) return refused(413, "cok_buyuk");

  const written = await tvOf(env).write(id, part, surum as number, text);
  if (!("error" in written)) return json(written);
  if (written.error === "tanimsiz") return refused(401, written.error);
  const { error: hata, ...rest } = written;
  return json({ hata, ...rest }, 409);
}
