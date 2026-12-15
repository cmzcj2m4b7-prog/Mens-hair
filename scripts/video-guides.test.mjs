import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");

test("the three user-provided YouTube videos are embedded and linked to their originals", () => {
  const videoIds = Array.from(
    html.matchAll(/videoId:'([A-Za-z0-9_-]+)'/g),
    match => match[1]
  );
  assert.deepEqual(videoIds, ["Qh6FK_GThNw", "js12IqzvFG4", "wcEDoXE19eg"]);
  assert.match(html, /youtube-nocookie\.com\/embed\/\$\{esc\(g\.videoId\)\}/);
  assert.match(html, /href="\$\{esc\(g\.url\)\}" target="_blank" rel="noopener noreferrer"/);
});

test("video guides appear in magazine and global search with safety context", () => {
  assert.match(html, /state\.magCat==='전체'\|\|state\.magCat==='가이드'\?VIDEO_GUIDES:\[\]/);
  assert.match(html, /videos:f\(VIDEO_GUIDES\)/);
  assert.match(html, /r\.videos\.map\(videoGuideCard\)/);
  assert.match(html, /알레르기 패치 테스트/);
  assert.match(html, /제품 설명서를 우선하세요/);
  assert.match(html, /전문가에게 맡기세요/);
});
