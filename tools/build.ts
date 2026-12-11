// Bundles src/ into an unpacked extension in dist/.
import { copyFile, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import * as esbuild from "esbuild";

const root = resolve(import.meta.dirname, "..");
const src = join(root, "src");
const dist = join(root, "dist");

/** CSS is concatenated in this order, so later layers win ties. */
const layers = ["core", "components", "shell"];

async function cssFiles(dir: string): Promise<string[]> {
  const names = await readdir(dir).catch(() => []);
  const files = names.filter((name) => name.endsWith(".css")).sort();
  // tokens.css defines what the rest uses.
  files.sort((a, b) => Number(b === "tokens.css") - Number(a === "tokens.css"));
  return files.map((name) => join(dir, name));
}

const entries = await readdir(join(src, "pages"), { withFileTypes: true });
const pages = entries
  .filter((e) => e.isDirectory())
  .map((e) => e.name)
  .sort();

const virtualPages: esbuild.Plugin = {
  name: "pages",
  setup(build) {
    build.onResolve({ filter: /^virtual:pages$/ }, () => ({ path: "pages", namespace: "pages" }));
    build.onLoad({ filter: /.*/, namespace: "pages" }, () => ({
      resolveDir: join(src, "pages"),
      contents: [
        ...pages.map((name, i) => `import p${i} from "./${name}/page.ts";`),
        `export default [${pages.map((_, i) => `p${i}`).join(", ")}];`,
      ].join("\n"),
    }));
  },
};

await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });

await esbuild.build({
  entryPoints: [join(src, "core/main.ts")],
  outfile: join(dist, "content.js"),
  bundle: true,
  format: "iife",
  target: "chrome120",
  plugins: [virtualPages],
});

const dirs = [...layers, ...pages.map((name) => join("pages", name))];
const files = (await Promise.all(dirs.map((dir) => cssFiles(join(src, dir))))).flat();
const css = await Promise.all(files.map((file) => readFile(file, "utf8")));
await writeFile(join(dist, "content.css"), css.join("\n"));
await copyFile(join(root, "static/manifest.json"), join(dist, "manifest.json"));

console.log(`Built dist/ with pages: ${pages.join(", ") || "none"}`);
