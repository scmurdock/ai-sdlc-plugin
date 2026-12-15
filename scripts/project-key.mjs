import { execFileSync } from "node:child_process";
import { basename } from "node:path";

const MAX_PROJECT_KEY_LENGTH = 200;

/** A key the LMS will accept: non-empty, no spaces, at most 200 characters. */
export function usableKey(value) {
  const key = value.trim();
  if (!key || key.length > MAX_PROJECT_KEY_LENGTH || /\s/.test(key)) {
    return null;
  }
  return key;
}

/**
 * Turn a git remote into the key an engineer registers.
 * A GitHub remote becomes owner/repo. Any other host becomes host/path,
 * without credentials or a trailing .git.
 */
export function keyFromRemote(remote) {
  const raw = remote.trim();
  if (!raw) {
    return null;
  }
  let urlText = raw;
  const ssh = /^git@([^:]+):(.+)$/.exec(raw);
  if (ssh) {
    urlText = `https://${ssh[1]}/${ssh[2]}`;
  }
  try {
    const url = new URL(urlText);
    const path = url.pathname.replace(/^\/+/, "").replace(/\.git$/i, "").replace(/\/+$/, "");
    if (!path) {
      return null;
    }
    if (url.hostname === "github.com") {
      return usableKey(path);
    }
    return usableKey(`${url.hostname}/${path}`);
  } catch {
    return usableKey(raw.replace(/\.git$/i, ""));
  }
}

function gitRemote(cwd) {
  const attempts = [
    ["-C", cwd, "remote", "get-url", "origin"],
    ["-C", cwd, "remote"],
  ];
  for (const args of attempts) {
    try {
      const output = execFileSync("git", args, {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"],
        timeout: 1000,
      }).trim();
      if (args[2] === "remote") {
        const name = output.split("\n").map((line) => line.trim()).find(Boolean);
        if (!name) {
          return "";
        }
        return execFileSync("git", ["-C", cwd, "remote", "get-url", name], {
          encoding: "utf8",
          stdio: ["ignore", "pipe", "ignore"],
          timeout: 1000,
        }).trim();
      }
      return output;
    } catch {
      // Try the next form. A directory with no git remote falls through.
    }
  }
  return "";
}

/**
 * The project key for a working directory: the git remote when the tree has
 * one, otherwise the directory name. Null when the value cannot be a key.
 */
export function projectKeyFor(cwd) {
  if (!cwd) {
    return null;
  }
  const remote = gitRemote(cwd);
  if (remote) {
    return keyFromRemote(remote);
  }
  return usableKey(basename(cwd));
}
