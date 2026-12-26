/** Karşılaştırma için yalın yazım: "ŞİMŞEK  TV" ve "simsek tv" aynı olur. */
export function fold(text: string): string {
  return text
    .toLocaleLowerCase("tr")
    .replaceAll("ı", "i")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** cyrb53: hızlı, eşzamanlı 53 bitlik özet. Güvenlik amacı taşımaz, yalnızca kalıcı kimlik üretir. */
export function hash53(text: string): string {
  let a = 0xdeadbeef;
  let b = 0x41c6ce57;
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    a = Math.imul(a ^ code, 2654435761);
    b = Math.imul(b ^ code, 1597334677);
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
}

/** Kimlik addan türer; sağlayıcı değişse de aynı adlı kategorinin seçimi korunur. */
export function categoryId(name: string): string {
  return "c" + hash53(fold(name));
}

export function isAdultName(name: string): boolean {
  return /(^|[^a-z0-9])(xxx|adults?|porn[a-z]*|18\+|\+18|yetiskin[a-z]*)($|[^a-z0-9])/.test(fold(name));
}
