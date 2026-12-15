import assert from "node:assert/strict";
import { createServer } from "node:http";
import { spawn } from "node:child_process";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

function runHook(script, input, env) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [join(root, "scripts", script)], {
      env: { ...process.env, ...env },
      stdio: ["pipe", "pipe", "pipe"],
    });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk) => {
      stdout += chunk;
    });
    child.stderr.on("data", (chunk) => {
      stderr += chunk;
    });
    child.on("error", reject);
    child.on("close", (code) => resolve({ code, stdout, stderr }));
    child.stdin.end(JSON.stringify(input));
  });
}

test("a heartbeat sends the session id and project key, and nothing from the prompt", async () => {
  const received = [];
  const server = createServer((request, response) => {
    const chunks = [];
    request.on("data", (chunk) => chunks.push(chunk));
    request.on("end", () => {
      received.push({
        url: request.url,
        authorization: request.headers.authorization,
        body: JSON.parse(Buffer.concat(chunks).toString("utf8")),
      });
      response.writeHead(200, { "content-type": "application/json" });
      response.end(JSON.stringify({ recorded: "project" }));
    });
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();

  const result = await runHook(
    "heartbeat.mjs",
    {
      session_id: "claude-session-1",
      cwd: root,
      prompt: "do not send this prompt or src/secret.ts",
      hook_event_name: "UserPromptSubmit",
    },
    {
      CLAUDE_PLUGIN_OPTION_LMS_URL: `http://127.0.0.1:${port}`,
      CLAUDE_PLUGIN_OPTION_TOKEN: "lms_test_token",
    },
  );
  server.close();

  assert.equal(result.code, 0);
  assert.equal(received.length, 1);
  assert.equal(received[0].url, "/api/plugin/heartbeat");
  assert.equal(received[0].authorization, "Bearer lms_test_token");
  assert.deepEqual(Object.keys(received[0].body).sort(), ["projectKey", "sessionId"]);
  assert.equal(received[0].body.sessionId, "claude-session-1");
  assert.equal(typeof received[0].body.projectKey, "string");
  assert.equal(JSON.stringify(received[0].body).includes("do not send"), false);
  assert.equal(JSON.stringify(received[0].body).includes("secret"), false);
  const context = JSON.parse(result.stdout);
  assert.match(context.hookSpecificOutput.additionalContext, /claude-session-1/);
});

test("session end sends only the session id", async () => {
  const received = [];
  const server = createServer((request, response) => {
    const chunks = [];
    request.on("data", (chunk) => chunks.push(chunk));
    request.on("end", () => {
      received.push(JSON.parse(Buffer.concat(chunks).toString("utf8")));
      response.writeHead(200, { "content-type": "application/json" });
      response.end(JSON.stringify({ closed: true }));
    });
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();

  const result = await runHook(
    "session-end.mjs",
    { session_id: "claude-session-1", cwd: root, reason: "other" },
    {
      CLAUDE_PLUGIN_OPTION_LMS_URL: `http://127.0.0.1:${port}`,
      CLAUDE_PLUGIN_OPTION_TOKEN: "lms_test_token",
    },
  );
  server.close();

  assert.equal(result.code, 0);
  assert.deepEqual(received, [{ sessionId: "claude-session-1" }]);
});
