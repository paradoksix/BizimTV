import { CategoryList } from "./categories.ts";
import { fold, hash53, webAddress } from "./text.ts";
import type { Category } from "./types.ts";

interface Entry {
  name: string;
  group: string;
  logo?: string;
}

/** Çok uzun satırda öznitelik aramak dakikalar sürer; gerçek satırlar bundan çok kısadır. */
const MAX_INFO = 8_192;

const EXTINF = /^#EXTINF:[^\s,]*((?:\s+[^\s=,"]+=(?:"[^"]*"|[^\s,"]*))*)\s*,(.*)$/i;

function parseInfo(line: string): Entry {
  const match = EXTINF.exec(line);
  const attributes: Record<string, string> = {};
  for (const [, key, quoted, bare] of (match?.[1] ?? line).matchAll(/([^\s=,"]+)=(?:"([^"]*)"|([^\s,"]*))/g)) {
    attributes[key!.toLowerCase()] = (quoted ?? bare ?? "").trim();
  }
  const logo = webAddress(attributes["tvg-logo"]);
  const name = (match ? match[2]! : line.slice(line.lastIndexOf(",") + 1)).trim();
  return {
    name: name || attributes["tvg-name"] || "",
    group: attributes["group-title"] ?? "",
    ...(logo ? { logo } : {}),
  };
}

/** Film ve dizi dosyaları canlı kanal değildir; TV yalnızca http(s) adreslerini açar. */
function isLive(url: string): boolean {
  const path = url.split(/[?#]/, 1)[0]!;
  return webAddress(url) !== undefined && !/\/(movie|series)\//i.test(path) && !/\.(mp4|mkv|avi|mov|m4v|wmv)$/i.test(path);
}

export function parseM3u(text: string, numbered = false): Category[] {
  const categories = new CategoryList();
  const seen = new Map<string, number>();
  let entry: Entry | null = null;
  let no = 0;

  // Listeler 20 MB'ı bulabilir; satırları tek diziye bölmek belleği ikiye katlar.
  for (let start = 0; start < text.length; ) {
    let end = text.indexOf("\n", start);
    if (end < 0) end = text.length;
    const line = text.slice(start, end).trim();
    start = end + 1;

    if (/^#EXTINF:/i.test(line)) {
      entry = parseInfo(line.slice(0, MAX_INFO));
    } else if (/^#EXTGRP:/i.test(line)) {
      if (entry && !entry.group) entry.group = line.slice(8).trim();
    } else if (entry && line !== "" && !line.startsWith("#")) {
      if (entry.name && isLive(line)) {
        const key = fold(entry.group) + "\n" + fold(entry.name);
        const repeat = seen.get(key) ?? 0;
        seen.set(key, repeat + 1);
        categories.add(entry.group, {
          id: "m" + hash53(`${key}\n${repeat}`),
          name: entry.name,
          ...(entry.logo ? { logo: entry.logo } : {}),
          url: line,
          ...(numbered ? { no: ++no } : {}),
        });
      }
      entry = null;
    }
  }
  return categories.list();
}
