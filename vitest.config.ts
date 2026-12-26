import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    projects: [{ test: { name: "core", include: ["test/core/**/*.test.ts"], environment: "node" } }],
  },
});
