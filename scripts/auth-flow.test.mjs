import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
const migration = await readFile(new URL("../supabase/migrations/20261215000005_member_auth_profiles.sql", import.meta.url), "utf8");
const edgeFunction = await readFile(new URL("../supabase/functions/username-login/index.ts", import.meta.url), "utf8");

test("login supports configured social providers, email, username, and read-only guest browsing", () => {
  for (const provider of ["kakao", "google", "apple"]) {
    assert.match(html, new RegExp(`data-provider="${provider}"`));
    assert.match(html, new RegExp(`url\\.searchParams\\.set\\('provider',provider\\)`));
  }
  assert.match(html, /async function usernameLogin/);
  assert.match(html, /identifier\.includes\('@'\)/);
  assert.match(html, /비회원은 로그인 없이 콘텐츠를 조회할 수 있습니다/);
  assert.match(html, /비회원으로 둘러보기/);
  assert.match(html, /function viewForgotPassword\(\)/);
  assert.match(html, /function viewResetPassword\(\)/);
  assert.match(html, /else if\(h==='mypage'\)v=await viewMyPage\(\)/);
});

test("email signup requires an account id, email, profile fields, password confirmation, and both consents", () => {
  for (const id of ["authUsername", "authEmail", "authPasswordConfirm", "authFullName", "authPhone", "authProvince", "authDistrict", "termsConsent", "privacyConsent"]) {
    assert.match(html, new RegExp(`id="${id}"`));
  }
  assert.match(html, /signupFields\.querySelectorAll\('\[data-required\]'\)\.forEach\(field=>field\.required=signup\)/);
  assert.ok(html.includes("terms_accepted:$('#termsConsent').checked"));
  assert.ok(html.includes("privacy_accepted:$('#privacyConsent').checked"));
  assert.match(html, /비밀번호 확인이 일치하지 않습니다/);
  assert.match(html, / 상세 주소는 수집하지 않습니다/);
});

test("new social members are gated by required profile and policy consent", () => {
  assert.match(html, /function viewMyPage\(\)/);
  assert.match(html, /function bindProfile\(form\)/);
  assert.match(html, /function viewPolicy\(kind\)/);
  assert.match(html, /회원 정보가 저장되었습니다/);
  assert.match(html, /href="#terms"/);
  assert.match(html, /href="#privacy"/);
});

test("member data is protected and username lookup is service-role-only", () => {
  assert.match(migration, /alter table public\.member_profiles enable row level security/);
  assert.match(migration, /using \(auth\.uid\(\) = user_id\)/);
  assert.match(migration, /with check \(auth\.uid\(\) = user_id\)/);
  assert.match(migration, /new\.raw_app_meta_data->>'provider'/);
  assert.match(migration, /revoke all on function public\.email_for_member_username\(text\) from public, anon, authenticated/);
  assert.match(migration, /grant execute on function public\.email_for_member_username\(text\) to service_role/);
  assert.doesNotMatch(html, /SUPABASE_SERVICE_ROLE_KEY/);
  assert.match(edgeFunction, /Deno\.env\.get\("SUPABASE_SERVICE_ROLE_KEY"\)/);
  assert.match(edgeFunction, /아이디 또는 비밀번호를 확인해 주세요/);
  assert.doesNotMatch(edgeFunction, /return response\(\{[^}]*email/);
});
