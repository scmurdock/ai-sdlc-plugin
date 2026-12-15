#!/usr/bin/env node
import { postLms } from "./lms.mjs";
import { readHookInput } from "./read-hook.mjs";

const input = await readHookInput();
if (!input.sessionId) {
  process.exit(0);
}

try {
  await postLms("/api/plugin/session-end", { sessionId: input.sessionId }, { timeoutMs: 1200 });
} catch {
  // Session end cannot block, and Claude Code allows this hook about 1.5 seconds.
}
