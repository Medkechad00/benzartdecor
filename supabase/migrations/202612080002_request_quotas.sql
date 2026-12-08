create index rate_windows_until on benzart.rate_windows(until_at);

-- Zero admits the request. A positive result is the time remaining on its own window.
create function public.take_request_quota(p_bucket text, p_limit int, p_seconds int)
returns int language plpgsql security definer set search_path = '' as $$
declare
  started_at timestamptz := clock_timestamp();
  reset_at timestamptz;
begin
  if p_bucket is null or length(p_bucket) not between 1 and 128
    or p_limit is null or p_limit not between 1 and 1000
    or p_seconds is null or p_seconds not between 1 and 3600 then
    raise exception 'invalid_quota';
  end if;

  insert into benzart.rate_windows as w (bucket, hits, until_at)
  values (p_bucket, 1, started_at + make_interval(secs => p_seconds))
  on conflict (bucket) do update
  set hits = case when w.until_at <= started_at then 1 else w.hits + 1 end,
      until_at = case when w.until_at <= started_at then excluded.until_at else w.until_at end
  where w.until_at <= started_at or w.hits < p_limit;
  if found then return 0; end if;

  select until_at into strict reset_at from benzart.rate_windows where bucket = p_bucket;
  return greatest(1, ceil(extract(epoch from reset_at - clock_timestamp()))::int);
end;
$$;

revoke all on function public.take_request_quota(text, int, int) from public, anon, authenticated, service_role;
grant execute on function public.take_request_quota(text, int, int) to benzart_intake;

-- Keep the old result type during a rolling deployment or an application rollback.
create or replace function public.take_quota(p_bucket text, p_limit int, p_seconds int)
returns boolean language sql security definer set search_path = '' as $$
  select public.take_request_quota(p_bucket, p_limit, p_seconds) = 0;
$$;

create function public.prune_request_quotas()
returns int language plpgsql security definer set search_path = '' as $$
declare removed int;
begin
  with expired as (
    select bucket from benzart.rate_windows where until_at <= now()
    order by until_at limit 1000 for update skip locked
  )
  delete from benzart.rate_windows using expired where rate_windows.bucket = expired.bucket;
  get diagnostics removed = row_count;
  return removed;
end;
$$;
revoke all on function public.prune_request_quotas() from public, anon, authenticated, service_role;
grant execute on function public.prune_request_quotas() to benzart_worker;
