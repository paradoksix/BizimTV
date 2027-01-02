/**
 * ViTV'yi Tizen projesinin içine derler.
 *   node tv/derle.mjs [--deneme] [--sunucu <adres>] [--cikti <klasör>]
 * Sunucunun adresi depoda durmaz; `--sunucu` verilmezse git'in görmediği tv/yerel.json'dan okunur.
 */
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { buildSync } from "esbuild";
import { fontLicenses, OWN_FONT, subtitleFonts } from "./yazi-tipleri.mjs";

const HERE = fileURLToPath(new URL(".", import.meta.url));
const PROJECT = join(HERE, "uygulama");
const IMAGES = "; img-src http: https:";

function readServer(server, local) {
  if (server === undefined) {
    if (!existsSync(local)) throw new Error("tv/yerel.json yok. tv/yerel.ornek.json dosyasını bu adla kopyalayıp sunucunun adresini yazın.");
    server = JSON.parse(readFileSync(local, "utf8")).sunucu;
  }
  const url = URL.canParse(server) ? new URL(server) : undefined;
  // Cihaz anahtarı ve hesap bu adresle gidip gelir.
  if (url?.protocol !== "https:" && !(url?.protocol === "http:" && url.hostname === "localhost")) throw new Error("Sunucunun adresi https ile başlamalı.");
  return url.origin;
}

/** TV'nin gösterdiği sürümle Hakkında'daki aynı kalsın. */
function readVersion() {
  const [, version] = /<widget [^>]*\sversion="([\d.]+)"/.exec(readFileSync(join(PROJECT, "config.xml"), "utf8")) ?? [];
  if (!version) throw new Error("config.xml içinde sürüm yok.");
  return version;
}

/** @param {{ server?: string, trial?: boolean, out?: string, local?: string }} [options] */
export function build({ server, trial = false, out = PROJECT, local = join(HERE, "yerel.json") } = {}) {
  const origin = readServer(server, local);
  // Önceki derlemenin artık kullanılmayan yazı tipi pakete girmesin.
  rmSync(join(out, "yazi"), { recursive: true, force: true });
  mkdirSync(join(out, "yazi"), { recursive: true });
  if (out !== PROJECT) for (const name of ["config.xml", "icon.png", "tizen_web_project.yaml"]) cpSync(join(PROJECT, name), join(out, name));
  // Ölçüm derlemesi afişleri düz <img> ile de yükler. Ürün derlemesi sayfayı depodaki hâline döndürür.
  const page = readFileSync(join(PROJECT, "index.html"), "utf8").replace(IMAGES, "");
  writeFileSync(join(out, "index.html"), trial ? page.replace("form-action 'none'", `$&${IMAGES}`) : page);
  buildSync({
    entryPoints: [join(HERE, "src/app.ts")],
    outfile: join(out, "app.js"),
    bundle: true,
    format: "iife",
    target: "chrome120",
    charset: "utf8",
    minifySyntax: true,
    legalComments: "none",
    logLevel: "warning",
    define: { SERVER: JSON.stringify(origin), TRIAL: String(trial), VERSION: JSON.stringify(readVersion()), FONT_LICENSES: JSON.stringify(fontLicenses()) },
  });
  const fonts = subtitleFonts();
  writeFileSync(join(out, "app.css"), `${readFileSync(join(HERE, "src/app.css"), "utf8")}\n/* Altyazının yazı tipleri */\n${fonts.css}\n`);
  for (const [name, from] of fonts.files) cpSync(from, join(out, "yazi", name));
  for (const set of ["latin", "latin-ext"]) cpSync(join(OWN_FONT.folder, `files/mona-sans-${set}-wdth-normal.woff2`), join(out, `yazi/${set}.woff2`));
  writeFileSync(join(out, "yazi/LISANS.txt"), fonts.licenses);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { values } = parseArgs({ options: { deneme: { type: "boolean" }, sunucu: { type: "string" }, cikti: { type: "string" } } });
  try {
    build({ server: values.sunucu, trial: values.deneme, out: values.cikti });
    console.log("derlendi");
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
