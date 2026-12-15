# MEN'S HAIR authentication setup

The site now has Kakao, Google, and Apple OAuth buttons, email/password registration, username/password login, read-only guest browsing, and a required member-profile completion step for new social accounts. Authentication is backed by the existing Supabase project. The GitHub Pages site alone cannot finish provider setup or apply database changes.

## Required Supabase deployment

1. Apply `supabase/migrations/20261215000005_member_auth_profiles.sql` to the project's database. The migration creates owner-only profile policies, records consent versions/timestamps, creates email-signup profiles, and limits username-to-email lookup to `service_role`.
2. Deploy `supabase/functions/username-login` using the Supabase CLI. The checked-in `supabase/config.toml` disables JWT verification for this function because users call it before they have a session.
3. Configure the function's `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and `SUPABASE_ANON_KEY` secrets in the Supabase dashboard/secret manager. Never place the service-role key in `index.html`, GitHub Pages, or a committed file. The function returns generic login errors and never returns the looked-up email.
4. In Supabase Auth URL configuration, set the site URL to the actual GitHub Pages URL and allow that exact URL as a redirect. The app builds its callback URL from `location.origin` and `location.pathname`; allow localhost separately for local development.
5. In Supabase Auth, configure the Kakao, Google, and Apple providers with their provider-console credentials. Each provider must allow the Supabase Auth callback URL shown by the project dashboard. OAuth credentials and Apple signing secrets belong in the provider/Supabase dashboards, not this repository.
6. Configure email confirmation and password rules in Supabase Auth. With email confirmation enabled, new email accounts must confirm the message before username/password login succeeds.

## Signup and privacy behavior

- Email signup requires a unique 3–20 character username (ASCII letters, digits, or underscore), email, password (at least eight characters), name, phone, city/province, district, and both required consent checkboxes. Password reset is sent to the registered email.
- Username login resolves the account's email inside the Edge Function and then uses Supabase Auth's password verification. The browser never queries or receives another member's email.
- Kakao, Google, and Apple signups require the member to complete name, phone, city/province, district, and both consent checkboxes before reaching My Page.
- Guests can view public content only; no anonymous account, favorites, or account linking is created.
- The site stores only the region and district, not a street address. Phone input is not verified by SMS.
- Members can request account deletion through the listed contact details; self-service deletion is not implemented yet.
- The on-site terms and privacy pages are original draft text. Before public signup, confirm the legal operator details, lawful purposes, retention/deletion periods, Supabase's processing terms and region, provider disclosures, and final Korean legal copy. If policy versions change, update `TERMS_VERSION` / `PRIVACY_VERSION` in `index.html` and the matching version checks in the migration.

## Local checks

Run the focused checks from the repository root:

```sh
node --test scripts/auth-flow.test.mjs scripts/home-contact.test.mjs
```

The automated checks do not substitute for testing the configured OAuth redirects, confirmation emails, RLS behavior, or Edge Function against the live Supabase project.
