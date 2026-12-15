import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
const searchSource = html.match(
  /const norm=.*;\nconst searchByKey=.*;/
)?.[0];
assert.ok(searchSource, "catalog search helper should exist in index.html");
const { searchByKey } = vm.runInNewContext(
  `${searchSource}; ({ searchByKey })`
);

test("catalog search normalizes case and whitespace", () => {
  const items = [
    { id: "clay", _k: "matteclaynoirlabstronghold" },
    { id: "oil", _k: "lighthairoilcharcoal" }
  ];

  assert.deepEqual(
    Array.from(searchByKey(items, " NOIR   LAB "), item => item.id),
    ["clay"]
  );
  assert.deepEqual(Array.from(searchByKey(items, "not found")), []);
  assert.strictEqual(searchByKey(items, "  "), items);
});

test("product and magazine pages expose search and empty-state recovery", () => {
  assert.match(html, /id="productQ"/);
  assert.match(html, /id="magQ"/);
  assert.match(html, /searchByKey\(all,state\.productQ\)/);
  assert.match(html, /searchByKey\(scoped,state\.magQ\)/);
  assert.match(html, /data-product-reset/);
  assert.match(html, /data-mag-reset/);
  assert.match(html, /#results'\)\.addEventListener\('click'/);
});
