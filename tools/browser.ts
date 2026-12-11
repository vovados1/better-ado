import { spawn } from "node:child_process";
import { mkdir } from "node:fs/promises";
import { executable, port, profile } from "./dev-browser.ts";

await mkdir(profile, { recursive: true, mode: 0o700 });
spawn(
  executable,
  [
    `--user-data-dir=${profile}`,
    `--remote-debugging-port=${port}`,
    "--no-first-run",
    "--no-default-browser-check",
    process.argv[2] ?? "https://dev.azure.com/",
  ],
  { detached: true, stdio: "ignore" },
).unref();
