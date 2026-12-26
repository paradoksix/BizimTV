import { runInDurableObject } from "cloudflare:test";
import { env } from "cloudflare:workers";
import { categoryId, refId } from "../../src/core/text.ts";
import type { Account, CategoryRef, Kind, Selection } from "../../src/core/types.ts";
import type { Profile } from "../../src/worker/index.ts";
import { importKey, seal, unseal } from "../../src/worker/vault.ts";

let panel = "http://panel.example:8080";
/** Dosyalar birlikte çalışır; sağlayıcının arızası ve sayacı karışmasın diye her dosya kendi kapısını kullanır. */
export const usePanel = (port: number): void => void (panel = `http://panel.example:${port}`);
export const ORIGIN = "https://bizimtv.example";

export const account = (username: string) => ({ kind: "xtream", server: panel, username, password: "parola" });
export const refs = (...names: string[]) => names.map((name) => ({ id: categoryId(name), name }));
export const shelfRefs = (kind: Kind, ...names: string[]): CategoryRef[] => names.map((name) => ({ id: refId(name, kind), name, kind }));
export const row = (name: string) => `/catalog/tv/${categoryId(name)}.json`;
export const selection: Selection = { home: refs("Spor"), discover: refs("Ulusal Kanallar", "Spor", "Çocuk & Aile") };

export type Stub = DurableObjectStub<Profile>;
export const fresh = (): Stub => env.PROFILE.get(env.PROFILE.idFromName(crypto.randomUUID()));

export async function saved(username = "kullanici", chosen = selection) {
  const stub = fresh();
  const result = await stub.save({ source: account(username), selection: chosen });
  if ("error" in result) throw new Error(result.error);
  return {
    stub,
    token: result.token,
    get: (path: string) => stub.addon(result.token, path, ORIGIN),
    metas: async (path: string) => JSON.parse((await stub.addon(result.token, path, ORIGIN)).body).metas as { id: string; name: string }[],
  };
}

export const advance = (stub: Stub, ms: number) =>
  runInDurableObject<Profile, void>(stub, (profile) => {
    const at = profile.now() + ms;
    profile.now = () => at;
  });

/** Kayıtlı hesabın sonradan bozulmasını canlandırır. */
export const breakAccount = (stub: Stub, username: string, extra: object = {}) =>
  runInDurableObject(stub, async (_, state) => {
    const { iv, data } = await seal(await importKey(env.CONFIG_KEY!), { kind: "xtream", base: panel, username, password: "parola", ...extra });
    state.storage.sql.exec("UPDATE kv SET iv = ?, data = ? WHERE key = 'source'", iv, data);
  });

/** Saklanan bir kaydı değiştirir. */
export const rewrite = <T>(stub: Stub, name: string, change: (value: T) => unknown) =>
  runInDurableObject(stub, async (_, state) => {
    const key = await importKey(env.CONFIG_KEY!);
    const sealed = state.storage.sql.exec<{ iv: ArrayBuffer; data: ArrayBuffer }>("SELECT iv, data FROM kv WHERE key = ?", name).one();
    const { iv, data } = await seal(key, change(await unseal<T>(key, sealed)));
    state.storage.sql.exec("UPDATE kv SET iv = ?, data = ? WHERE key = ?", iv, data, name);
  });

/** Liste tazeyken hesabın bitiş saatinin geçmesini canlandırır. */
export const endAccount = (stub: Stub) =>
  rewrite<{ account: Account }>(stub, "index", (index) => ({ ...index, account: { ...index.account, expiresAt: Date.now() - 1000 } }));

export const askedNames = async (): Promise<string[]> => (await fetch("https://v3-cinemeta.strem.io/_sorulan")).json();
export const catalogFail = async (on: boolean): Promise<void> => void (await fetch(`https://v3-cinemeta.strem.io/_sifirla?ariza=${on ? 1 : 0}`));

export const panelCount = async (): Promise<number> => (await fetch(`${panel}/_sayac`)).json();
export const panelFail = async (on: boolean): Promise<void> => void (await fetch(`${panel}/_ariza?ac=${on ? 1 : 0}`));

export const HOUR = 3_600_000;
