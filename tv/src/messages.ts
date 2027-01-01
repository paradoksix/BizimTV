/** Oynatıcının hata kodunun ekrandaki karşılığı. `single`: hesap aynı anda tek yayına izin veriyor. */
export function playerText(code: string, single: boolean): string {
  // InvalidAccessError hem ağ sorununda hem desteklenmeyen görüntüde gelir (yol haritası, D9).
  if (code === "InvalidAccessError" || code.startsWith("PLAYER_ERROR_NOT_SUPPORTED_")) {
    return "Bu yayın açılamadı. Bağlantı sorunu ya da TV’nin desteklemediği bir görüntü olabilir.";
  }
  if (code === "PLAYER_ERROR_CONNECTION_FAILED" || code === "ENDED") {
    return `Yayın kesildi.${single ? " Hesap başka bir cihazda açılmış olabilir." : ""}`;
  }
  return "Kanal açılmıyor.";
}

export const SILENT_TEXT = "TV bu yayının sesini çalamıyor.";
