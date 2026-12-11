import pages from "virtual:pages";
import { watchCode } from "../components/code.ts";
import { parseRoute } from "./route.ts";
import { findPage, watchUrl } from "./router.ts";
import { themeOf } from "./theme.ts";

function start(): void {
  const root = document.documentElement;
  watchCode();

  /**
   * Reads Azure DevOps' own background colour, with our variable overrides switched off, then
   * switches them on. Until the page has fully loaded or has a theme, they stay off: guessing
   * light would flash a light page at dark theme users.
   */
  function applyTheme(): void {
    const active = root.hasAttribute("data-bado");
    root.removeAttribute("data-bado");
    const variable = getComputedStyle(root).getPropertyValue("--background-color");
    if (!variable && !active && document.readyState !== "complete") return;
    const background =
      variable || (document.body ? getComputedStyle(document.body).backgroundColor : "");
    const theme = themeOf(background);
    if (root.getAttribute("data-bado-theme") !== theme) root.setAttribute("data-bado-theme", theme);
    root.setAttribute("data-bado", "");
  }

  watchUrl((href) => {
    const page = findPage(pages, href);
    if (page) root.setAttribute("data-bado-page", page.id);
    else root.removeAttribute("data-bado-page");
  });

  // Azure DevOps adds its theme after we start, and again when the user switches theme.
  let queued = false;
  const observer = new MutationObserver(() => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      applyTheme();
    });
  });
  const watch = (node: Node) =>
    observer.observe(node, { childList: true, subtree: true, characterData: true });

  /** Once the page has loaded, theme changes only touch <head>. */
  function settle(): void {
    observer.disconnect();
    applyTheme();
    watch(document.head);
  }

  if (document.readyState === "loading") {
    watch(root);
    document.addEventListener("DOMContentLoaded", settle);
  } else settle();
  // Pages without a theme of their own get ours once everything has loaded.
  window.addEventListener("load", applyTheme);
}

// The manifest's match patterns also cover Microsoft sites that are not Azure DevOps.
if (parseRoute(location.href)) start();
