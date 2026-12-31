import { ERROR_TEXT } from "../core/errors.ts";
import { clientOf } from "../core/playback.ts";
import { checkSelection, MANIFEST_BUDGET, manifestBytes, MAX_HOME, readRefs } from "../core/stremio.ts";
import type { Selection } from "../core/types.ts";
import { picture } from "./picture.ts";
import type { Profile, SaveProblem } from "./profile.ts";
import { checkSession, isReady, issueSession, passwordOk } from "./session.ts";

export { Profile } from "./profile.ts";
export { Tv } from "./tv.ts";

const MAX_BODY = 64 * 1024;
const CORS = { "access-control-allow-origin": "*", "access-control-allow-headers": "*" };

const PROBLEM_TEXT: Record<SaveProblem, string> = {
  ...ERROR_TEXT,
  home_empty: "Ana sayfa için en az bir kategori seçin",
  home_many: `Ana sayfada en çok ${MAX_HOME} kategori olabilir`,
  too_big: "Seçilen kategoriler Stremio'nun sınırını aşıyor, birkaçını kapatın",
  changed: "Kayıt sürerken ayarlar değişti, sayfayı yenileyip yeniden deneyin",
};

/** Kapının yolları: canlı kanal, sonra film ("f12") ve bölüm ("d7-99") dosyası. */
const LIVE_PATH = /^\/yayin\/([xm][a-z0-9]+)\.(m3u8|ts|akis)$/;
const FILE_PATH = /^\/yayin\/(f[a-z0-9]+|d[a-z0-9]+-[a-z0-9]+)\.([a-z0-9]{2,5})$/;

type Fields = Record<string, unknown>;

/** Tek kullanıcı, tek profil. */
const profileOf = (env: Env): DurableObjectStub<Profile> => env.PROFILE.get(env.PROFILE.idFromName("profil"));

function json(body: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return Response.json(body, { status, headers: { "cache-control": "no-store", "x-content-type-options": "nosniff", ...headers } });
}

const refused = (status: number, hata: string, headers?: Record<string, string>): Response => json({ hata }, status, headers);

/** İş hataları sayfada gösterilecek metinle döner. */
function outcome(result: object): Response {
  if (!("error" in result)) return json(result);
  const code = result.error as SaveProblem;
  return json({ hata: code, metin: PROBLEM_TEXT[code] });
}

async function addon(request: Request, url: URL, env: Env): Promise<Response> {
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  // Yol çözülmeden aktarılır: kategori adındaki & ve / bölmeden sonra çözülmelidir.
  const [, token, path] = /^\/([\w-]{43})(\/.+)$/.exec(url.pathname) ?? [];
  if (!token || !path || !/^(GET|HEAD)$/.test(request.method)) return json({ error: "not found" }, 404, CORS);
  if (path === "/configure") return Response.redirect(new URL("/", url).href, 302);
  const [, id, format] = LIVE_PATH.exec(path) ?? FILE_PATH.exec(path) ?? [];
  if (id && format) return playback(request, url, env, token, id, format);
  const reply = await profileOf(env).addon(token, path, url.origin);
  return new Response(reply.body, {
    status: reply.status,
    headers: { ...CORS, "content-type": "application/json; charset=utf-8", "cache-control": reply.cache },
  });
}

/** Yayın kapısı: video buradan geçmez, yalnızca kimin nereye gideceği söylenir. */
async function playback(request: Request, url: URL, env: Env, token: string, id: string, format: string): Promise<Response> {
  const agent = request.headers.get("user-agent");
  const opening = await profileOf(env).open(token, {
    id,
    format,
    client: clientOf(request.method, agent, request.headers.get("range")),
    session: /^[\w-]{8}$/.exec(url.searchParams.get("s") ?? "")?.[0],
    segment: url.searchParams.has("n"),
    head: request.method === "HEAD",
    agent: agent ?? "",
    path: url.pathname,
  });
  const headers = { ...CORS, "cache-control": "no-store" };
  switch (opening.kind) {
    case "redirect":
      return new Response(null, { status: 302, headers: { ...headers, location: opening.url } });
    case "playlist":
      return new Response(opening.body, { headers: { ...headers, "content-type": "application/vnd.apple.mpegurl" } });
    case "refused":
      return new Response(null, { status: 403, headers });
    case "missing":
      return json({ error: "not found" }, 404, CORS);
  }
}

