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

const PATTERNS = [
  { ad: "yayın adresi", kalip: /https?:\/\/([^\s/:"'`<>${}]+)(?::\d+)?\/(?:live|movie|series)\/[^/\s"'`$]+\/[^/\s"'`$]+\/\d/gi },
  { ad: "liste adresi", kalip: /https?:\/\/([^\s/:"'`<>${}]+)(?::\d+)?\/[^\s"'`]*[?&]username=[^&\s"'`$]+&password=[^&\s"'`$]+/gi },
  { ad: "kurulum adresi", kalip: /\b([\w-]+\.[\w-]+\.workers\.dev)\b/gi },
  { ad: "eklenti anahtarı", kalip: /\/([\w-]{43})\/(?:manifest\.json|catalog|meta|stream)\b/g },
];

/** Bulguların türlerini verir; değerin kendisini yazmaz. */
export function scan(text) {
  return PATTERNS.flatMap(({ ad, kalip }) =>
    [...text.matchAll(kalip)].filter(([, name]) => !MADE_UP.test(name.toLowerCase())).map(() => ad),
  );
}

const git = (...args) => execFileSync("git", args, { encoding: "utf8", maxBuffer: 512 * 1024 * 1024 });

function main() {
  const history = process.argv.includes("--gecmis");
  const found = history
    ? git("log", "--all", "-p", "--format=commit %h").split(/^commit (?=[0-9a-f]{7,}$)/m).map((part) => [part.slice(0, 7), part])
    : git("ls-files", "-z").split("\0").filter(Boolean).map((path) => [path, readFileSync(path, "utf8")]);
  const findings = found.flatMap(([where, text]) => scan(text).map((what) => `${where}: ${what}`));
  for (const finding of findings) console.error(finding);
  console.log(`tarama${history ? " (geçmiş)" : ""}: ${found.length} öğe, ${findings.length} bulgu`);
  process.exitCode = findings.length > 0 ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
