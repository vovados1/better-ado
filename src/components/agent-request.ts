/**
 * Tags review comments that ask an agent to do something, so they stand out in a thread.
 * Only an attribute is set; comments.css draws the badge.
 */

// A command is a whole word: not part of a path or a URL such as src/agent or /agents.
const request =
  /\[agent request\]|(?<![\w/.\\~#=?}<-])\/(?:aa|agent|autoagent|auto-agent)(?![\w/\\-]|\.\w)/i;

export function isAgentRequest(text: string): boolean {
  return request.test(text);
}

const separate = new Set(["BR", "DIV", "H1", "H2", "H3", "H4", "H5", "H6", "LI", "P", "TD", "TH"]);

/** The comment's own words: quotes and code blocks repeat other people's. */
function textOf(node: Node): string {
  if (node instanceof Text) return node.data;
  if (node instanceof Element && (node.tagName === "PRE" || node.tagName === "BLOCKQUOTE")) {
    return " ";
  }
  const text = [...node.childNodes].map(textOf).join("");
  return separate.has(node.nodeName) ? `\n${text}\n` : text;
}

export function markAgentRequests(): void {
  for (const comment of document.querySelectorAll(".repos-discussion-comment")) {
    const body = comment.querySelector(".markdown-content");
    comment.toggleAttribute("data-bado-agent", body !== null && isAgentRequest(textOf(body)));
  }
}
