import { runInDurableObject } from "cloudflare:test";
import { env } from "cloudflare:workers";
import { categoryId } from "../../src/core/text.ts";
import type { Account, Selection } from "../../src/core/types.ts";
import type { Profile } from "../../src/worker/index.ts";
import { importKey, seal, unseal } from "../../src/worker/vault.ts";

const PANEL = "http://panel.example:8080";
export const ORIGIN = "https://bizimtv.example";

export const account = (username: string) => ({ kind: "xtream", server: PANEL, username, password: "parola" });
export const refs = (...names: string[]) => names.map((name) => ({ id: categoryId(name), name }));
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
export const breakAccount = (stub: Stub, username: string) =>
  runInDurableObject(stub, async (_, state) => {
    const { iv, data } = await seal(await importKey(env.CONFIG_KEY!), { kind: "xtream", base: PANEL, username, password: "parola" });
    state.storage.sql.exec("UPDATE kv SET iv = ?, data = ? WHERE key = 'source'", iv, data);
  });

/** Liste tazeyken hesabın bitiş saatinin geçmesini canlandırır. */
export const endAccount = (stub: Stub) =>
  runInDurableObject(stub, async (_, state) => {
    const key = await importKey(env.CONFIG_KEY!);
    const sealed = state.storage.sql.exec<{ iv: ArrayBuffer; data: ArrayBuffer }>("SELECT iv, data FROM kv WHERE key = 'index'").one();
    const index = await unseal<{ account: Account }>(key, sealed);
    const { iv, data } = await seal(key, { ...index, account: { ...index.account, expiresAt: Date.now() - 1000 } });
    state.storage.sql.exec("UPDATE kv SET iv = ?, data = ? WHERE key = 'index'", iv, data);
  });

export const panelCount = async (): Promise<number> => (await fetch(`${PANEL}/_sayac`)).json();
export const panelFail = async (on: boolean): Promise<void> => void (await fetch(`${PANEL}/_ariza?ac=${on ? 1 : 0}`));

export const HOUR = 3_600_000;
