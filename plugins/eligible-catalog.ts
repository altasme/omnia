import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { build } from "esbuild";
import type { Plugin } from "vite";

// Build-time eligibility filter (spec section 10). Raw records are bundled with esbuild, filtered, and ONLY eligible
// records are exposed through the virtual module. Excluded records never enter the JS bundle or dist/.
const ID = "virtual:catalog";
const RESOLVED = "\0" + ID;

export function eligibleCatalog({ preview }: { preview: boolean }): Plugin {
  const root = process.cwd();
  return {
    name: "omnia-eligible-catalog",
    resolveId: (id) => (id === ID ? RESOLVED : null),
    async load(id) {
      if (id !== RESOLVED) return null;
      const entry = `
        import { RAW } from "./src/content/catalog";
        ${preview ? `import { SAMPLES } from "./src/content/samples";` : ""}
        import { partitionCatalog } from "./src/lib/eligibility";
        export default partitionCatalog([...RAW${preview ? ", ...SAMPLES" : ""}], { allowSamples: ${preview} });
      `;
      const out = await build({
        stdin: { contents: entry, resolveDir: root, loader: "ts" },
        bundle: true, write: false, format: "esm", platform: "node", logLevel: "silent", metafile: true,
      });
      for (const f of Object.keys(out.metafile!.inputs)) this.addWatchFile(path.resolve(root, f));
      const code = out.outputFiles[0].text;
      const mod = await import("data:text/javascript;base64," + Buffer.from(code).toString("base64"));
      const { eligible, excluded } = mod.default;
      mkdirSync(path.join(root, ".build"), { recursive: true });
      writeFileSync(
        path.join(root, ".build/catalog-manifest.json"),
        JSON.stringify({ mode: preview ? "preview" : "production", eligible: eligible.map((p: { id: string; slug: string }) => ({ id: p.id, slug: p.slug })), excluded }, null, 2),
      );
      return `export const PRODUCTS = ${JSON.stringify(eligible)};`;
    },
  };
}
