// Opens a private tab in the development browser, optionally with the local build injected.
import { readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { chromium, type Page } from "playwright-core";
import { port } from "./dev-browser.ts";

const root = resolve(import.meta.dirname, "..");
export const captures = join(root, "captures");

/** Accepts a URL, or a name from captures/urls.json (gitignored: it names real projects). */
export async function urlFor(target: string): Promise<string> {
  if (target.startsWith("https://")) return target;
  const urls = JSON.parse(await readFile(join(captures, "urls.json"), "utf8"));
  if (!urls[target]) throw new Error(`No URL for "${target}" in captures/urls.json`);
  return urls[target];
}

export async function withTab(
  url: string,
  options: { styled: boolean; light?: boolean; width?: number; height?: number },
  use: (page: Page) => Promise<void>,
): Promise<void> {
  const browser = await chromium.connectOverCDP(`http://127.0.0.1:${port}`).catch(() => {
    throw new Error("Development browser is not running: npm run browser");
  });
  const context = browser.contexts()[0];
  if (!context) throw new Error("The development browser has no profile open");
  const page = await context.newPage();
  try {
    await page.setViewportSize({ width: options.width ?? 1440, height: options.height ?? 900 });
    // Azure DevOps' content security policy would block the injected stylesheet.
    const cdp = await context.newCDPSession(page);
    await cdp.send("Page.setBypassCSP", { enabled: true });
    await page.goto(url, { waitUntil: "load" });
    await page.waitForLoadState("networkidle", { timeout: 15_000 }).catch(() => {});
    // An expired session redirects to a Microsoft sign-in host.
    const landed = new URL(page.url());
    if (landed.host !== new URL(url).host || landed.pathname.includes("_signin")) {
      throw new Error("Signed out: ask the user to sign in");
    }
    if (options.light) {
      // Drops Azure DevOps' dark variables so its light fallbacks apply. An approximation that
      // avoids changing the user's theme setting.
      await page.evaluate(() => {
        for (const style of document.querySelectorAll("style")) {
          if (style.textContent?.includes("--background-color:")) style.remove();
        }
      });
    }
    if (options.styled) {
      await page.addStyleTag({ path: join(root, "dist/content.css") });
      await page.evaluate(await readFile(join(root, "dist/content.js"), "utf8"));
      await page.waitForTimeout(500);
    }
    await use(page);
  } finally {
    await page.close();
    // Disconnects only; the browser stays open.
    await browser.close();
  }
}
