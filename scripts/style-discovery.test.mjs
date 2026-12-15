import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
const migration = await readFile(
  new URL("../supabase/migrations/20261215000006_style_discovery.sql", import.meta.url),
  "utf8"
);

test("style filters combine category, length, care, tags, hair type, and text", () => {
  const source = html.match(
    /const norm=.*;\nconst searchByKey=.*;\nconst normalizeStyleQuery=[\s\S]*?\nconst filterStyles=[\s\S]*?\nconst key=/
  )?.[0]?.replace(/\nconst key=$/, "");
  assert.ok(source, "filter helper should exist in the inline application code");
  const { filterStyles, similarStyles } = vm.runInNewContext(`${source}; ({ filterStyles, similarStyles })`);
  const styles = [
    { id: "ivy", cat: "컷", length: "숏", care: "쉬움", tags: ["단정"], hairTypes: ["직모"], _k: "아이비 직모 숏 단정 쉬움" },
    { id: "leaf", cat: "컷", length: "미디엄", care: "보통", tags: ["내추럴"], hairTypes: [], _k: "리프 내추럴 미디엄" },
    { id: "perm", cat: "펌", length: "숏", care: "쉬움", tags: ["펌"], hairTypes: ["곱슬모"], _k: "다운펌 곱슬모 숏 쉬움" },
    { id: "parting", cat: "펌", length: "미디엄", care: "보통", tags: ["펌", "내추럴"], hairTypes: [], _k: "가르마펌 내추럴 내추럴펌" }
  ];

  assert.deepEqual(
    Array.from(filterStyles(styles, {
      category: "컷", length: "숏", care: "쉬움", tag: "단정", hair: "직모", query: "직모"
    }), style => style.id),
    ["ivy"]
  );
  assert.deepEqual(
    Array.from(filterStyles(styles, {
      category: "전체", length: "전체", care: "전체", tag: "전체", hair: "전체", query: "미디엄"
    }), style => style.id),
    ["leaf"]
  );
  assert.deepEqual(
    Array.from(filterStyles(styles, {
      category: "전체", length: "전체", care: "전체", tag: "전체", hair: "전체", query: "손질이 쉬운 머리"
    }), style => style.id),
    ["ivy", "perm"]
  );
  assert.deepEqual(
    Array.from(filterStyles(styles, {
      category: "전체", length: "전체", care: "전체", tag: "전체", hair: "전체", query: "직모에 어울리는 스타일"
    }), style => style.id),
    ["ivy"]
  );
  assert.deepEqual(
    Array.from(filterStyles(styles, {
      category: "전체", length: "전체", care: "전체", tag: "전체", hair: "전체", query: "자연스러운 펌"
    }), style => style.id),
    ["parting"]
  );
  assert.equal(similarStyles(styles[3], styles)[0].id, "perm");
});

test("saved style storage accepts only unique safe style IDs", () => {
  const source = html.match(/const parseStoredIds=raw=>\{[\s\S]*?\n\};/)?.[0];
  assert.ok(source, "stored ID parser should exist");
  const { parseStoredIds } = vm.runInNewContext(`${source}; ({ parseStoredIds })`);

  assert.deepEqual(
    Array.from(parseStoredIds(JSON.stringify(["ivy-league", "ivy-league", "../../x", 4]))),
    ["ivy-league"]
  );
  assert.equal(parseStoredIds("{invalid"), null);
  assert.equal(parseStoredIds(JSON.stringify({ style: "ivy-league" })), null);
});

test("guest MY PAGE and stylist request card work without public login", () => {
  assert.match(html, /'my','MY PAGE','저장한 스타일'/);
  assert.match(html, /const STORAGE_KEYS=.*favorite-styles/);
  assert.match(html, /mens-hair:recent-styles/);
  assert.match(html, /data-share-style=/);
  assert.match(html, /data-print-style=/);
  assert.match(html, /navigator\.share/);
  assert.match(html, /#printStyleCard/);
  assert.doesNotMatch(html, /viewConsult|bindConsult|functions\/v1\/ai-consult|<h1>AI STUDIO<\/h1>/);
});

test("style schema supports optional verified hair-type tags and photo angles", () => {
  assert.match(migration, /add column if not exists hair_types text\[\]/);
  assert.match(migration, /add column if not exists images jsonb/);
  assert.match(migration, /jsonb_typeof\(images\) = 'array'/);
  assert.match(migration, /array_append\(tags, '내추럴'\)/);
  assert.match(html, /angle==='front'/);
  assert.match(html, /side:'측면'/);
  assert.match(html, /back:'후면'/);
  assert.match(html, /실제 사진 준비 중/);
});
