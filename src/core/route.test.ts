import assert from "node:assert/strict";
import { test } from "node:test";
import { parseRoute } from "./route.ts";

test("parses both host styles the same way", () => {
  for (const href of [
    "https://dev.azure.com/acme/My%20Project/_git/web",
    "https://acme.visualstudio.com/My%20Project/_git/web",
    "https://acme.visualstudio.com/DefaultCollection/My%20Project/_git/web",
  ]) {
    const route = parseRoute(href);
    assert.equal(route?.org, "acme");
    assert.equal(route?.project, "My Project");
    assert.deepEqual(route?.rest, ["_git", "web"]);
  }
});

test("organisation pages have no project", () => {
  assert.equal(parseRoute("https://dev.azure.com/acme/_settings/")?.project, null);
  assert.equal(parseRoute("https://dev.azure.com/acme")?.project, null);
});

test("keeps a segment it cannot decode", () => {
  assert.deepEqual(parseRoute("https://dev.azure.com/acme/web/%E9")?.rest, ["%E9"]);
});

test("ignores other hosts", () => {
  assert.equal(parseRoute("https://example.com/acme/project"), null);
  assert.equal(parseRoute("https://code.visualstudio.com/docs"), null);
  assert.equal(parseRoute("https://marketplace.visualstudio.com/items"), null);
});
