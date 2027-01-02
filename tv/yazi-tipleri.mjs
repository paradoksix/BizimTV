/**
 * Pakete giren yazı tipleri. Hepsinin lisansı dağıtmaya izin verir; Arial, Helvetica ve Verdana'nınki vermez,
 * onların yerinde aynı ölçülerde ya da benzer biçimde serbest eşleri vardır.
 * `css`: paketin içindeki tanımlar, `sets`: alınan harf kümeleri.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const MODULES = fileURLToPath(new URL("../node_modules", import.meta.url));
const LATIN = ["latin", "latin-ext"];
const variable = (name, id) => ({ name, folder: join(MODULES, "@fontsource-variable", id), css: ["index.css"], sets: LATIN });
const fixed = (name, id, weights, sets = LATIN) => ({ name, folder: join(MODULES, "@fontsource", id), css: weights.map((weight) => `${weight}.css`), sets });

const FONTS = [
  variable("Arimo", "arimo"),
  variable("Roboto", "roboto"),
  variable("Open Sans", "open-sans"),
  variable("Noto Sans", "noto-sans"),
  variable("Inter", "inter"),
  variable("Source Sans", "source-sans-3"),
  variable("Montserrat", "montserrat"),
  variable("Atkinson", "atkinson-hyperlegible-next"),
  fixed("Lato", "lato", [400, 600, 700, 900]),
  fixed("Poppins", "poppins", [400, 600, 700, 900]),
  // Türkçe harfleri "extra" kümesindedir.
  fixed("DejaVu Sans", "dejavu-sans", [400, 700], ["latin", "extra"]),
  fixed("Tinos", "tinos", [400, 700]),
  fixed("Cousine", "cousine", [400, 700]),
];

/** Uygulamanın kendi yazısı; kopyalanması `derle.mjs`'dedir. */
export const OWN_FONT = { name: "Mona Sans", folder: join(MODULES, "@fontsource-variable/mona-sans") };

const licenseText = ({ folder }) => readFileSync(join(folder, "LICENSE"), "utf8").trim();
const LICENSES = [["SIL Open Font License 1.1", /SIL OPEN FONT LICENSE Version 1\.1/i], ["Bitstream Vera", /Bitstream Vera Fonts Copyright/]];

/** Yazı tiplerinin adları lisanslarına göre; Hakkında'da yazar. Tanınmayan lisans pakete sessizce girmesin diye hata verir. */
export function fontLicenses() {
  const all = [OWN_FONT, ...FONTS].map((font) => {
    const [license] = LICENSES.find(([, pattern]) => pattern.test(licenseText(font))) ?? [];
    if (!license) throw new Error(`${font.name}: lisansı tanınmadı.`);
    return { license, name: font.name };
  });
  return LICENSES.map(([license]) => ({ license, fonts: all.filter((font) => font.license === license).map(({ name }) => name) }));
}

/** Altyazının yazı tipleri: `app.css`'e eklenecek tanımlar, kopyalanacak dosyalar ve lisansları. */
export function subtitleFonts() {
  const files = new Map();
  const faces = [];
  for (const { name, folder, css, sets } of FONTS) {
    const all = css.flatMap((file) => readFileSync(join(folder, file), "utf8").match(/@font-face \{[^}]*\}/g));
    const wanted = all.filter((face) => sets.some((set) => new RegExp(`/[a-z0-9-]*?-${set}-(wght|\\d+)-normal\\.woff2`).test(face) && !(set === "latin" && face.includes("-latin-ext-"))));
    if (wanted.length !== css.length * sets.length) throw new Error(`${name}: yazı tipi paketi beklenen dosyaları vermiyor.`);
    for (const face of wanted) {
      const [, file] = /url\(\.\/files\/([\w-]+\.woff2)\)/.exec(face);
      files.set(file, join(folder, "files", file));
      // Dosya TV'dedir; beklerken başka bir yazı görünüp değişmesin.
      faces.push(face.replace("./files/", "yazi/").replace("font-display: swap", "font-display: block").replace(/\s+/g, " "));
    }
  }
  const licenses = [OWN_FONT, ...FONTS].map((font) => `== ${font.name}\n\n${licenseText(font)}\n`).join("\n\n");
  return { css: faces.join("\n"), files, licenses };
}
