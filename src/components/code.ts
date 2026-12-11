/**
 * Colours code. Diffs get syntax colours through the CSS Custom Highlight API, which paints
 * ranges of text without adding or changing any Azure DevOps node. The file view's editor
 * already has colours, so those are only swapped for ours. Its page watcher also marks comments.
 */
import { markAgentRequests } from "./agent-request.ts";
import { editorColours } from "./editor-colours.ts";
import { type Kind, kinds, type Open, supports, tokenize } from "./highlight.ts";

type Line = {
  /** What the ranges depend on besides the line's own text: its file and what was left open. */
  key: string;
  open: Open;
  ranges: [Kind, Range][];
  /** Azure DevOps changed the line since it was painted. */
  stale: boolean;
};

const lines = new Map<Element, Line>();
const highlights = new Map<Kind, Highlight>();

/** The line's code, without the screen reader's "Plus"/"Minus" and the +/- icon. */
function textNodes(element: Element): Text[] {
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT, (node) =>
    node.parentElement
      ?.closest(".screen-reader-only, [aria-hidden]")
      ?.closest(".repos-line-content")
      ? NodeFilter.FILTER_REJECT
      : NodeFilter.FILTER_ACCEPT,
  );
  const nodes: Text[] = [];
  while (walker.nextNode()) nodes.push(walker.currentNode as Text);
  return nodes;
}

function rangeAt(nodes: Text[], start: number, end: number): Range {
  const range = new Range();
  let offset = 0;
  let started = false;
  for (const node of nodes) {
    const next = offset + node.length;
    if (!started && start < next) {
      range.setStart(node, start - offset);
      started = true;
    }
    if (started && end <= next) {
      range.setEnd(node, end - offset);
      break;
    }
    offset = next;
  }
  return range;
}

function forget(element: Element): void {
  for (const [kind, range] of lines.get(element)?.ranges ?? []) highlights.get(kind)?.delete(range);
  lines.delete(element);
}

/**
 * The file's card names it on its expand button. Without a card, each line's comment button is
 * named after the file: "…diff-widget-name.ext-12".
 */
function fileOf(row: Element): string | null {
  const card = row.closest(".repos-summary-header");
  const path = card?.querySelector(".bolt-card-expand-button")?.getAttribute("aria-label");
  if (path) return path;
  // A snippet above a comment thread names its file in its own header.
  const snippet = row.closest(".comment-file-header")?.querySelector(".comment-file-header-link");
  if (snippet) return snippet.textContent;
  const id = row.querySelector('[id*="diff-widget-"]')?.id;
  return id?.match(/diff-widget-(.+)-\d+$/)?.[1] ?? null;
}

/**
 * Azure DevOps marks a wholly new or removed line as one big changed word. Tagging those lets
 * CSS keep the stronger tint for the words that changed within a line.
 */
function markWholeLines(element: Element): void {
  const code = textNodes(element)
    .map((node) => node.data)
    .join("")
    .trim();
  for (const part of element.querySelectorAll(".added-content, .removed-content")) {
    part.toggleAttribute("data-bado-whole", part.textContent?.trim() === code);
  }
}

/** Colours one line if it needs it, and returns what it leaves open. */
function paintLine(element: Element, file: string | null, open: Open): Open {
  const key = JSON.stringify([file, open]);
  const known = lines.get(element);
  // Reading a line's text is the costly part, so unchanged lines are left alone.
  if (known && !known.stale && known.key === key) return known.open;

  forget(element);
  markWholeLines(element);
  const line: Line = { key, open: null, ranges: [], stale: false };
  if (file && supports(file)) {
    const nodes = textNodes(element);
    const result = tokenize(nodes.map((node) => node.data).join(""), file, open);
    line.open = result.open;
    for (const token of result.tokens) {
      const range = rangeAt(nodes, token.start, token.end);
      highlights.get(token.kind)?.add(range);
      line.ranges.push([token.kind, range]);
    }
  }
  lines.set(element, line);
  return line.open;
}

function paintDiffs(): void {
  for (const element of lines.keys()) if (!element.isConnected) forget(element);

  // An open comment or string carries on to the next line of the same side of the same file.
  let parent: Element | null = null;
  let oldSide: Open = null;
  let newSide: Open = null;
  let file: string | null = null;

  for (const row of document.querySelectorAll(".repos-diff-contents-row")) {
    if (row.parentElement !== parent || row.classList.contains("repos-elliplis-row")) {
      if (row.parentElement !== parent) file = null;
      parent = row.parentElement;
      oldSide = newSide = null;
    }
    const cells = row.querySelectorAll(".repos-line-content");
    if (cells.length === 0) continue;
    // Side by side rows can lack the comment button, so the file is remembered.
    file = fileOf(row) ?? file;

    cells.forEach((element, index) => {
      // Two cells in a row are the old and the new side. One cell says which side it is on,
      // and an unchanged one is on both.
      const old = cells.length > 1 ? index === 0 : !element.classList.contains("added");
      const current = cells.length > 1 ? index === 1 : !element.classList.contains("removed");
      const open = paintLine(element, file, current ? newSide : oldSide);
      if (current) newSide = open;
      if (old) oldSide = open;
    });
  }
}

let editorStyle: HTMLStyleElement | null = null;
// Monaco rewrites its style element on a theme change, which makes a new sheet.
let editorSheet: CSSStyleSheet | null = null;
let editorRules = 0;

function paintEditor(): void {
  const source = document.querySelector<HTMLStyleElement>("style.monaco-colors")?.sheet;
  if (!source) return;
  if (source === editorSheet && source.cssRules.length === editorRules) return;
  editorSheet = source;
  editorRules = source.cssRules.length;
  const css = editorColours([...source.cssRules].map((rule) => rule.cssText));
  if (!editorStyle) {
    editorStyle = document.createElement("style");
    editorStyle.id = "bado-editor-colours";
  }
  // Writing only on change keeps the observer from feeding itself.
  if (editorStyle.textContent !== css) editorStyle.textContent = css;
  if (!editorStyle.isConnected) document.head.append(editorStyle);
}

export function watchCode(): void {
  // Browsers without highlights keep Azure DevOps' plain diffs.
  if (!("highlights" in CSS)) return;
  for (const kind of kinds) {
    const highlight = new Highlight();
    highlights.set(kind, highlight);
    CSS.highlights.set(`bado-${kind}`, highlight);
  }

  let queued = false;
  const paint = () => {
    queued = false;
    paintDiffs();
    paintEditor();
    markAgentRequests();
  };
  new MutationObserver((records) => {
    for (const { target } of records) {
      const element = target instanceof Element ? target : target.parentElement;
      const line = lines.get(element?.closest(".repos-line-content") as Element);
      if (line) line.stale = true;
    }
    if (queued) return;
    queued = true;
    requestAnimationFrame(paint);
  }).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  paint();
}
