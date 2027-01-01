import { CategoryList } from "./categories.ts";
import { SourceError } from "./errors.ts";
import { getText, LIST_STALL_MS } from "./http.ts";
import { webAddress } from "./text.ts";
import type { Account, Category, Fetch, Format, Programme, XtreamSource } from "./types.ts";

export type Fields = Record<string, unknown>;

export async function api(
  source: XtreamSource,
  f: Fetch,
  action?: string,
  extra: Record<string, string> = {},
  stallMs?: number,
): Promise<unknown> {
  const query = new URLSearchParams({
    username: source.username,
    password: source.password,
    ...(action ? { action } : {}),
    ...extra,
  });
  const text = await getText(`${source.base}/player_api.php?${query}`, f, stallMs);
  try {
    return JSON.parse(text);
  } catch {
    throw new SourceError("bad_response");
  }
}

export const isFields = (value: unknown): value is Fields => typeof value === "object" && value !== null && !Array.isArray(value);

/** Bazı paneller diziyi {"0": …, "1": …} biçiminde gönderir. */
export function rows(value: unknown): Fields[] {
  if (Array.isArray(value)) return value.filter(isFields);
  if (isFields(value) && Object.keys(value).every((key) => /^\d+$/.test(key))) return Object.values(value).filter(isFields);
  throw new SourceError("bad_response");
}

export const text = (value: unknown): string => (typeof value === "string" || typeof value === "number" ? String(value).trim() : "");

const isFormat = (value: unknown): value is Format => value === "m3u8" || value === "ts";

export async function fetchAccount(source: XtreamSource, f: Fetch, now: number): Promise<Account> {
  const reply = await api(source, f);
  const user = isFields(reply) ? reply.user_info : undefined;
  if (!isFields(user)) throw new SourceError("bad_response");
  if (text(user.auth) === "0") throw new SourceError("auth");

  const status = text(user.status).toLowerCase();
  const expiresAt = Number(text(user.exp_date)) * 1000;
  if (status === "expired" || (expiresAt > 0 && expiresAt <= now)) throw new SourceError("expired");
  if (status === "banned" || status === "disabled") throw new SourceError("disabled");

  const maxConnections = Number(text(user.max_connections));
  const formats = Array.isArray(user.allowed_output_formats) ? user.allowed_output_formats.filter(isFormat) : [];
  return {
    status: "active",
    ...(expiresAt > 0 ? { expiresAt } : {}),
    ...(maxConnections > 0 ? { maxConnections } : {}),
    formats,
  };
}

export async function fetchLive(source: XtreamSource, f: Fetch, numbered = false): Promise<Category[]> {
  /** Kategori her kanalda adından aranmaz; çok uzun bir ad bütün listeyi kilitlerdi. */
  const known = new Map<string, Category>();
  const categories = new CategoryList();
  for (const row of rows(await api(source, f, "get_live_categories", {}, LIST_STALL_MS))) {
    known.set(text(row.category_id), categories.category(text(row.category_name)));
  }
  let no = 0;
  for (const row of rows(await api(source, f, "get_live_streams", {}, LIST_STALL_MS))) {
    no++;
    const id = text(row.stream_id);
    if (id === "") continue;
    const category = known.get(text(row.category_id)) ?? categories.category("");
    const logo = webAddress(text(row.stream_icon));
    category.channels.push({ id: "x" + id, name: text(row.name) || `Kanal ${id}`, ...(logo ? { logo } : {}), ...(numbered ? { no } : {}) });
    if (text(row.is_adult) === "1") category.adult = true;
  }
  return categories.list();
}

function decodeTitle(value: unknown): string {
  const raw = text(value);
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(atob(raw), (c) => c.charCodeAt(0))).trim();
  } catch {
    return raw;
  }
}

const streamId = (channelId: string): string => channelId.slice(1);

/** Kanal sayfası bunu bekler; bu yüzden listeden çok daha sabırsızdır. */
const EPG_STALL_MS = 4_000;

/** Süren program ve sonrakiler, sağlayıcının saatine göre. */
export function fetchShortEpg(source: XtreamSource, channelId: string, f: Fetch, stallMs = EPG_STALL_MS): Promise<Programme[]> {
  return listings(source, f, "get_short_epg", { stream_id: streamId(channelId), limit: "4" }, stallMs);
}

/** Saatleri kaydırılmış rehber; bitmiş programlar atılır. */
export async function fetchGuide(source: XtreamSource, channelId: string, f: Fetch, now: number, shiftMin: number): Promise<Programme[]> {
  if (shiftMin === 0) return fetchShortEpg(source, channelId, f);
  // Kısa rehber sağlayıcının "şimdi"sinden başlar; kaydırılınca süren program onun dışında kalır.
  const full = await listings(source, f, "get_simple_data_table", { stream_id: streamId(channelId) }, EPG_STALL_MS).catch(() => []);
  const list = full.length > 0 ? full : await fetchShortEpg(source, channelId, f);
  const shift = shiftMin * 60_000;
  // Tam rehber günlerce uzayabilir; sayfa yalnızca ilk ikisini gösterir.
  return list
    .map(({ title, start, end }) => ({ title, start: start + shift, end: end + shift }))
    .filter(({ end }) => end > now)
    .slice(0, 4);
}

async function listings(
  source: XtreamSource,
  f: Fetch,
  action: string,
  query: Record<string, string>,
  stallMs: number,
): Promise<Programme[]> {
  const reply = await api(source, f, action, query, stallMs);
  const found = isFields(reply) && Array.isArray(reply.epg_listings) ? reply.epg_listings.filter(isFields) : [];
  return found
    .map((row) => ({
      title: decodeTitle(row.title),
      start: Number(text(row.start_timestamp)) * 1000,
      end: Number(text(row.stop_timestamp)) * 1000,
    }))
    .filter((p) => p.title !== "" && p.start > 0 && p.end > p.start)
    .sort((a, b) => a.start - b.start);
}

export function liveUrl(source: XtreamSource, channelId: string, format: Format): string {
  const path = [source.username, source.password, streamId(channelId)].map(encodeURIComponent).join("/");
  return `${source.base}/live/${path}.${format}`;
}
