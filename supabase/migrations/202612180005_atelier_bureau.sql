-- Invoker view: every joined table still applies its live active-staff/MFA RLS.
create view public.atelier_order_balances with(security_invoker=true) as
select o.*, a.total_cents,a.deposit_cents,a.quote_number,
 i.reference as inquiry_reference,i.phone,i.project_details,
 (a.total_cents-coalesce((select sum(p.amount_cents) from public.payments p where p.acceptance_id=a.id),0))::bigint as balance_cents
from public.orders o join public.quote_acceptances a on a.id=o.acceptance_id join public.inquiries i on i.id=o.inquiry_id;
revoke all on public.atelier_order_balances from public,anon;
grant select on public.atelier_order_balances to authenticated;
