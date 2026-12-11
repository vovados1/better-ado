/** Style rules that keep parallel page work from colliding. */

const colourLiteral = /#[0-9a-f]{3,8}\b|\b(?:rgb|rgba|hsl|hsla|oklch)\(\s*[\d.]/i;

/**
 * Views that Azure DevOps also opens on top of other pages, where <html> names the page underneath.
 * Their page folder may scope rules to the view's own root class as well.
 */
const viewRoots: Record<string, string> = { "boards-work-item": ".work-item-form-page" };

/** Returns every style rule's selector list, looking inside @media and @supports. */
export function selectorsIn(css: string): string[] {
  const selectors: string[] = [];
  const stack: ("group" | "skip" | "rule")[] = [];
  let buffer = "";
  // Comments go, and strings are emptied, so braces and semicolons inside them are not counted.
  const code = css.replace(/\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, (match) =>
    match.startsWith("/") ? "" : match.replace(/[{};,]/g, "_"),
  );
  for (const char of code) {
    if (char === "{") {
      const head = buffer.trim();
      const inside = stack.some((kind) => kind !== "group");
      if (/^@(media|supports|layer|container)\b/.test(head)) stack.push("group");
      else if (head.startsWith("@") || inside) stack.push("skip");
      else {
        selectors.push(...splitList(head));
        stack.push("rule");
      }
      buffer = "";
    } else if (char === "}") {
      stack.pop();
      buffer = "";
    } else if (char === ";") buffer = "";
    else buffer += char;
  }
  return selectors;
}

/** Splits on commas that are not inside () or []. */
function splitList(list: string): string[] {
  const parts: string[] = [""];
  let depth = 0;
  for (const char of list) {
    if (char === "(" || char === "[") depth++;
    if (char === ")" || char === "]") depth--;
    if (char === "," && depth === 0) parts.push("");
    else parts[parts.length - 1] += char;
  }
  return parts.map((part) => part.trim()).filter(Boolean);
}

/** `file` is relative to src/, e.g. "pages/repos-files/page.css". */
export function problemsIn(file: string, css: string): string[] {
  const problems: string[] = [];
  const [layer, name] = file.split("/");
  const prefix = layer === "pages" ? `html[data-bado-page="${name}"]` : "html[data-bado";

  if (file !== "core/tokens.css") {
    const literal = css.replace(/\/\*[\s\S]*?\*\//g, "").match(colourLiteral);
    if (literal) problems.push(`${file}: literal colour "${literal[0]}"; use a --bado-* token`);
  }
  const root = layer === "pages" && name ? viewRoots[name] : undefined;
  // A sibling of the root would be outside the view.
  const inRoot = (selector: string) => {
    const start = `html[data-bado] ${root}`;
    if (root === undefined || !selector.startsWith(start)) return false;
    const after = selector.slice(start.length);
    return after === "" || (/^\s/.test(after) && !/^\s*[+~]/.test(after));
  };
  for (const selector of selectorsIn(css)) {
    if (!selector.startsWith(prefix) && !inRoot(selector)) {
      problems.push(
        `${file}: "${selector}" must start with ${prefix}${layer === "pages" ? "" : "…]"}`,
      );
    }
  }
  return problems;
}
