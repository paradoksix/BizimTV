export const CORS = { "access-control-allow-origin": "*", "access-control-allow-headers": "*" };

const MAX_BODY = 64 * 1024;

export type Fields = Record<string, unknown>;

export function json(body: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return Response.json(body, { status, headers: { "cache-control": "no-store", "x-content-type-options": "nosniff", ...headers } });
}

export const refused = (status: number, hata: string, headers?: Record<string, string>): Response => json({ hata }, status, headers);

/** Gövde `max` baytı aşınca okumayı bırakır; uzunluk başlığı olmayabilir ya da yanlış olabilir. */
async function readText(request: Request, max: number): Promise<string | undefined> {
  if (Number(request.headers.get("content-length")) > max) return undefined;
  if (!request.body) return "";
  const decoder = new TextDecoder();
  let size = 0;
  let text = "";
  for await (const bytes of request.body) {
    size += bytes.byteLength;
    if (size > max) return undefined;
    text += decoder.decode(bytes, { stream: true });
  }
  return text + decoder.decode();
}

/** JSON nesnesi olan gövde ya da verilecek hata yanıtı. */
export async function readFields(request: Request, max = MAX_BODY): Promise<Fields | Response> {
  const text = await readText(request, max);
  if (text === undefined) return refused(413, "cok_buyuk");
  try {
    const fields: unknown = JSON.parse(text);
    if (typeof fields === "object" && fields !== null && !Array.isArray(fields)) return fields as Fields;
  } catch {
    // aşağıda 400 döner
  }
  return refused(400, "bicim");
}
