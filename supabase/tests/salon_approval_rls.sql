begin;

insert into public.salons (id, name, region, district, base_price, approval_status)
values
  ('stage1-test-approved', 'Stage 1 approved test', '서울', '강남구', 0, 'approved'),
  ('stage1-test-pending', 'Stage 1 pending test', '서울', '강남구', 0, 'pending'),
  ('stage1-test-rejected', 'Stage 1 rejected test', '서울', '강남구', 0, 'rejected');

set local role anon;

do $$
begin
  if exists (
    select 1 from public.salons
    where id in ('stage1-test-pending', 'stage1-test-rejected')
  ) then
    raise exception 'anon can read a pending or rejected salon';
  end if;

  if not exists (
    select 1 from public.salons
    where id = 'stage1-test-approved'
  ) then
    raise exception 'anon cannot read an approved salon';
  end if;
end
$$;

reset role;
set local role authenticated;

do $$
begin
  if exists (
    select 1 from public.salons
    where id in ('stage1-test-pending', 'stage1-test-rejected')
  ) then
    raise exception 'authenticated can read a pending or rejected salon';
  end if;

  if not exists (
    select 1 from public.salons
    where id = 'stage1-test-approved'
  ) then
    raise exception 'authenticated cannot read an approved salon';
  end if;
end
$$;

rollback;
