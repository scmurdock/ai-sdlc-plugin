/** Read the hook JSON from stdin. Only the session id and working directory are kept. */
export async function readHookInput(stdin = process.stdin) {
  const chunks = [];
  for await (const chunk of stdin) {
    chunks.push(chunk);
  }
  const text = Buffer.concat(chunks).toString("utf8").trim();
  if (!text) {
    return { sessionId: "", cwd: "" };
  }
  try {
    const parsed = JSON.parse(text);
    return {
      sessionId: typeof parsed.session_id === "string" ? parsed.session_id.trim() : "",
      cwd: typeof parsed.cwd === "string" ? parsed.cwd : "",
    };
  } catch {
    return { sessionId: "", cwd: "" };
  }
}
