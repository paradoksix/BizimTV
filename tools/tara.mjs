/**
 * Depoda gerçek IPTV bilgisi arar. Bulursa 1 ile çıkar.
 *   node tools/tara.mjs            izlenen dosyalar
 *   node tools/tara.mjs --gecmis   bütün commit'ler
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

/** Belgelerde örnek olarak geçen uydurma adlar. */
const MADE_UP = /(^|\.)(example|localhost)$|^(a\.net|baska\.net|gizli\.sunucu\.net|x\.y\.workers\.dev)$/;

const MADE_UP_PASSWORD = /^(parola|cokgizli|deneme-parola|yanlis|p&1|x)?$/;

const PATTERNS = [
  { ad: "kısa yayın adresi", kalip: /https?:\/\/([^\s/:"'`<>${}\\]+)(?::\d+)?\/[^/\s"'`${}]+\/[^/\s"'`${}]+\/\d+(?:\.\w+)?(?![\w/-])/gi },
  { ad: "JSON'da şifre", kalip: /"password"\s*:\s*"([^"]*)"/gi, uydurma: MADE_UP_PASSWORD },
  { ad: "yayın adresi", kalip: /https?:\/\/([^\s/:"'`<>${}]+)(?::\d+)?\/(?:live|movie|series)\/[^/\s"'`$]+\/[^/\s"'`$]+\/\d/gi },
  { ad: "liste adresi", kalip: /https?:\/\/([^\s/:"'`<>${}]+)(?::\d+)?\/[^\s"'`]*[?&](?:username=[^&\s"'`$]+[^\s"'`]*&password|password=[^&\s"'`$]+[^\s"'`]*&username)=[^&\s"'`$]+/gi },
  { ad: "kurulum adresi", kalip: /\b([\w-]+\.[\w-]+\.workers\.dev)\b/gi },
  { ad: "eklenti anahtarı", kalip: /\/([\w-]{43})\/(?:manifest\.json|catalog|meta|stream)\b/g },
  // Samsung'un belgelerinde örnek ağ adresleri vardır.
  { ad: "özel ağ adresi", kalip: /(?<![\d.])((?:10\.\d{1,3}|192\.168|172\.(?:1[6-9]|2\d|3[01]))\.\d{1,3}\.\d{1,3})(?![\d.]*\d)/g, haric: /^docs\/samsung\// },
  { ad: "DUID", kalip: /[Dd][Uu][Ii][Dd](?:["'\s]*[:=]\s*["']?|["'`|*\s]+(?=[A-Z]*\d))([A-Z0-9]{12,})\b/g },
  { ad: "sertifika parolası", kalip: /(?:--password[= ]["']?|\bpassword\s*=\s*["'])([^\s<>"'`$…-][^\s"'`]*)/gi, uydurma: MADE_UP_PASSWORD },
  { ad: "cihaz anahtarı", kalip: /\bBearer\s+([\w-]{43})(?![\w-])/gi },
  { ad: "ViTV sunucusu", kalip: /\bsunucu["'`]?(?:\s*[:=]\s*|\s+)["'`]?https?:\/\/([^\s/:"'`<>…${}]+)/gi },
  { ad: "adreste şifre", kalip: /https?:\/\/[^\s/:@"'`<>${}]+:[^\s/@"'`<>${}]+@([^\s/:"'`<>${}]+)/gi },
  { ad: "liste adresi", kalip: /https?:\/\/([^\s/:@"'`<>${}]+)(?::\d+)?\/playlist\/[^/\s"'`<>${}]+\/[^/\s"'`<>${}]+/gi },
];

/** Bulguların türlerini verir; değerin kendisini yazmaz. */
export function scan(text, path = "") {
  return PATTERNS.filter(({ haric }) => !haric?.test(path)).flatMap(({ ad, kalip, uydurma = MADE_UP }) =>
    [...text.matchAll(kalip)].filter(([, value]) => !uydurma.test(value.toLowerCase())).map(() => ad),
  );
}

const git = (...args) => execFileSync("git", args, { encoding: "utf8", maxBuffer: 512 * 1024 * 1024 });

function main() {
  const history = process.argv.includes("--gecmis");
  const found = history
    ? git("log", "--all", "-p", "--format=commit %h%n%B").split(/^commit (?=[0-9a-f]{7,}$)/m)
      .flatMap((part) => part.split(/^diff --git a\//m).map((piece, i) => [part.slice(0, 7), piece, i > 0 ? piece.slice(0, piece.indexOf(" ")) : ""]))
    : git("ls-files", "-z").split("\0").filter(Boolean).map((path) => [path, readFileSync(path, "utf8"), path]);
  const findings = found.flatMap(([where, text, path]) => scan(text, path).map((what) => `${where}: ${what}`));
  for (const finding of findings) console.error(finding);
  console.log(`tarama${history ? " (geçmiş)" : ""}: ${found.length} öğe, ${findings.length} bulgu`);
  process.exitCode = findings.length > 0 ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
