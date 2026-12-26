/** Uydurma Cinemeta: Stremio'nun film kataloğunun testlerde gereken kadarı. */

interface Entry {
  id: string;
  type: "movie" | "series";
  name: string;
  releaseInfo: string;
  moviedb_id?: number;
  /** Aramada bu sözcüklerle bulunur. */
  found: string[];
}

const ENTRIES: Entry[] = [
  { id: "tt0063350", type: "movie", name: "Night of the Living Dead", releaseInfo: "1968", moviedb_id: 10331, found: ["Yaşayan Ölülerin Gecesi", "Yılsız Film"] },
  { id: "tt0000002", type: "movie", name: "Bir Yıl Sonra", releaseInfo: "2011", moviedb_id: 42, found: ["Bir Yıl Fark"] },
  { id: "tt0000003", type: "movie", name: "Miss Yaya", releaseInfo: "2018", moviedb_id: 43, found: ["Yayla Yolu"] },
  { id: "tt0000004", type: "movie", name: "Yanlış İlk Sonuç", releaseInfo: "1950", found: ["İkinci Sırada"] },
  { id: "tt0000005", type: "movie", name: "Doğru İkinci Sonuç", releaseInfo: "2005", found: ["İkinci Sırada"] },
  { id: "tt0000006", type: "movie", name: "Tarihsiz", releaseInfo: "", found: ["Tarihsiz"] },
  { id: "tt1748166", type: "series", name: "Pioneer One", releaseInfo: "2010-2011", moviedb_id: 7, found: ["Pioneer One"] },
];

/** Aranan adlar, geliş sırasıyla. */
let asked: string[] = [];
let failing = false;

export function cinemeta(request: Request): Response {
  const { pathname, searchParams } = new URL(request.url);
  if (pathname === "/_sorulan") return Response.json(asked);
  if (pathname === "/_sifirla") {
    asked = [];
    failing = searchParams.get("ariza") === "1";
    return Response.json(true);
  }
  if (failing) return new Response("", { status: 500 });

  const [, type, query] = /^\/catalog\/(movie|series)\/top\/search=(.+)\.json$/.exec(pathname) ?? [];
  if (type && query) {
    const name = decodeURIComponent(query);
    asked.push(name);
    const metas = ENTRIES.filter((entry) => entry.type === type && entry.found.includes(name));
    return Response.json({ metas: metas.map(({ id, name, releaseInfo }) => ({ id, type, name, ...(releaseInfo ? { releaseInfo } : {}) })) });
  }
  const [, id] = /^\/meta\/(?:movie|series)\/(tt\d+)\.json$/.exec(pathname) ?? [];
  const entry = ENTRIES.find((e) => e.id === id);
  return entry ? Response.json({ meta: { ...entry, found: undefined } }) : Response.json({ meta: null }, { status: 404 });
}
