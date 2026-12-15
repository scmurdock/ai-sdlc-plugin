import assert from "node:assert/strict";
import { test } from "node:test";
import { keyFromRemote, usableKey } from "./project-key.mjs";

test("a GitHub remote becomes owner/repo", () => {
  assert.equal(keyFromRemote("git@github.com:scmurdock/ai-sdlc-plugin.git"), "scmurdock/ai-sdlc-plugin");
  assert.equal(keyFromRemote("https://github.com/scmurdock/ai-coaching-lms.git"), "scmurdock/ai-coaching-lms");
});

test("another host keeps the host and the path", () => {
  assert.equal(keyFromRemote("https://gitlab.com/team/course.git"), "gitlab.com/team/course");
});

test("a key with spaces or no text is rejected", () => {
  assert.equal(usableKey("  "), null);
  assert.equal(usableKey("two words"), null);
  assert.equal(usableKey("scmurdock/ai-sdlc-plugin"), "scmurdock/ai-sdlc-plugin");
});
