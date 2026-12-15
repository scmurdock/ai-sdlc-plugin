/** Production LMS. Used when the plugin option is empty. */
export const DEFAULT_LMS_URL = "https://ai-coaching-lms-zeta.vercel.app";

/** Trim a configured LMS address and drop a trailing slash. */
export function lmsBaseUrl(value = process.env.CLAUDE_PLUGIN_OPTION_LMS_URL) {
  const raw = (value ?? "").trim() || DEFAULT_LMS_URL;
  return raw.replace(/\/+$/, "");
}

/** The plugin token, or an empty string when the engineer has not saved one. */
export function pluginToken(value = process.env.CLAUDE_PLUGIN_OPTION_TOKEN) {
  return (value ?? "").trim();
}

/**
 * POST JSON to an LMS hook route. The body is only the fields the route
 * documents. A failure is returned; the hook still exits successfully so a
 * down LMS does not block the engineer's prompt.
 */
export async function postLms(path, body, { timeoutMs }) {
  const token = pluginToken();
  if (!token) {
    return { ok: false, reason: "missing-token" };
  }
  const response = await fetch(`${lmsBaseUrl()}${path}`, {
    method: "POST",
    headers: {
      authorization: `Bearer ${token}`,
      "content-type": "application/json",
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(timeoutMs),
  });
  return { ok: response.ok, status: response.status };
}
