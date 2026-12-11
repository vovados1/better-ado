import assert from "node:assert/strict";
import { test } from "node:test";
import { isAgentRequest } from "./agent-request.ts";

test("agent markers are found as whole words, in any case", () => {
  for (const text of [
    "[Agent request]: please move this",
    "[agent REQUEST] rename",
    "/agent fix the test",
    "Please do this /aa",
    "/AutoAgent",
    "/auto-agent: tidy up",
    "First line\n/agent.",
    "(/agent)",
  ]) {
    assert.ok(isAgentRequest(text), text);
  }
});

test("paths, URLs and longer words are not markers", () => {
  for (const text of [
    "src/agent/run.ts",
    "see /agents",
    "/agent-config is stale",
    "https://example.com/agent",
    "/agent.json",
    "the agent request failed",
    "/aaa",
    "~/agent",
    "$" + "{HOME}/agent",
    "https://example.com/#/agent",
    "https://example.com/?next=/agent",
    "</agent>",
    "",
  ]) {
    assert.equal(isAgentRequest(text), false, text);
  }
});
