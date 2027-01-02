import { type Action, actionOf, make } from "../navigation.ts";

interface Deps {
  code: string;
  /** Yeniden başlatmak yetmedi; kayıtları silmek de önerilir. */
  again: boolean;
  onRestart(): void;
  /** Bitince çözülür; başaramazsa hata verir. */
  onErase(): Promise<void>;
}

/** Kumandayla kullanılacak bir şey görünüyor mu. */
export const hasFocus = (): boolean => [...document.querySelectorAll(".odak")].some((el) => el.checkVisibility() && !el.closest("[inert]"));

/**
 * Uygulama sürdürülemiyor. Ötekilerin hiçbirine güvenmez: uygulamayı gizler, tuşları ondan önce alır.
 * Hatanın yalnızca kodu yazar; iletisi adres taşıyabilir.
 */
export function showCrash({ code, again, onRestart, onErase }: Deps): void {
  const el = make("ekran cokme");
  let press: (action: Action) => void;

  function show(title: string, text: string, note: string, buttons: [string, () => void][], chosen: number, onBack?: () => void): void {
    const drawn = buttons.map(([label]) => make("dugme buyuk", label));
    const draw = () => drawn.forEach((button, i) => button.classList.toggle("odak", i === chosen));
    press = (action) => {
      if (action === "left" || action === "right") chosen = Math.max(0, Math.min(chosen + (action === "right" ? 1 : -1), buttons.length - 1));
      draw();
      if (action === "ok") buttons[chosen]![1]();
      if (action === "back") onBack?.();
    };
    draw();
    el.replaceChildren(make("hata", "", make("hata-metni", title), make("neden", text), make("hata-kodu", note), make("dugmeler", "", ...drawn)));
  }

  const explain = (chosen: number) => show(
    "ViTV bir sorunla karşılaştı",
    again ? "Yeniden başlatmak yetmiyorsa TV’deki kayıtlar bozulmuş olabilir." : "Yeniden başlatmak çoğunlukla düzeltir.",
    `Hata kodu: ${code}`,
    [["Yeniden başlat", onRestart], ...(again ? [["Kayıtları sil ve yeniden başlat", confirm] as [string, () => void]] : [])],
    chosen,
  );
  const confirm = () => show(
    "Kayıtlar silinsin mi?",
    "TV’deki hesap, profiller ve bütün kayıtlar silinir. Sunucudaki yedek silinmez; yedekleme açıksa hesabı telefondan yeniden gönderince kayıtlar geri gelir.",
    "",
    [["Vazgeç", () => explain(1)], ["Sil", erase]],
    0,
    () => explain(1),
  );
  /** Silme bitmeden yeniden başlanmaz: yarıda kalırsa hesap TV'de kalırdı. */
  const erase = () => {
    show("Kayıtlar siliniyor", "", "", [["Siliniyor", () => {}]], 0);
    onErase().then(onRestart, () => show(
      "Kayıtlar silinemedi",
      "Hesap ve kayıtlar TV’de duruyor olabilir.",
      "",
      [["Yeniden dene", erase], ["Yeniden başlat", onRestart]],
      0,
    ));
  };

  explain(0);
  document.getElementById("app")!.hidden = true;
  document.body.append(el);
  addEventListener("keydown", (event) => {
    event.stopImmediatePropagation();
    event.preventDefault();
    const action = actionOf(event.keyCode, new Map());
    if (action && !event.repeat) press(action);
  }, { capture: true });
}
