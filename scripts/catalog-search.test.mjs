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

test("product catalog stays empty until real items are offered", () => {
  assert.match(html, /const PRODUCTS=\[\];/);
  assert.match(html, /products:async\(\)=>\[\]/);
  assert.doesNotMatch(html, /rest\('products'/);
  assert.match(html, /현재 판매 중인 제품이 없습니다\./);
  assert.match(html, /상품 판매가 준비되기 전까지 가격이나 구매 정보를 표시하지 않습니다\./);
  assert.doesNotMatch(html, /id="productQ"|id="sort"|NOIR LAB|IVORY STUDIO/);
});

test("magazine pages expose search and empty-state recovery", () => {
  assert.match(html, /id="magQ"/);
  assert.match(html, /searchByKey\(scoped,state\.magQ\)/);
  assert.match(html, /data-mag-reset/);
  assert.match(html, /#results'\)\.addEventListener\('click'/);
});
