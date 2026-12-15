create table public.ai_consult_rate_limits (
  fingerprint text primary key check (fingerprint ~ '^[0-9a-f]{64}$'),
  window_started_at timestamptz not null,
  request_count integer not null check (request_count > 0)
);
create index on public.ai_consult_rate_limits (window_started_at);

alter table public.ai_consult_rate_limits enable row level security;
revoke all on public.ai_consult_rate_limits from public, anon, authenticated;

create or replace function public.consume_ai_consult_rate_limit(
  p_fingerprint text,
  p_limit integer,
  p_window_seconds integer
) returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_count integer;
begin
  if p_fingerprint !~ '^[0-9a-f]{64}$' or p_limit < 1 or p_window_seconds < 1 then
    raise exception 'invalid rate limit parameters';
  end if;

  delete from public.ai_consult_rate_limits
  where window_started_at < now() - interval '1 day';

  insert into public.ai_consult_rate_limits (fingerprint, window_started_at, request_count)
  values (p_fingerprint, now(), 1)
  on conflict (fingerprint) do update
  set window_started_at = case
        when public.ai_consult_rate_limits.window_started_at <= now() - make_interval(secs => p_window_seconds)
          then now()
        else public.ai_consult_rate_limits.window_started_at
      end,
      request_count = case
        when public.ai_consult_rate_limits.window_started_at <= now() - make_interval(secs => p_window_seconds)
          then 1
        else public.ai_consult_rate_limits.request_count + 1
      end
  returning request_count into current_count;

  return current_count <= p_limit;
end;
$$;

revoke all on function public.consume_ai_consult_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.consume_ai_consult_rate_limit(text, integer, integer) to service_role;
