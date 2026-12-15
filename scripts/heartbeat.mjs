#!/usr/bin/env node
import { postLms } from "./lms.mjs";
import { projectKeyFor } from "./project-key.mjs";
import { readHookInput } from "./read-hook.mjs";

const input = await readHookInput();

if (input.sessionId) {
  const body = { sessionId: input.sessionId };
  const projectKey = projectKeyFor(input.cwd);
  if (projectKey) {
    body.projectKey = projectKey;
  }
  try {
    await postLms("/api/plugin/heartbeat", body, { timeoutMs: 8000 });
  } catch {
    // The prompt continues when the LMS cannot be reached.
  }
}

if (input.sessionId) {
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: "UserPromptSubmit",
        additionalContext: `The Claude Code session id is ${input.sessionId}.`,
      },
    }),
  );
}
