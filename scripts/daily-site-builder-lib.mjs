import { spawnSync } from "node:child_process";

export const MAX_PATCH_BYTES = 16_000;
export const MAX_CHANGED_LINES = 160;

function run(command, args, input) {
  const result = spawnSync(command, args, { encoding: "utf8", input, maxBuffer: 2 * 1024 * 1024 });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`${command} ${args.join(" ")} failed: ${result.stderr.trim()}`);
  return result.stdout;
}

function addedLines(patch) {
  return patch.split("\n").filter(line => line.startsWith("+") && !line.startsWith("+++")).map(line => line.slice(1));
}

export function inspectPatch(patch, originalHtml) {
  if (Buffer.byteLength(patch, "utf8") > MAX_PATCH_BYTES) {
    throw new Error("Patch is too large.");
  }
  const fileHeaders = [...patch.matchAll(/^diff --git a\/(.+?) b\/(.+?)$/gm)];
  if (fileHeaders.length !== 1 || fileHeaders[0][1] !== "index.html" || fileHeaders[0][2] !== "index.html") {
    throw new Error("Patch must modify index.html only.");
  }
  if (/^(?:new file mode|deleted file mode|rename from|rename to|copy from|copy to|GIT binary patch)/m.test(patch)) {
    throw new Error("Patch contains an unsupported file operation.");
  }

  const additions = addedLines(patch);
  const forbidden = [
    /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
    /\b(?:gh[pousr]_[A-Za-z0-9_]{20,}|github_pat_[A-Za-z0-9_]{20,}|sk-ant-[A-Za-z0-9_-]{20,}|sk-[A-Za-z0-9_-]{20,}|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{30,})\b/,
    /\b(?:eval\s*\(|new\s+Function\b|document\.write\s*\(|navigator\.sendBeacon\s*\(|new\s+WebSocket\b|new\s+EventSource\b|new\s+XMLHttpRequest\b)/i,
  ];
  if (additions.some(line => forbidden.some(pattern => pattern.test(line)))) {
    throw new Error("Patch contains a credential pattern or a blocked dynamic-code/network API.");
  }

  const existingHosts = new Set(
    [...originalHtml.matchAll(/(?:https?:)?\/\/([a-z0-9.-]+)/gi)].map(match => match[1].toLowerCase()),
  );
  const addedHosts = additions.flatMap(line =>
    [...line.matchAll(/(?:https?:)?\/\/([a-z0-9.-]+)/gi)].map(match => match[1].toLowerCase()),
  );
  if (addedHosts.some(host => !existingHosts.has(host))) {
    throw new Error("Patch introduces a new external host.");
  }

  const stats = run("git", ["apply", "--numstat"], patch).trim().split("\n");
  if (!stats[0]) throw new Error("Patch is empty.");
  const [added, removed, path] = stats[0].split("\t");
  if (path !== "index.html" || stats.length !== 1) throw new Error("Patch changes an unexpected path.");
  if (Number(added) + Number(removed) > MAX_CHANGED_LINES) {
    throw new Error(`Patch exceeds the ${MAX_CHANGED_LINES}-line change limit.`);
  }
  return { added: Number(added), removed: Number(removed) };
}
