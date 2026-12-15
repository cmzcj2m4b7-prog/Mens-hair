import test from "node:test";
import assert from "node:assert/strict";
import { inspectPatch } from "./daily-site-builder-lib.mjs";

const smallPatch = `diff --git a/index.html b/index.html
index 1111111..2222222 100644
--- a/index.html
+++ b/index.html
@@ -1 +1,2 @@
 <main>
+<p>New useful section</p>
 </main>
`;

test("accepts a small patch limited to index.html", () => {
  assert.deepEqual(inspectPatch(smallPatch, "<main>\n</main>"), { added: 1, removed: 0 });
});

test("rejects patches that modify other files", () => {
  const patch = smallPatch.replaceAll("index.html", "README.md");
  assert.throws(() => inspectPatch(patch, ""), /index\.html only/);
});

test("rejects newly introduced external hosts", () => {
  const patch = smallPatch.replace("+<p>New useful section</p>", "+<img src=\"https://example.invalid/a.png\">");
  assert.throws(() => inspectPatch(patch, "<main>\n</main>"), /new external host/);
});

test("rejects credential-like additions and dynamic code", () => {
  const fakeToken = `ghp_${"abcdefghijklmnopqrstuvwxyz0123456789"}`;
  const secretPatch = smallPatch.replace("+<p>New useful section</p>", `+const key = '${fakeToken}';`);
  assert.throws(() => inspectPatch(secretPatch, "<main>\n</main>"), /credential pattern/);
  const dynamicPatch = smallPatch.replace("+<p>New useful section</p>", "+eval(userInput)");
  assert.throws(() => inspectPatch(dynamicPatch, "<main>\n</main>"), /credential pattern/);
});

test("rejects oversized patches", () => {
  const longAddition = `+${"x".repeat(17_000)}`;
  assert.throws(() => inspectPatch(smallPatch.replace("+<p>New useful section</p>", longAddition), "<main>\n</main>"), /too large/);
});

test("rejects patches that exceed the changed-line limit", () => {
  const lines = Array.from({ length: 161 }, (_, index) => `+<p>${index}</p>`).join("\n");
  const patch = smallPatch
    .replace("@@ -1 +1,2 @@", `@@ -1 +1,${lines.split("\n").length + 1} @@`)
    .replace("+<p>New useful section</p>", lines);
  assert.throws(() => inspectPatch(patch, "<main>\n</main>"), /160-line change limit/);
});