async function readFields(request: Request): Promise<Fields | Response> {
  if (Number(request.headers.get("content-length")) > MAX_BODY) return refused(413, "cok_buyuk");
  const text = await request.text();
  if (text.length > MAX_BODY) return refused(413, "cok_buyuk");
  try {
    const fields: unknown = JSON.parse(text);
    if (typeof fields === "object" && fields !== null && !Array.isArray(fields)) return fields as Fields;
  } catch {
    // aşağıda 400 döner
  }
  return refused(400, "bicim");
}

async function signIn(env: Env, fields: Fields): Promise<Response> {
  const correct = await passwordOk(env, fields.parola);
  const { allowed, retryAfterSec } = await profileOf(env).attempt(correct);
  if (retryAfterSec > 0) return refused(429, "kilitli", { "retry-after": String(retryAfterSec) });
  if (!allowed) return refused(401, "parola");
  return json({ ok: true }, 200, { "set-cookie": await issueSession(env, Date.now()) });
}

function measure(input: unknown): Response {
  const { home, discover } = (input ?? {}) as Partial<Selection>;
  const selection = { home: readRefs(home), discover: readRefs(discover) };
  const problem = checkSelection(selection);
  return json({
    bytes: manifestBytes(selection),
    max: MANIFEST_BUDGET,
    ...(problem ? { hata: problem, metin: PROBLEM_TEXT[problem] } : {}),
  });
}

async function api(request: Request, url: URL, env: Env): Promise<Response> {
  const action = url.pathname.slice("/api/".length);
  if (!(await isReady(env))) return refused(503, "ayarsiz");

  const post = request.method === "POST";
  // Çerez SameSite=Strict; bu denetim başka sitelerin istek göndermesine karşı ikinci engeldir.
  const ours = request.headers.get("origin") === url.origin && request.headers.get("content-type")?.startsWith("application/json");
  if (post && !ours) return refused(403, "kaynak");

  if (post && action === "giris") {
    const fields = await readFields(request);
    return fields instanceof Response ? fields : signIn(env, fields);
  }
  if (!(await checkSession(env, request.headers.get("cookie"), Date.now()))) return refused(401, "oturum");

  const profile = profileOf(env);
  if (request.method === "GET" && action === "durum") return json(await profile.status());
  if (request.method === "GET" && action === "gorsel") return (await picture(url.searchParams.get("adres"))) ?? refused(404, "gorsel");
  if (!post) return refused(404, "yok");

  const fields = await readFields(request);
  if (fields instanceof Response) return fields;
  switch (action) {
    case "sina":
      return outcome(await profile.probe(fields.source));
    case "boyut":
      return measure(fields.selection);
    case "kaydet":
      return outcome(await profile.save({ source: fields.source, selection: fields.selection as Selection | undefined }));
    case "eslesmeler":
      return json({ adlar: await profile.titleNames(fields.yapimlar) });
    case "onizleme":
      return json({ previews: await profile.previews(fields.kategoriler) });
    case "eslesme-listesi":
      return json({ liste: await profile.matches() });
    case "kaynak":
      return outcome(await profile.sourceFields(fields.id));
    case "unut":
      return outcome(await profile.forget(fields.id));
    case "yenile":
      return outcome(await profile.refreshNow());
    case "ayarlar":
      return outcome(await profile.setSettings(fields));
    case "adres":
      return json(await profile.rotate());
    case "sil":
      await profile.wipe();
      return json({ ok: true });
    default:
      return refused(404, "yok");
  }
}

export default {
  async fetch(request, env): Promise<Response> {
    const url = new URL(request.url);
    return url.pathname.startsWith("/api/") ? api(request, url, env) : addon(request, url, env);
  },
} satisfies ExportedHandler<Env>;
