import { make, type Screen } from "../navigation.ts";

export interface About {
  version: string;
  model: string;
  /** Lisansı aynı olan yazı tipleri bir aradadır. */
  fonts: readonly { license: string; fonts: readonly string[] }[];
}

/** Ayarlar > Hakkında. Adres ve hesap bilgisi yazmaz. */
export function aboutScreen({ version, model, fonts }: About, onClose: () => void): Screen {
  const el = make("ekran hakkinda", "",
    make("perde tam"),
    make("sayfa-adi", "Hakkında"),
    make("hakkinda-ust", "", make("baslik", `ViTV ${version}`), make("ust-not", model)),
    make("hakkinda-lisans", "",
      make("ayar-bolumu", "Yazı tipleri"),
      ...fonts.map(({ license, fonts: names }) => make("lisans", "", make("lisans-adi", license), make("", names.join(", ")))),
      make("lisans-notu", "Lisans metinleri uygulamanın paketindedir.")),
    make("dugmeler", "", make("dugme buyuk odak", "Kapat")));
  return {
    el,
    press: (action) => {
      if (action === "back") return false;
      if (action === "ok") onClose();
      return true;
    },
  };
}
