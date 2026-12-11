import assert from "node:assert/strict";
import { test } from "node:test";
import { editorColours } from "./editor-colours.ts";

test("known editor colours map to code tokens; others are left alone", () => {
  const css = editorColours([
    ".mtk5 { color: rgb(206, 145, 120); }",
    ".mtk99 { color: rgb(1, 2, 3); }",
    ".monaco-editor .selected-text { background-color: rgb(0, 0, 0); }",
  ]);
  assert.equal(
    css,
    'html[data-bado][data-bado-theme="dark"] .monaco-editor.vs-dark .mtk5, ' +
      'html[data-bado][data-bado-theme="light"] .monaco-editor.vs .mtk5 ' +
      "{ color: var(--bado-code-string); }",
  );
});
