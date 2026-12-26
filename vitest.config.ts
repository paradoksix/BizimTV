import { cloudflareTest } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vitest/config";
import { panel } from "./mock/panel.ts";

export default defineConfig({
  test: {
    projects: [
      { test: { name: "core", include: ["test/core/**/*.test.ts"], environment: "node" } },
      {
        plugins: [
          cloudflareTest({
            wrangler: { configPath: "./wrangler.jsonc" },
            miniflare: {
              // Uydurma değerler; gerçek olanlar Cloudflare'de gizli değer olarak durur.
              bindings: { SETUP_PASSWORD: "deneme-parola", CONFIG_KEY: btoa("0123456789abcdef0123456789abcdef") },
              // Eklentinin dışarı giden bütün istekleri uydurma sağlayıcıya düşer.
              outboundService: (request: { url: string }) => panel(new Request(request.url)) as never,
            },
          }),
        ],
        test: { name: "worker", include: ["test/worker/**/*.test.ts"] },
      },
    ],
  },
});
