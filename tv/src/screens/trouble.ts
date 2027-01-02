import { ERROR_TEXT } from "../../../src/core/errors.ts";
import type { LiveView } from "./live.ts";
import type { MenuItem } from "./menu.ts";

const moment = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });

/** Gösterilecek bir sorun var ya da liste yok. */
export const isTroubled = ({ problem, lost, categories }: LiveView): boolean => !categories || problem !== undefined || lost !== undefined;

/** Sağlayıcının kategorilerinden hiçbiri görünmüyor: kullanıcı gizledi ya da hepsi kapalı yetişkin kategorisi. */
export const ALL_HIDDEN = "Bütün kategoriler gizli";
export const isAllHidden = ({ categories }: LiveView): boolean => categories?.length === 0;

/** Gizlenenleri açmaya götüren düğme. */
export const groupsItem = (shown: () => boolean, run: () => void): MenuItem => ({ label: "Kategorileri aç", action: true, shown, run });

/** Listenin ya da yayının durumu; `isTroubled` ise gösterilir. */
export function troubleText({ problem, lost, at, categories, busy }: LiveView): string {
  if (lost) return lost;
  if (busy) return categories ? "Yenileniyor" : "Bağlanılıyor";
  if (problem) return `${ERROR_TEXT[problem]}${at ? `. Son liste: ${moment.format(at)}` : ""}`;
  return "Bağlanılıyor";
}

/** Sorunun yanındaki düğmeler. */
export const troubleItems = (view: () => LiveView, onRetry: () => void, onChangeAccount: () => void): MenuItem[] => [
  // İlk bağlantı sürerken yinelenecek bir şey yoktur ama hesap değiştirilebilir.
  { label: "Yeniden dene", action: true, shown: () => isTroubled(view()) && !(!view().categories && view().busy), run: onRetry },
  { label: "Hesabı değiştir", action: true, shown: () => isTroubled(view()), run: onChangeAccount },
];
