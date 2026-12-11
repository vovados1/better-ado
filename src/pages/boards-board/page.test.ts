import assert from "node:assert/strict";
import { test } from "node:test";
import { findPage } from "../../core/router.ts";
import page from "./page.ts";

test("boards-board matches its own URLs, on both host styles", () => {
  for (const base of [
    "https://dev.azure.com/org/My%20Project/",
    "https://org.visualstudio.com/P/",
  ]) {
    for (const path of ["_boards/board", "_boards/board/t/My%20Team/Stories"]) {
      assert.ok(findPage([page], base + path), base + path);
    }
    for (const path of ["_boards/boards", "_backlogs/backlog/Team/Stories", "_workitems"]) {
      assert.equal(findPage([page], base + path), undefined, base + path);
    }
  }
});
