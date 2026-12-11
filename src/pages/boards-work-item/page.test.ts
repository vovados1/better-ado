import assert from "node:assert/strict";
import { test } from "node:test";
import { findPage } from "../../core/router.ts";
import page from "./page.ts";

test("boards-work-item matches its own URLs, on both host styles", () => {
  for (const base of [
    "https://dev.azure.com/org/My%20Project/",
    "https://org.visualstudio.com/P/",
  ]) {
    for (const path of ["_workitems/edit/1", "_workitems/create/Bug"]) {
      assert.ok(findPage([page], base + path), base + path);
    }
    for (const path of ["_workitems", "_workitems/recentlyupdated", "_boards/board/t/T/Stories"]) {
      assert.equal(findPage([page], base + path), undefined, base + path);
    }
  }
});
