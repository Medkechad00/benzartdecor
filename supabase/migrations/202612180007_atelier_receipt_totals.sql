-- Aggregate in PostgreSQL, independently of API row limits and receipt pagination.
create view public.atelier_acceptance_balances with(security_invoker=true) as
select a.id,a.inquiry_id,a.total_cents,
 coalesce((select sum(p.amount_cents) from public.payments p where p.acceptance_id=a.id),0)::bigint as paid_cents,
 (a.total_cents-coalesce((select sum(p.amount_cents) from public.payments p where p.acceptance_id=a.id),0))::bigint as balance_cents
from public.quote_acceptances a;
revoke all on public.atelier_acceptance_balances from public,anon;
grant select on public.atelier_acceptance_balances to authenticated;
