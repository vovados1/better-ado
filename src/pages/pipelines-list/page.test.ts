import assert from "node:assert/strict";
import { test } from "node:test";
import { findPage } from "../../core/router.ts";
import page from "./page.ts";

test("pipelines-list matches the list tabs, on both host styles", () => {
  for (const base of [
    "https://dev.azure.com/org/My%20Project/",
    "https://org.visualstudio.com/P/",
  ]) {
    for (const path of [
      "_build",
      "_build?view=folders",
      "_build?view=runs",
      "_build?definitionScope=%5CFolder",
    ]) {
      assert.ok(findPage([page], base + path), base + path);
    }
    for (const path of [
      "_build?definitionId=1",
      "_build/results?buildId=1",
      "_release",
      "_environments",
      "_library",
    ]) {
      assert.equal(findPage([page], base + path), undefined, base + path);
    }
  }
});
