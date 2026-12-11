// npm run shot -- <name|url> [--plain] [--light] [--width=1440] [--height=900] [--full]
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { captures, urlFor, withTab } from "./session.ts";

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    plain: { type: "boolean", default: false },
    full: { type: "boolean", default: false },
    light: { type: "boolean", default: false },
    width: { type: "string", default: "1440" },
    height: { type: "string", default: "900" },
  },
});
const target = positionals[0];
if (!target) throw new Error("Usage: npm run shot -- <name|url> [--plain]");

const name = target.startsWith("https://") ? "page" : target;
const file = join(
  captures,
  `${name}-${values.plain ? "before" : "after"}-${values.light ? "light-" : ""}${values.width}.png`,
);
await mkdir(captures, { recursive: true });
await withTab(
  await urlFor(target),
  {
    styled: !values.plain,
    light: values.light,
    width: Number(values.width),
    height: Number(values.height),
  },
  async (page) => {
    await page.screenshot({ path: file, fullPage: values.full });
  },
);
console.log(file);
