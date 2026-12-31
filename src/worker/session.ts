import { importKey } from "./vault.ts";

export const SESSION_MS = 12 * 3_600_000;
const MIN_PASSWORD = 8;
const COOKIE = "oturum";

const utf8 = (text: string) => new TextEncoder().encode(text);
const sha256 = (text: string) => crypto.subtle.digest("SHA-256", utf8(text));

function base64url(data: ArrayBuffer): string {
  return btoa(String.fromCharCode(...new Uint8Array(data))).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

/** TV anahtarının sunucuda duran biçimi. Anahtar 256 bit rastgeledir; tuz ve yavaş özet gerekmez. */
export const keyDigest = async (key: string): Promise<string> => base64url(await sha256(key));

/** Gizli değerler panelden girilmeden kurulum sayfası kullanılamaz. */
export async function isReady(env: Env): Promise<boolean> {
  if ((env.SETUP_PASSWORD ?? "").length < MIN_PASSWORD) return false;
  return importKey(env.CONFIG_KEY ?? "").then(() => true, () => false);
}

export async function passwordOk(env: Env, given: unknown): Promise<boolean> {
  if (typeof given !== "string") return false;
  return crypto.subtle.timingSafeEqual(await sha256(given), await sha256(env.SETUP_PASSWORD ?? ""));
}

/** İmza parolaya da bağlıdır: parola değişince açık oturumlar düşer. */
async function sign(env: Env, expires: number): Promise<string> {
  const secret = await sha256(`${env.CONFIG_KEY}\n${env.SETUP_PASSWORD}`);
  const key = await crypto.subtle.importKey("raw", secret, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return base64url(await crypto.subtle.sign("HMAC", key, utf8(`${COOKIE}.${expires}`)));
}

/** `Set-Cookie` değeri. */
export async function issueSession(env: Env, now: number): Promise<string> {
  const expires = now + SESSION_MS;
  const value = `${expires}.${await sign(env, expires)}`;
  return `${COOKIE}=${value}; Path=/; Max-Age=${SESSION_MS / 1000}; HttpOnly; Secure; SameSite=Strict`;
}

export async function checkSession(env: Env, cookie: string | null, now: number): Promise<boolean> {
  const [, expires, signature] = new RegExp(`(?:^|;\\s*)${COOKIE}=(\\d+)\\.([\\w-]+)`).exec(cookie ?? "") ?? [];
  if (!expires || !signature || Number(expires) <= now) return false;
  return crypto.subtle.timingSafeEqual(await sha256(signature), await sha256(await sign(env, Number(expires))));
}
