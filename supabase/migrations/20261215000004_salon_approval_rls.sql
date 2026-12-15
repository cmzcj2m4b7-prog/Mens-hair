alter table public.salons
  add column if not exists approval_status text not null default 'pending';

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'salons_approval_status_check'
      and conrelid = 'public.salons'::regclass
  ) then
    alter table public.salons
      add constraint salons_approval_status_check
      check (approval_status in ('pending', 'approved', 'rejected'));
  end if;
end
$$;

update public.salons
set approval_status = 'rejected'
where id in (
  'blackline-cheongdam',
  'atelier-seongsu',
  'side-part-hongdae',
  'charcoal-jongno',
  'ivory-room-jamsil',
  'plain-bundang',
  'archive-suwon',
  'north-ilsan'
);

drop policy if exists "public read salons" on public.salons;
drop policy if exists "public read approved salons" on public.salons;

create policy "public read approved salons"
  on public.salons
  for select
  to anon, authenticated
  using (approval_status = 'approved');
