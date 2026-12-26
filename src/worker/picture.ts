import { webAddress } from "../core/text.ts";

const MAX_BYTES = 2 * 1024 * 1024;
const TIMEOUT_MS = 10_000;

/** Bütün gövde; sınırı aşarsa yarıda bırakılır. */
async function bodyOf({ body }: Response): Promise<Blob | undefined> {
  const parts: Uint8Array[] = [];
  let bytes = 0;
  for await (const part of body ?? []) {
    bytes += part.byteLength;
    if (bytes > MAX_BYTES) return undefined;
    parts.push(part);
  }
  return new Blob(parts);
}

/**
 * Kurulum sayfasındaki önizleme için logo ya da afiş. Çoğu sağlayıcı http adresi verir ve https sayfa onu
 * gösteremez; tarayıcı da böylece dış siteye bağlanmaz. Alınamayan görselin nedeni söylenmez.
 */
export async function picture(address: string | null): Promise<Response | undefined> {
  const url = webAddress(address ?? undefined);
  if (!url) return undefined;
  try {
    const reply = await fetch(url, { headers: { "user-agent": "BizimTV/1.0", accept: "image/*" }, signal: AbortSignal.timeout(TIMEOUT_MS) });
    const type = reply.headers.get("content-type") ?? "";
    if (!reply.ok || !/^image\//i.test(type) || Number(reply.headers.get("content-length")) > MAX_BYTES) {
      await reply.body?.cancel();
      return undefined;
    }
    const body = await bodyOf(reply);
    return body && new Response(body, {
      headers: {
        "content-type": type,
        "cache-control": "private, max-age=86400",
        "x-content-type-options": "nosniff",
        // Dışarıdan gelen SVG tek başına açılırsa bu sitede betik çalıştıramasın.
        "content-security-policy": "default-src 'none'; sandbox",
      },
    });
  } catch {
    return undefined;
  }
}
