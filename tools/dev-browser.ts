// The signed-in browser that agents look at pages in. It has its own profile, never the
// user's everyday one.
import { homedir } from "node:os";
import { join } from "node:path";

export const port = Number(process.env.BADO_PORT ?? 9223);
export const executable = process.env.BADO_BROWSER ?? "brave";
export const profile = join(homedir(), ".local/share/better-ado/brave-profile");
