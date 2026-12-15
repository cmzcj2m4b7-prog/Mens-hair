create table if not exists public.member_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  username text,
  full_name text not null,
  phone text not null,
  region text not null,
  terms_version text not null,
  privacy_version text not null,
  terms_accepted_at timestamptz not null default now(),
  privacy_accepted_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint member_profiles_username_format
    check (username is null or username ~ '^[A-Za-z0-9_]{3,20}$'),
  constraint member_profiles_full_name_not_empty
    check (length(trim(full_name)) > 0),
  constraint member_profiles_phone_not_empty
    check (length(trim(phone)) > 0),
  constraint member_profiles_region_not_empty
    check (length(trim(region)) > 0),
  constraint member_profiles_terms_version_current
    check (terms_version = 'mens-hair-terms-v1'),
  constraint member_profiles_privacy_version_current
    check (privacy_version = 'mens-hair-privacy-v1')
);

create unique index if not exists member_profiles_username_lower_key
  on public.member_profiles (lower(username))
  where username is not null;

alter table public.member_profiles enable row level security;
revoke all on table public.member_profiles from public, anon;

drop policy if exists "members read own profile" on public.member_profiles;
create policy "members read own profile"
  on public.member_profiles for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "members create own profile" on public.member_profiles;
create policy "members create own profile"
  on public.member_profiles for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "members update own profile" on public.member_profiles;
create policy "members update own profile"
  on public.member_profiles for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

grant select, insert, update on public.member_profiles to authenticated;

create or replace function public.stamp_member_profile()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    new.terms_accepted_at := now();
    new.privacy_accepted_at := now();
    new.created_at := now();
    new.updated_at := now();
    return new;
  end if;

  if new.user_id is distinct from old.user_id
     or new.terms_version is distinct from old.terms_version
     or new.privacy_version is distinct from old.privacy_version
     or new.terms_accepted_at is distinct from old.terms_accepted_at
     or new.privacy_accepted_at is distinct from old.privacy_accepted_at
     or new.created_at is distinct from old.created_at then
    raise exception 'Profile identity and consent records cannot be changed';
  end if;

  new.updated_at := now();
  return new;
end;
$$;

revoke all on function public.stamp_member_profile() from public, anon, authenticated;

drop trigger if exists stamp_member_profile on public.member_profiles;
create trigger stamp_member_profile
  before insert or update on public.member_profiles
  for each row execute function public.stamp_member_profile();

create or replace function public.create_email_signup_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  metadata jsonb := new.raw_user_meta_data;
  profile_username text;
  profile_name text;
  profile_phone text;
  profile_region text;
begin
  if coalesce(new.raw_app_meta_data->>'provider', '') <> 'email' then
    return new;
  end if;

  profile_username := lower(trim(coalesce(metadata->>'username', '')));
  profile_name := trim(coalesce(metadata->>'full_name', ''));
  profile_phone := trim(coalesce(metadata->>'phone', ''));
  profile_region := trim(coalesce(metadata->>'region', ''));

  if profile_username !~ '^[a-z0-9_]{3,20}$'
     or profile_name = ''
     or profile_phone = ''
     or profile_region = ''
     or metadata->>'terms_accepted' is distinct from 'true'
     or metadata->>'privacy_accepted' is distinct from 'true'
     or metadata->>'terms_version' is distinct from 'mens-hair-terms-v1'
     or metadata->>'privacy_version' is distinct from 'mens-hair-privacy-v1' then
    raise exception 'Required member profile and consent information is missing';
  end if;

  insert into public.member_profiles (
    user_id, username, full_name, phone, region, terms_version, privacy_version
  ) values (
    new.id, profile_username, profile_name, profile_phone, profile_region,
    'mens-hair-terms-v1', 'mens-hair-privacy-v1'
  );

  return new;
end;
$$;

revoke all on function public.create_email_signup_profile() from public, anon, authenticated;

drop trigger if exists create_email_signup_profile on auth.users;
create trigger create_email_signup_profile
  after insert on auth.users
  for each row execute function public.create_email_signup_profile();

create or replace function public.email_for_member_username(p_username text)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select u.email
  from auth.users as u
  join public.member_profiles as p on p.user_id = u.id
  where p.username is not null
    and lower(p.username) = lower(trim(p_username))
  limit 1;
$$;

revoke all on function public.email_for_member_username(text) from public, anon, authenticated;
grant execute on function public.email_for_member_username(text) to service_role;
