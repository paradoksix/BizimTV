import { SourceError } from "./errors.ts";
import { getText, LIST_STALL_MS } from "./http.ts";
import { fetchShelves } from "./library.ts";
import { parseM3u } from "./m3u.ts";
import type { Fetch, Snapshot, Source, XtreamSource } from "./types.ts";
import { fetchAccount, fetchLive } from "./xtream.ts";

async function fromXtream(source: XtreamSource, f: Fetch, now: number): Promise<Snapshot> {
  const account = await fetchAccount(source, f, now);
  const categories = await fetchLive(source, f);
  // Arşivi bozuk ya da çok büyük olan sağlayıcıda canlı kanallar yine çalışmalıdır.
  const shelves = await fetchShelves(source, f).catch(() => undefined);
  return { version: 1, source: "xtream", fetchedAt: now, account, categories, shelves };
}

async function fromM3u(url: string, f: Fetch, now: number): Promise<Snapshot> {
  const text = await getText(url, f, LIST_STALL_MS);
  if (!text.includes("#EXTINF")) throw new SourceError(text.includes("#EXTM3U") ? "empty" : "bad_response");
  return {
    version: 1,
    source: "m3u",
    fetchedAt: now,
    account: { status: "unknown", formats: [] },
    categories: parseM3u(text),
    shelves: [],
  };
}

async function read(source: Source, f: Fetch, now: number): Promise<Snapshot> {
  if (source.kind === "m3u") return fromM3u(source.url, f, now);
  try {
    return await fromXtream(source, f, now);
  } catch (error) {
    const expired = error instanceof SourceError && error.code === "expired";
    if (!source.m3uUrl || expired) throw error;
    return await fromM3u(source.m3uUrl, f, now).catch(() => {
      throw error;
    });
  }
}

export async function loadSnapshot(source: Source, f: Fetch, now: number): Promise<Snapshot> {
  const snapshot = await read(source, f, now);
  if (snapshot.categories.length === 0) throw new SourceError("empty");
  return snapshot;
}
