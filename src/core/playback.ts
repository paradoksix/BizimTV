import type { Format } from "./types.ts";

/** "akis": biçimi adresinden anlaşılmayan M3U yayını. */
export type GateFormat = Format | "akis";

/**
 * Yayını kimin istediği.
 * probe: Stremio'nun altyazı aramak için yaptığı yan istek. Tek bağlantılı hesapta görüntüyü keser.
 * mpv: Windows'taki oynatıcı. Kesilen canlı TS'e kendisi yeniden bağlanmaz.
 */
export type Client = "probe" | "mpv" | "player";

/**
 * acildi, yeniden: yayın açıldı. geri: yan istek geri çevrildi, izin: sağlayıcıya geçti.
 * durdu: çok sık kesildi. devretti: hakkı sonradan açan cihaz aldı.
 */
export type OpenResult = "acildi" | "yeniden" | "geri" | "izin" | "durdu" | "devretti";

export interface Opened {
  at: number;
  client: Client;
  result: OpenResult;
  /** Yalnızca kendini yenileyen listede: oynatıcının kanala tek girişi. */
  session?: string | undefined;
}

export const REOPEN_STEP_MS = 5_000;
export const REOPEN_WINDOW_MS = 60_000;
/** Aynı hesabı kullanan iki uygulama birbirini sonsuza dek kesmesin; ikincisi yavaş çekişmeler içindir. */
const REOPEN_LIMITS = [
  { within: REOPEN_WINDOW_MS, times: 6 },
  { within: 10 * 60_000, times: 15 },
];

export function clientOf(method: string, agent: string | null, range: string | null): Client {
  if (/^(libmpv|mpv|Lavf)\b/i.test(agent ?? "")) return "mpv";
  const unnamed = !agent || /^node-fetch\b/i.test(agent);
  return unnamed && (method === "HEAD" || /^bytes=\d+-\d+$/.test(range ?? "")) ? "probe" : "player";
}

export function gateFormat(url: string): GateFormat {
  const [, extension] = /\.(m3u8|ts)$/i.exec(new URL(url).pathname) ?? [];
  return (extension?.toLowerCase() as Format | undefined) ?? "akis";
}

const isOpen = ({ result }: Opened): boolean => result === "acildi" || result === "yeniden";

/** Oturum yayını yeniden açabilir mi? `log`un en yenisi baştadır. */
export function standing(log: Opened[], session: string, now: number, connections?: number): "acik" | "durdu" | "devretti" {
  const mine = log.filter((o) => o.session === session);
  const left = mine.find(({ result }) => result === "durdu" || result === "devretti");
  if (left) return left.result as "durdu" | "devretti";
  if (REOPEN_LIMITS.some(({ within, times }) => mine.filter((o) => isOpen(o) && now - o.at < within).length >= times)) return "durdu";

  // Benden sonra yayın hakkı kadar cihaz açtıysa kesinti onlardandır; geri almak onları keserdi.
  const last = log.findIndex((o) => o.session === session && isOpen(o));
  const rivals = log.slice(0, Math.max(last, 0)).filter((o) => isOpen(o) && now - o.at < REOPEN_WINDOW_MS);
  return connections !== undefined && rivals.length >= connections ? "devretti" : "acik";
}

/** İlk isteğin yanıtı: oynatıcı bundan sonra listeyi oturum numarasıyla okur. */
export function startingPlaylist(path: string, session: string): string {
  return `#EXTM3U\n#EXT-X-STREAM-INF:BANDWIDTH=1\n${path}?s=${session}\n`;
}

/**
 * Tek parçalı canlı liste. Parça hiç bitmeyen TS yayınıdır; kesilince oynatıcı listeyi
 * yeniden okur ve sıradaki parçayı, yani aynı yayını yeniden açar. Kapanan listede parça yoktur.
 */
export function resumingPlaylist(path: string, session: string, now: number, closed: boolean): string {
  const n = Math.floor(now / REOPEN_STEP_MS);
  const seconds = REOPEN_STEP_MS / 1000;
  return [
    "#EXTM3U",
    "#EXT-X-VERSION:3",
    `#EXT-X-TARGETDURATION:${seconds}`,
    `#EXT-X-MEDIA-SEQUENCE:${n}`,
    `#EXT-X-DISCONTINUITY-SEQUENCE:${n}`,
    ...(closed ? ["#EXT-X-ENDLIST"] : [`#EXTINF:${seconds},`, `${path}?s=${session}&n=${n}`]),
    "",
  ].join("\n");
}
