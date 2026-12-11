import { readdir, readFile } from "node:fs/promises";
import { join, resolve, sep } from "node:path";
import { problemsIn } from "./scope.ts";

const src = resolve(import.meta.dirname, "../src");
const files = (await readdir(src, { recursive: true })).filter((file) => file.endsWith(".css"));
const problems = (
  await Promise.all(
    files.map(async (file) =>
      problemsIn(file.split(sep).join("/"), await readFile(join(src, file), "utf8")),
    ),
  )
).flat();

if (problems.length > 0) {
  console.error(problems.join("\n"));
  process.exit(1);
}
