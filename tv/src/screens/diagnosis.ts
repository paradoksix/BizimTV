import type { Happening, Where } from "../journal.ts";
import { LongList } from "../long-list.ts";
import { make, type Screen } from "../navigation.ts";
import type { Light } from "../pictures.ts";
import type { StreamFacts } from "../player.ts";
import { moment } from "./settings.ts";

/** Son oynayan yayın. `format`: sağlayıcının yayın biçimi ya da dosyanın uzantısı. */
export type LastStream = StreamFacts & { format?: string };

interface Deps {
  light: Light;
  version: string;
  model: string;
  /** Okunamadıysa boş. */
  firmware: string;
  freeMemoryMb(): number | undefined;
  /** Bu açılışta hiç yayın oynamadıysa yoktur. */
  stream(): LastStream | undefined;
  events(): readonly Happening[];
  online(): boolean;
  /** Program bilgisini sınar, sonucun cümlesini verir. Yarıda kaldıysa `undefined`. */
  check(): Promise<string | undefined>;
}

const FORMATS: Record<string, string> = { m3u8: "HLS", ts: "TS" };

/** "TS · 1920×1080 · H264 · AACL 2 kanal" */
export function streamText(stream: LastStream | undefined): string {
  if (!stream) return "Bu açılışta yayın açılmadı";
  const { format = "", width, height, video, audio, channels } = stream;
  const parts = [
    /^[a-z0-9]{2,5}$/i.test(format) ? (FORMATS[format] ?? format.toUpperCase()) : undefined,
    width && height ? `${width}×${height}` : undefined,
    video,
    audio && (channels ? `${audio} ${channels} kanal` : audio),
  ].filter(Boolean);
  return parts.join(" · ") || "Teknik bilgisi okunamadı";
}

const WHERE: Record<Where, string> = { canli: "Canlı yayın", film: "Film", liste: "Yayın listesi", arsiv: "Film ve dizi listesi", program: "Program bilgisi", yedek: "Yedek", uygulama: "Uygulama" };

/** "2 Ocak 20:15 · Canlı yayın · PLAYER_ERROR_CONNECTION_FAILED · 3 kez" */
export const eventText = ({ at, where, code, times }: Happening): string => [moment.format(at), WHERE[where], code, ...(times ? [`${times} kez`] : [])].join(" · ");

/** Ayarlar > Tanılama. Kanal adı, adres ve hesap bilgisi yazmaz. */
export function diagnosisScreen(deps: Deps): Screen & { update(): void } {
  const facts = make("tani-bilgisi");
  const button = make("dugme buyuk");
  const outcome = make("tani-sonucu");
  const host = make("olaylar");
  const none = make("olay-yok", "Kayıtlı sorun yok");
  const el = make("ekran tanilama", "", make("perde tam"), make("sayfa-adi", "Tanılama"), facts, make("tani-sinamasi", "", button, outcome), make("olay-basligi", "Son olaylar"), host, none);
  const list = new LongList<Happening>(host, { rowHeight: 66, rows: 7, draw: (event) => make("olay", eventText(event)) });
  /** Odak olaylarda; değilse düğmede. */
  let inList = false;
  let checking = false;
  /** Ekrandan çıkılınca yenilenir; süren sınamanın sonucu yazılmaz. */
  let visit = {};

  function draw(): void {
    const memory = deps.freeMemoryMb();
    const rows = [
      ["ViTV", deps.version],
      ["TV", [deps.model, deps.firmware].filter(Boolean).join(" · ")],
      ["Boş bellek", memory === undefined ? "Okunamadı" : `${memory} MB`],
      ["Son yayın", streamText(deps.stream())],
    ] as const;
    facts.replaceChildren(...rows.map(([name, value]) => make("tani-satiri", "", make("tani-adi", name), make("", value))));
    button.textContent = checking ? "Sınanıyor" : "Program bilgisini sına";
    button.classList.toggle("odak", !inList);
    const events = [...deps.events()];
    // Yeni olay gelince odak kendi satırında kalır.
    const same = list.item ? events.indexOf(list.item) : -1;
    list.set(events, same < 0 ? list.index : same);
    list.activate(inList);
    none.hidden = events.length > 0;
  }

  async function run(): Promise<void> {
    if (checking) return;
    const mine = visit;
    outcome.textContent = deps.online() ? "" : "İnternet bağlantısı yok";
    if (!deps.online()) return;
    checking = true;
    draw();
    const text = await deps.check();
    if (mine !== visit) return;
    checking = false;
    outcome.textContent = text ?? "Sınama yarım kaldı, yeniden deneyin.";
    draw();
  }

  return {
    el,
    update: draw,
    press: (action) => {
      if (action === "back") return false;
      if (inList) {
        if ((action === "up" || action === "down") && !list.move(action === "down" ? 1 : -1) && action === "up") inList = false;
      } else if (action === "ok") {
        void run();
      } else if (action === "down") {
        inList = list.item !== undefined;
      }
      draw();
      return true;
    },
    shown: () => {
      deps.light.off();
      draw();
    },
    hidden: () => {
      visit = {};
      checking = false;
      outcome.textContent = "";
    },
  };
}
