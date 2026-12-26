declare module "stremio-addon-linter" {
  interface Result { valid: boolean; errors: Error[]; warnings: Error[] }
  const linter: { lintManifest(manifest: unknown): Result };
  export default linter;
}
