const TAKEN_TEXT = "Hesap başka bir cihazda açılmış olabilir.";

/** Hiç oynamamış kanalda ya da filmde oynatıcının hata kodunun ekrandaki karşılığı. `single`: hesap aynı anda tek yayına izin veriyor. */
export function playerText(code: string, single: boolean, what = "Kanal"): string {
  // InvalidAccessError hem ağ sorununda hem desteklenmeyen görüntüde gelir (yol haritası, D9).
  if (code === "InvalidAccessError" || code.startsWith("PLAYER_ERROR_NOT_SUPPORTED_")) {
    return "Bu yayın açılamadı. Bağlantı sorunu ya da TV’nin desteklemediği bir görüntü olabilir.";
  }
  if (code === "PLAYER_ERROR_CONNECTION_FAILED" || code === "ENDED") {
    return `Yayın kesildi.${single ? ` ${TAKEN_TEXT}` : ""}`;
  }
  return `${what} açılmıyor.`;
}

/** Oynarken kopup geri getirilemeyen yayın. */
export const stopText = (reason: "closed" | "taken", single: boolean, what = "Kanal"): string =>
  reason === "taken" ? TAKEN_TEXT : `${what} açılmıyor.${single ? ` ${TAKEN_TEXT}` : ""}`;

export const reconnectingText = (offline: boolean): string => (offline ? "İnternet bağlantısı yok, gelince açılacak" : "Yeniden bağlanıyor");
export const STALLED_TEXT = "Yükleniyor";

export const SILENT_TEXT = "TV bu yayının sesini çalamıyor.";
