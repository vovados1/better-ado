import pages from "virtual:pages";
import { findPage, watchUrl } from "./router.ts";
import { themeOf } from "./theme.ts";

const root = document.documentElement;

/** Reads Azure DevOps' own background colour, with our variable overrides switched off. */
function applyTheme(): void {
  const active = root.hasAttribute("data-bado");
  root.removeAttribute("data-bado");
  const styles = getComputedStyle(root);
  const background =
    styles.getPropertyValue("--background-color") ||
    (document.body ? getComputedStyle(document.body).backgroundColor : "");
  const theme = themeOf(background);
  if (active) root.setAttribute("data-bado", "");
  if (root.getAttribute("data-bado-theme") !== theme) root.setAttribute("data-bado-theme", theme);
}

root.setAttribute("data-bado", "");
applyTheme();

watchUrl((href) => {
  const page = findPage(pages, href);
  if (page) root.setAttribute("data-bado-page", page.id);
  else root.removeAttribute("data-bado-page");
});

// Azure DevOps adds its theme after we start, and again when the user switches theme.
let queued = false;
const themeObserver = new MutationObserver(() => {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => {
    queued = false;
    applyTheme();
  });
});

function watchTheme(): void {
  applyTheme();
  themeObserver.observe(document.head, { childList: true, subtree: true, characterData: true });
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", watchTheme);
else watchTheme();
