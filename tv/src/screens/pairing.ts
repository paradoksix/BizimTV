import type { Fetch, Source } from "../../../src/core/types.ts";
import { make, type Screen } from "../navigation.ts";
import { Pairing, type PairingState } from "../pairing.ts";
import { qr } from "../qr.ts";

interface Deps {
  server: string;
  deviceKey: string;
  model: string;
  fetch: Fetch;
  /** Ekranın neden açıldığı; kayıt açılamadıysa yazılır. */
  reason?: string;
  onShown(): void;
  onHidden(): void;
  onAccount(source: Source): Promise<void>;
  /** TV yedeğe bağlandı, hesap gelmedi. `true`: ekranın işi bitti. */
  onBackup(): boolean;
  /** Hesap zaten var, yalnızca yedek bağlanacak. */
  backupOnly?: boolean;
  /** Alttaki düğme: kumandayla giriş ya da vazgeçme. */
  onOther(): void;
}

const STEPS = ["1. Kareyi telefonunuzla okutun.", "2. Kurulum parolanızla girin.", "3. Kodu karşılaştırıp TV’ye gönderin."];
const BACKUP_STEPS = ["1. Kareyi telefonunuzla okutun.", "2. Kurulum parolanızla girin.", "3. “Yalnızca yedeği bağla”yı seçip TV’ye gönderin."];
const WAITING = {
  asking: "Kod isteniyor",
  offline: "Sunucuya ulaşılamıyor, yeniden deneniyor",
  full: "Birazdan yeniden deneyin",
  unready: "Sunucunun kurulumu tamamlanmamış",
} as const;

function drawing(modules: boolean[][]): SVGElement {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", `0 0 ${modules.length} ${modules.length}`);
  svg.setAttribute("shape-rendering", "crispEdges");
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", modules.flatMap((row, y) => row.flatMap((dark, x) => (dark ? [`M${x} ${y}h1v1h-1z`] : []))).join(""));
  svg.append(path);
  return svg;
}

export function pairingScreen({ server, deviceKey, model, fetch, reason, onShown, onHidden, onAccount, onBackup, backupOnly = false, onOther }: Deps): Screen {
  const code = make("kod");
  const note = make("kod-notu");
  const square = make("kare");
  const el = make("ekran eslestirme", "",
    make("eslestirme-sol", "",
      make("baslik", backupOnly ? "Yedeği telefondan bağlayın" : "Hesabı telefondan gönderin"),
      ...(reason ? [make("neden", reason)] : []),
      make("adimlar", "", ...(backupOnly ? BACKUP_STEPS : STEPS).map((step) => make("adim", step))),
      code, note,
      make("dugme buyuk odak", backupOnly ? "Vazgeç" : "Kumandayla gir")),
    square);

  let shown: string | undefined;
  const update = (state: PairingState) => {
    const ready = state.step === "code";
    code.hidden = square.hidden = !ready;
    if (!ready) {
      shown = undefined;
      note.textContent = WAITING[state.step];
      return;
    }
    note.textContent = state.backupOnly
      ? "Yalnızca yedek bağlandı. Hesabı göndermek için bu kodu kullanın"
      : `Kod ${state.minutes} dakika daha geçerli`;
    if (state.code === shown) return;
    shown = state.code;
    code.textContent = `${state.code.slice(0, 4)} ${state.code.slice(4)}`;
    square.replaceChildren(drawing(qr(`${server}/iptv#${state.code}`)));
  };
  update({ step: "asking" });

  const pairing = new Pairing({ server, deviceKey, model, fetch, onState: update, onAccount, onBackup });
  return {
    el,
    press: (action) => {
      if (action === "ok") onOther();
      return action !== "back";
    },
    shown: () => {
      onShown();
      pairing.start();
    },
    hidden: () => {
      pairing.stop();
      onHidden();
    },
  };
}
