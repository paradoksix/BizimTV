import { SourceError } from "./errors.ts";
import type { Fetch } from "./types.ts";

/** Bulutta 128 MB bellek var; bundan büyük listeler çözülürken sığmayabilir. */
export const MAX_BYTES = 24 * 1024 * 1024;

const STALL_MS = 20_000;
/** Büyük listeyi hazırlamak bazı panellerde uzun sürer; erken vazgeçmek engellenmiş gibi görünürdü. */
export const LIST_STALL_MS = 60_000;
const HEADERS = { "user-agent": "BizimTV/1.0", accept: "*/*" };

function statusError(status: number): SourceError {
  if (status === 401) return new SourceError("auth");
  if (status === 403) return new SourceError("refused");
  return new SourceError(status >= 500 ? "unreachable" : "bad_response");
}

function within<T>(work: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new SourceError("unreachable")), ms);
    work.then(resolve, reject).finally(() => clearTimeout(timer));
  });
}

async function readBody(response: Response, stallMs: number, deadline: number, maxBytes: number): Promise<string> {
  if (Number(response.headers.get("content-length")) > maxBytes) throw new SourceError("too_large");
  const reader = response.body?.getReader();
  if (!reader) return "";
  const decoder = new TextDecoder();
  let text = "";
  let bytes = 0;
  for (;;) {
    const { done, value } = await within(reader.read(), Math.min(stallMs, deadline - Date.now()));
    if (done) return text + decoder.decode();
    bytes += value.byteLength;
    if (bytes > maxBytes) throw new SourceError("too_large");
    text += decoder.decode(value, { stream: true });
  }
}

/** `stallMs`: yanıtın başlaması ya da sonraki parçanın gelmesi için beklenen süre. Toplam süre bunun üç katıdır. */
export async function getText(url: string, f: Fetch, stallMs = STALL_MS): Promise<string> {
  const deadline = Date.now() + stallMs * 3;
  const controller = new AbortController();
  try {
    const response = await within(f(url, { headers: HEADERS, signal: controller.signal }), stallMs);
    if (!response.ok) throw statusError(response.status);
    return await readBody(response, stallMs, deadline, f.maxBytes ?? MAX_BYTES);
  } catch (error) {
    controller.abort();
    // Ağ hatalarının iletisi adresi, adres de şifreyi içerebilir; yalnızca kodu taşırız.
    throw error instanceof SourceError ? error : new SourceError("unreachable");
  }
}
