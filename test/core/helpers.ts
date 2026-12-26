import { panel } from "../../mock/panel.ts";
import type { Fetch, XtreamSource } from "../../src/core/types.ts";

/** Uydurma sağlayıcıya giden istek. */
export const viaPanel: Fetch = (url, init) => panel(new Request(url, init));

export const xtream = (username = "kullanici", password = "parola"): XtreamSource => ({
  kind: "xtream",
  base: "http://panel.example:8080",
  username,
  password,
});
