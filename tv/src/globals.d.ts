/** Kullanıcının sunucusu; derlerken yazılır. */
declare const SERVER: string;
/** `config.xml`'deki sürüm. */
declare const VERSION: string;
/** Paketteki yazı tipleri, lisanslarına göre. */
declare const FONT_LICENSES: readonly { license: string; fonts: readonly string[] }[];
/** Ölçüm düğmeleri yalnızca deneme derlemesinde bulunur. */
declare const TRIAL: boolean;
