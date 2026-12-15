import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");

test("mobile menu opens with aligned categories, feature cards, and a close state", () => {
  const header = html.match(/<header class="hdr">([\s\S]*?)<\/header>/)?.[1] ?? "";
  assert.match(header, /id="menuBtn"[\s\S]*?<a class="logo"/);
  assert.match(html, /class="menu-categories"/);
  assert.match(html, /class="menu-features"/);
  assert.match(html, /class="menu-list"/);
  assert.match(html, /#menuBtn\[aria-expanded="true"\] \.menu-open/);
  assert.match(html, /aria-label',open\?'메뉴 닫기':'메뉴 열기'/);
});

test("home does not present unavailable products as a sales catalog", () => {
  assert.match(html, /현재 판매 중인 제품이 없습니다\./);
  assert.match(html, /class="product-status"/);
  assert.doesNotMatch(html, /home-feature-grid|인기 헤어 제품|Best Product/);
});

test("footer shows the requested contact details in separated rows", () => {
  assert.match(html, /담당<\/dt><dd>박지후/);
  assert.match(html, /href="tel:01044428737">010-4442-8737/);
  assert.match(html, /href="mailto:jihoo5690@naver\.com">jihoo5690@naver\.com/);
  assert.match(html, /\.contact-list>div\{[^}]*border-top:1px solid #333/);
});
