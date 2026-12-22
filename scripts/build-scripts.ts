import { build } from "esbuild";

await build({
  entryPoints: ["migrate", "leads-export", "leads-retry", "leads-cleanup", "admin-user"].map(
    (name) => `scripts/${name}.ts`,
  ),
  outdir: "dist/scripts",
  outExtension: { ".js": ".mjs" },
  bundle: true,
  platform: "node",
  target: "node24",
  format: "esm",
  alias: { "@": "./src" },
  banner: {
    js: 'import { createRequire } from "node:module"; const require = createRequire(import.meta.url);',
  },
});
