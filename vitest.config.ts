import { cloudflareTest } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vitest/config";
import { cinemeta } from "./mock/cinemeta.ts";
import { panel } from "./mock/panel.ts";

export default defineConfig({
  test: {
    projects: [
      { test: { name: "core", include: ["test/core/**/*.test.ts"], environment: "node" } },
      { test: { name: "tv", include: ["tv/test/*.test.ts"], environment: "node" } },
      {
        plugins: [
          cloudflareTest({
            wrangler: { configPath: "./wrangler.jsonc" },
            miniflare: {
              // Uydurma değerler; gerçek olanlar Cloudflare'de gizli değer olarak durur.
              bindings: { SETUP_PASSWORD: "deneme-parola", CONFIG_KEY: btoa("0123456789abcdef0123456789abcdef") },
              // Eklentinin dışarı giden bütün istekleri uydurma sağlayıcıya ya da uydurma kataloğa düşer.
              outboundService: ({ url }: { url: string }) =>
                (new URL(url).hostname === "v3-cinemeta.strem.io" ? cinemeta : panel)(new Request(url)) as never,
            },
          }),
        ],
        test: { name: "worker", include: ["test/worker/**/*.test.ts"] },
      },
    ],
  },
});
