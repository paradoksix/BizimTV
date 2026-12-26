export type ErrorCode =
  | "auth"
  | "expired"
  | "disabled"
  | "refused"
  | "unreachable"
  | "bad_response"
  | "too_large"
  | "numeric_address"
  | "empty"
  | "invalid_input";

/** İletisi yalnızca hata kodudur; adres ya da kullanıcı bilgisi taşımaz. */
export class SourceError extends Error {
  readonly code: ErrorCode;

  constructor(code: ErrorCode) {
    super(code);
    this.name = "SourceError";
    this.code = code;
  }
}

export const ERROR_TEXT: Record<ErrorCode, string> = {
  auth: "Kullanıcı adı ya da şifre yanlış",
  expired: "Hesabın süresi dolmuş",
  disabled: "Hesap etkin değil",
  refused: "Sağlayıcı bağlantıyı reddetti",
  unreachable: "Sağlayıcı yanıt vermiyor",
  bad_response: "Sağlayıcı anlaşılmayan bir yanıt verdi",
  too_large: "Liste çok büyük",
  numeric_address: "Sağlayıcının adresi yalnızca sayılardan oluşuyor, buluttan bağlanılamıyor",
  empty: "Listede canlı kanal yok",
  invalid_input: "Adres geçerli değil",
};
