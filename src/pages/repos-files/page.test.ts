import assert from "node:assert/strict";
import { test } from "node:test";
import { findPage } from "../../core/router.ts";
import page from "./page.ts";

test("repos-files matches its own URLs, on both host styles", () => {
  for (const base of [
    "https://dev.azure.com/org/My%20Project/",
    "https://org.visualstudio.com/P/",
  ]) {
    for (const path of ["_git/app", "_git/app?path=%2Fa.ts&_a=history"]) {
      assert.ok(findPage([page], base + path), base + path);
    }
    for (const path of ["_git/app/commits", "_boards/board", ""]) {
      assert.equal(findPage([page], base + path), undefined, base + path);
    }
  }
});
