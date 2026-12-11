import assert from "node:assert/strict";
import { test } from "node:test";
import { type Open, supports, tokenize } from "./highlight.ts";

/** "kind:text" for each token, which reads better than offsets. */
const colour = (line: string, file: string, open: Open = null) =>
  tokenize(line, file, open).tokens.map((t) => `${t.kind}:${line.slice(t.start, t.end)}`);

test("C#: keywords, types, calls, strings and comments", () => {
  assert.deepEqual(colour('var total = Add(1, "two"); // sum', "a.cs"), [
    "keyword:var",
    "function:Add",
    "number:1",
    'string:"two"',
    "comment:// sum",
  ]);
  assert.deepEqual(colour("public Task<Widget> Get()", "a.cs"), [
    "keyword:public",
    "type:Task",
    "type:Widget",
    "function:Get",
  ]);
});

test("a keyword before a bracket is a keyword, not a call", () => {
  assert.deepEqual(colour("if (ready) {", "a.ts"), ["keyword:if"]);
});

test("rules never start inside a word", () => {
  assert.deepEqual(colour("const getUser2 = utf8", "a.ts"), ["keyword:const"]);
});

test("comments and strings stay open across lines", () => {
  const first = tokenize("a /* start", "a.ts");
  assert.deepEqual(first.open, { close: "*/", kind: "comment" });
  const second = tokenize("end */ return", "a.ts", first.open);
  assert.equal(second.open, null);
  assert.deepEqual(colour("end */ return", "a.ts", first.open), [
    "comment:end */",
    "keyword:return",
  ]);
  assert.deepEqual(tokenize('x = """', "a.py").open, { close: '"""', kind: "string" });
});

test("a comment line whose start is outside the hunk is still a comment", () => {
  assert.deepEqual(colour("   * Returns the total.", "a.ts"), ["comment:   * Returns the total."]);
  assert.deepEqual(colour("a * b", "a.ts"), []);
});

test("regex literals, apostrophes and lifetimes do not leak into what follows", () => {
  assert.equal(tokenize("const re = /\\/*$/;", "a.ts").open, null);
  assert.deepEqual(colour("split(/'/g)", "a.js"), ["function:split", "string:/'/g"]);
  assert.deepEqual(colour("a / b / c", "a.ts"), []);
  assert.deepEqual(colour("fn get<'a>(x: &'a str)", "a.rs"), ["keyword:fn"]);
  assert.deepEqual(colour("<p>Don't stop, it's fine</p>", "a.html"), [
    "tag:<p",
    "tag:>",
    "tag:</p",
    "tag:>",
  ]);
});

test("a leading * is a comment only where block comments are written that way", () => {
  assert.deepEqual(colour("* { margin: 0; }", "a.css"), ["property:margin", "number:0"]);
  assert.deepEqual(colour("    * factor;", "a.ts"), []);
});

test("spread, negation and decorators keep their colours", () => {
  assert.deepEqual(colour("[...new Set()]", "a.ts"), ["keyword:new", "function:Set"]);
  assert.deepEqual(colour("!this.ready", "a.ts"), ["keyword:this"]);
  assert.deepEqual(colour("@Component({", "a.ts"), ["function:Component"]);
});

test("CSS hex colours and selectors", () => {
  assert.deepEqual(colour("  color: #fff;", "a.css"), ["property:color", "number:#fff"]);
  assert.deepEqual(colour("a:hover {", "a.css"), []);
});

test("very long lines are left plain, quickly, and keep the open comment", () => {
  const open: Open = { close: "-->", kind: "comment" };
  assert.deepEqual(tokenize("1".repeat(100_000), "a.html", open), { tokens: [], open });
});

test("keys in JSON and config files", () => {
  assert.deepEqual(colour('  "name": "x", "on": true', "a.json"), [
    'property:"name"',
    'string:"x"',
    'property:"on"',
    "keyword:true",
  ]);
  assert.deepEqual(colour("  - on: push # trigger", "ci.yml"), [
    "property:on",
    "comment:# trigger",
  ]);
  assert.deepEqual(colour("url: http://host/#anchor", "a.yaml"), ["property:url"]);
});

test("languages are chosen by file name; unknown files stay plain", () => {
  for (const file of ["Dockerfile", ".env.local", ".editorconfig", "a.test.TS", "App.csproj"]) {
    assert.ok(supports(file), file);
  }
  assert.equal(supports("notes.xyz"), false);
  assert.deepEqual(colour("if true", "notes.xyz"), []);
});

test("tokens never overlap, and any line ends", () => {
  const line = '<a href="/x"> {{ `y` }} /* \'z\' */ @"c:\\" $v # -- 0x1F';
  for (const file of ["a.cs", "a.ts", "a.html", "a.sql", "a.sh", "a.css", "a.md", "a.yml"]) {
    let end = 0;
    for (const token of tokenize(line, file).tokens) {
      assert.ok(token.start >= end && token.end > token.start, file);
      end = token.end;
    }
  }
});
