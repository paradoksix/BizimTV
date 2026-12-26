import type { Format } from "./types.ts";

/** "akis": biçimi adresinden anlaşılmayan M3U yayını. */
export type GateFormat = Format | "akis";

/**
 * Yayını kimin istediği.
 * probe: Stremio'nun altyazı aramak için yaptığı yan istek. Tek bağlantılı hesapta görüntüyü keser.
 * mpv: Windows'taki oynatıcı. Kesilen canlı TS'e kendisi yeniden bağlanmaz.
 */
export type Client = "probe" | "mpv" | "player";

export const REOPEN_STEP_MS = 5_000;
export const REOPEN_WINDOW_MS = 60_000;
/** Aynı hesabı kullanan iki uygulama birbirini sonsuza dek kesmesin. */
export const REOPEN_LIMIT = 6;

export function clientOf(method: string, agent: string | null, range: string | null): Client {
  if (/^(libmpv|mpv|Lavf)\b/i.test(agent ?? "")) return "mpv";
  const unnamed = !agent || /^node-fetch\b/i.test(agent);
  return unnamed && (method === "HEAD" || /^bytes=\d+-\d+$/.test(range ?? "")) ? "probe" : "player";
}

export function gateFormat(url: string): GateFormat {
  const [, extension] = /\.(m3u8|ts)$/i.exec(new URL(url).pathname) ?? [];
  return (extension?.toLowerCase() as Format | undefined) ?? "akis";
}

/**
 * Tek parçalı canlı liste. Parça hiç bitmeyen TS yayınıdır; kesilince oynatıcı listeyi
 * yeniden okur ve sıradaki parçayı, yani aynı yayını yeniden açar.
 */
export function resumingPlaylist(path: string, now: number, closed: boolean): string {
  const n = Math.floor(now / REOPEN_STEP_MS);
  return [
    "#EXTM3U",
    "#EXT-X-VERSION:3",
    `#EXT-X-TARGETDURATION:${REOPEN_STEP_MS / 1000}`,
    `#EXT-X-MEDIA-SEQUENCE:${n}`,
    `#EXT-X-DISCONTINUITY-SEQUENCE:${n}`,
    `#EXTINF:${REOPEN_STEP_MS / 1000},`,
    `${path}?n=${n}`,
    ...(closed ? ["#EXT-X-ENDLIST"] : []),
    "",
  ].join("\n");
}
