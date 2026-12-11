/**
 * The file view is the Monaco editor, which numbers its token colours differently in each theme.
 * So colours are matched by value: Monaco's own, mapped onto ours.
 */
const tokenFor: Record<string, string> = {
  // vs-dark, including the extra colours Azure DevOps adds.
  "255,255,255": "text",
  "212,212,212": "text",
  "220,220,220": "text",
  "86,156,214": "keyword",
  "197,134,192": "keyword",
  "206,145,120": "string",
  "181,206,168": "number",
  "96,139,78": "comment",
  "19,161,14": "comment",
  "156,220,254": "property",
  "78,201,176": "type",
  "61,201,176": "type",
  "221,106,111": "tag",
  "204,102,102": "tag",
  // vs (light).
  "0,0,0": "text",
  "0,0,255": "keyword",
  "175,0,219": "keyword",
  "163,21,21": "string",
  "4,81,165": "string",
  "9,134,88": "number",
  "0,128,0": "comment",
  "0,16,128": "property",
  "229,0,0": "property",
  "255,0,0": "property",
  "38,127,153": "type",
  "128,0,0": "tag",
};

/** Only an editor whose theme matches the page's: our colours would be unreadable on another. */
const selector = (name: string | undefined) =>
  ["dark .monaco-editor.vs-dark", "light .monaco-editor.vs"]
    .map((theme) => `html[data-bado][data-bado-theme="${theme.replace(" ", '"] ')} .${name}`)
    .join(", ");

/** `rules` are CSS texts such as ".mtk5 { color: rgb(206, 145, 120); }". */
export function editorColours(rules: string[]): string {
  const lines: string[] = [];
  for (const rule of rules) {
    const match = rule.match(/^\.(mtk\d+)\s*\{\s*color:\s*rgb\((\d+), (\d+), (\d+)\)/);
    if (!match) continue;
    const [, name, r, g, b] = match;
    const token = tokenFor[`${r},${g},${b}`];
    if (token) {
      lines.push(`${selector(name)} { color: var(--bado-code-${token}); }`);
    }
  }
  return lines.join("\n");
}
