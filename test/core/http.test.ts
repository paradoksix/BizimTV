import { expect, test } from "vitest";
import { getText, MAX_BYTES } from "../../src/core/http.ts";
import type { Fetch } from "../../src/core/types.ts";

const body = (size: number, maxBytes?: number): Fetch =>
  Object.assign(async () => new Response("a".repeat(size)), maxBytes === undefined ? {} : { maxBytes });

test("indirme sınırı çağırandan gelir", async () => {
  expect(await getText("http://panel.example", body(10, 10))).toHaveLength(10);
  await expect(getText("http://panel.example", body(11, 10))).rejects.toMatchObject({ code: "too_large" });
});

test("bildirilen boy da aynı sınıra uyar", async () => {
  const f: Fetch = Object.assign(async () => new Response("a", { headers: { "content-length": "11" } }), { maxBytes: 10 });
  await expect(getText("http://panel.example", f)).rejects.toMatchObject({ code: "too_large" });
});

test("sınır verilmezse eklentininki geçerlidir", async () => {
  expect(MAX_BYTES).toBe(24 * 1024 * 1024);
  expect(await getText("http://panel.example", body(MAX_BYTES))).toHaveLength(MAX_BYTES);
  await expect(getText("http://panel.example", body(MAX_BYTES + 1))).rejects.toMatchObject({ code: "too_large" });
});
