import { SourceError } from "./errors.ts";
import type { Source, XtreamSource } from "./types.ts";

function webUrl(value: unknown): URL {
  const text = typeof value === "string" ? value.trim() : "";
  if (text === "") throw new SourceError("invalid_input");
  const address = /^[a-z][a-z0-9+.-]*:\/\//i.test(text) ? text : `http://${text}`;
  // URL.parse, TV'nin Chromium 120'sinde yoktur.
  if (/\s/.test(text) || !URL.canParse(address)) throw new SourceError("invalid_input");
  const url = new URL(address);
  if (!/^https?:$/.test(url.protocol)) throw new SourceError("invalid_input");
  return url;
}

function required(value: unknown): string {
  const text = typeof value === "string" ? value.trim() : "";
  if (text === "") throw new SourceError("invalid_input");
  return text;
}

/** Panelin kök adresi: sondaki dosya adı (player_api.php, get.php) ve bölü atılır. */
function panelBase(url: URL): string {
  return url.origin + url.pathname.replace(/\/[^/]*\.php$/i, "").replace(/\/+$/, "");
}

function xtreamFromPlaylist(url: URL): XtreamSource | null {
  const username = url.searchParams.get("username");
  const password = url.searchParams.get("password");
  if (!/\/get\.php$/i.test(url.pathname) || !username || !password) return null;
  return { kind: "xtream", base: panelBase(url), username, password, m3uUrl: url.href };
}

export function parseSource(input: unknown): Source {
  const fields = (input ?? {}) as Record<string, unknown>;
  if (fields.kind === "xtream") {
    return {
      kind: "xtream",
      base: panelBase(webUrl(fields.server)),
      username: required(fields.username),
      password: required(fields.password),
    };
  }
  if (fields.kind === "m3u") {
    const url = webUrl(fields.url);
    return xtreamFromPlaylist(url) ?? { kind: "m3u", url: url.href };
  }
  throw new SourceError("invalid_input");
}

/** Cloudflare, adında alan adı bulunmayan sunuculara istek göndermez. */
export function hasNumericHost(source: Source): boolean {
  const { hostname } = new URL(source.kind === "xtream" ? source.base : source.url);
  return hostname.startsWith("[") || /^\d+(\.\d+){3}$/.test(hostname);
}
