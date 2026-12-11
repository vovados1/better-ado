import assert from "node:assert/strict";
import { test } from "node:test";
import { problemsIn, selectorsIn } from "./scope.ts";

test("finds selectors inside group rules but not keyframe steps", () => {
  const css = `
    /* a { } */
    @media (min-width: 1px) { a:is(.b, .c), d { color: red; } }
    @keyframes x { from { opacity: 0; } }
  `;
  assert.deepEqual(selectorsIn(css), ["a:is(.b, .c)", "d"]);
});

test("braces inside strings do not hide later rules", () => {
  assert.deepEqual(selectorsIn('a::after { content: "{"; } b { margin: 0; }'), ["a::after", "b"]);
});

test("a page may only style itself", () => {
  const own = 'html[data-bado-page="boards"] .x { color: var(--bado-text); }';
  assert.deepEqual(problemsIn("pages/boards/page.css", own), []);
  assert.equal(problemsIn("pages/other/page.css", own).length, 1);
});

test("shared layers need the root attribute", () => {
  assert.equal(problemsIn("components/a.css", ".bolt-button { margin: 0 }").length, 1);
  assert.deepEqual(problemsIn("components/a.css", "html[data-bado] .x { margin: 0 }"), []);
});

test("literal colours belong in tokens.css", () => {
  const css = "html[data-bado] { --a: #fff; }";
  assert.deepEqual(problemsIn("core/tokens.css", css), []);
  assert.equal(problemsIn("core/other.css", css).length, 1);
});

test("the work item page may also style its form wherever it opens", () => {
  const form = "html[data-bado] .work-item-form-page { margin: 0 }";
  assert.deepEqual(problemsIn("pages/boards-work-item/page.css", form), []);
  assert.equal(problemsIn("pages/other/page.css", form).length, 1);
  for (const selector of [
    "html[data-bado] .bolt-button",
    "html[data-bado] .work-item-form-pages",
    "html[data-bado] .work-item-form-page ~ .bolt-button",
    "html[data-bado] .work-item-form-page + .bolt-button",
  ]) {
    assert.equal(
      problemsIn("pages/boards-work-item/page.css", `${selector} { margin: 0 }`).length,
      1,
    );
  }
});
