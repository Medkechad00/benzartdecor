alter table public.notification_outbox add column first_attempt_at timestamptz;

-- Existing attempts may already have reached the provider. Use an early lower bound.
update public.notification_outbox set first_attempt_at=created_at
  where state='attente' and attempts>0;

create or replace function public.claim_alerts(p_batch int)
returns table(id uuid,reference text,lease uuid,attempt int)
language plpgsql security definer set search_path='' as $$
declare
  -- Resend retains idempotency keys for 24 hours. Leave time for an in-flight call.
  retry_cutoff timestamptz := now() - interval '23 hours';
begin
  with expired as (
    select n.id from public.notification_outbox n
    where n.state='attente' and n.first_attempt_at<=retry_cutoff
      and (n.lease_until is null or n.lease_until<=now())
    order by n.first_attempt_at,n.id limit 50 for update skip locked
  )
  update public.notification_outbox n set state='a_verifier',lease_token=null,lease_until=null
  from expired where n.id=expired.id;

  return query
  with due as (
    select n.id from public.notification_outbox n
    where n.state='attente' and n.next_attempt_at<=now()
      and (n.first_attempt_at is null or n.first_attempt_at>retry_cutoff)
      and (n.lease_until is null or n.lease_until<=now())
    order by n.created_at,n.id
    limit greatest(0,least(p_batch,10)) for update skip locked
  ), claimed as (
    update public.notification_outbox n
      set attempts=n.attempts+1, lease_token=gen_random_uuid(), lease_until=now()+interval '2 minutes',
        first_attempt_at=coalesce(n.first_attempt_at,now())
      from due where n.id=due.id returning n.id,n.inquiry_id,n.lease_token,n.attempts
  )
  select c.id,q.reference,c.lease_token,c.attempts from claimed c join public.inquiries q on q.id=c.inquiry_id;
end $$;
