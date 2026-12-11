import assert from "node:assert/strict";
import { test } from "node:test";
import { themeOf } from "./theme.ts";

test("tells light and dark backgrounds apart", () => {
  assert.equal(themeOf(" rgba(255, 255, 255, 1)"), "light");
  assert.equal(themeOf("rgb(32, 31, 30)"), "dark");
  assert.equal(themeOf("#fff"), "light");
  assert.equal(themeOf("#1b1a19"), "dark");
  assert.equal(themeOf(""), "light");
  assert.equal(themeOf("rgba(0, 0, 0, 0)"), "light");
});
