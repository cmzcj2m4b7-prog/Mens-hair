import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
const mappingSource = html.match(
  /const mapSalon=.*;\nconst isApprovedSalon=.*;\nconst approvedSalons=.*;/
)?.[0];
assert.ok(mappingSource, "salon approval mapping and helpers should exist in index.html");
const { mapSalon, approvedSalons } = vm.runInNewContext(
  `${mappingSource}; ({ mapSalon, approvedSalons })`
);

test("only explicitly approved salons pass the public visibility filter", () => {
  const salons = ["approved", "pending", "rejected", undefined].map((status, index) =>
    mapSalon({ id: String(index), approval_status: status })
  );

  assert.deepEqual(
    Array.from(approvedSalons(salons), salon => salon.id),
    ["0"]
  );
  assert.deepEqual(Array.from(approvedSalons(null)), []);
});

test("sample fallback contains no salons and all public paths filter approval status", () => {
  assert.match(html, /const SALONS=\[\];/);
  assert.match(html, /salons:async\(\)=>approvedSalons\(/);
  assert.match(html, /salon:async id=>approvedSalons\(/);
  assert.match(html, /salons:f\(approvedSalons\(D\.SALONS\)\)/);
});

test("home and salon empty states use the approved-salon message", () => {
  assert.match(
    html,
    /현재 등록된 미용실이 없습니다\. 새로운 미용실이 등록되면 이곳에서 확인할 수 있습니다\./
  );
  assert.match(html, /fs\.length\?grid\(/);
  assert.match(html, /salons\.length\?`<div class="empty">/);
});
