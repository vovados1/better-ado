// npm run inspect -- <name|url> '<JavaScript expression>' [--styled]
// Prints the expression's value as JSON. Read only: never use it to click or submit.
import { parseArgs } from "node:util";
import { urlFor, withTab } from "./session.ts";

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { styled: { type: "boolean", default: false } },
});
const [target, expression] = positionals;
if (!target || !expression) throw new Error("Usage: npm run inspect -- <name|url> '<expression>'");

await withTab(await urlFor(target), { styled: values.styled }, async (page) => {
  console.log(JSON.stringify(await page.evaluate(expression), null, 2));
});
