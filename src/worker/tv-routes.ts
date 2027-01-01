import { type ErrorCode, ERROR_TEXT, SourceError } from "../core/errors.ts";
import { parseSource } from "../core/source.ts";
import type { Source } from "../core/types.ts";
import { type Fields, json, readFields, refused } from "./http.ts";
import { profileOf } from "./profile.ts";
import { isReady, keyDigest } from "./session.ts";
import { type CodeProblem, tvOf } from "./tv.ts";

const MAX_PART = 1024 * 1024;
/** Parçanın çevresindeki alanlara ve kaçış karakterlerine pay. */
const MAX_PART_BODY = MAX_PART + 64 * 1024;

const PART_PATH = /^\/tv\/yedek\/(ortak|profil-[a-z0-9]{1,16})$/;

const PROBLEM_TEXT: Record<CodeProblem | ErrorCode, string> = {
  ...ERROR_TEXT,
  kod_bicim: "Kod 8 karakterdir, TV'deki gibi yazın",
  kod_yanlis: "Bu kod geçerli değil ya da süresi doldu. TV'deki koda bakın",
  kod_kilitli: "Çok fazla yanlış kod yazıldı, 10 dakika sonra yeniden deneyin",
};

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

/** Kurulum sayfasının ViTV yolları; oturum ve köken önceden denetlenmiştir. */
export async function tvPage(action: string, post: boolean, fields: Fields, env: Env): Promise<Response> {
  const tv = tvOf(env);
  switch (`${post ? "POST" : "GET"} ${action}`) {
    case "GET durum": {
      const [overview, hesaplar] = await Promise.all([tv.overview(), profileOf(env).accounts()]);
      return json({ ...overview, hesaplar });
    }
    case "POST kod":
      return outcome(await tv.find(fields.kod));
    case "POST gonder": {
      const source = fields.yalnizYedek === true ? null : await sourceFor(fields.kaynak, env);
      return outcome(source && "error" in source ? source : await tv.send(fields.kod, source));
    }
    case "POST kaldir":
      await tv.remove(fields.id);
      return json({ ok: true });
    case "POST yedek-sil":
      await tv.eraseBackup();
      return json({ ok: true });
    default:
      return refused(404, "yok");
  }
}

/** İş hataları sayfada gösterilecek metinle döner. */
function outcome(result: object | { error: CodeProblem | ErrorCode }): Response {
  return "error" in result ? json({ hata: result.error, metin: PROBLEM_TEXT[result.error] }) : json(result);
}

/** Kayıtlı hesap ya da formda yazılan. Sağlayıcıda sınanmaz: bağlanacak olan TV'dir, bulut engellenmiş olabilir. */
async function sourceFor(input: unknown, env: Env): Promise<Source | { error: ErrorCode }> {
  const saved = (input as { saved?: unknown } | null | undefined)?.saved;
  if (saved !== undefined) return profileOf(env).sourceOf(saved);
  try {
    return parseSource(input);
  } catch (error) {
    if (error instanceof SourceError) return { error: error.code };
    throw error;
  }
}
