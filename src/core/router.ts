import type { Page } from "./page.ts";
import { parseRoute } from "./route.ts";

export function findPage(pages: Page[], href: string): Page | undefined {
  const route = parseRoute(href);
  return route ? pages.find((page) => page.match(route)) : undefined;
}

/** Calls `onChange` now and whenever Azure DevOps changes the URL without reloading. */
export function watchUrl(onChange: (href: string) => void): void {
  let last = "";
  const check = () => {
    if (location.href === last) return;
    last = location.href;
    onChange(last);
  };
  check();
  // Content scripts cannot see the page's pushState calls, but do get navigation events.
  window.navigation?.addEventListener("currententrychange", check);
  window.addEventListener("popstate", check);
}
