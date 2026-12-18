-- Additive financial ledger. No acceptance/receipt/order is inferred from legacy status.
create table public.quote_acceptances (
 id uuid primary key default gen_random_uuid(), inquiry_id uuid not null unique references public.inquiries(id),
 quote_number integer not null, accepted_on date not null,
 total_cents integer not null check(total_cents>0), deposit_cents integer not null check(deposit_cents between 0 and total_cents),
 frozen_quote jsonb not null, project_snapshot jsonb not null,
 created_by uuid not null references public.admin_members(user_id), actor_name text not null, created_at timestamptz not null default now(),
 foreign key(inquiry_id,quote_number) references public.inquiry_quote_versions(inquiry_id,number)
);
create table public.orders (
 id uuid primary key default gen_random_uuid(), reference text not null unique default ('CMD-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,14))),
 inquiry_id uuid not null unique references public.inquiries(id), acceptance_id uuid not null unique references public.quote_acceptances(id),
 state text not null default 'a_lancer' check(state in ('a_lancer','en_fabrication','prete','livraison_planifiee','livree')),
 assigned_to uuid references public.admin_members(user_id), revision integer not null default 1,
 production_due_on date, delivery_on date, delivered_on date, balance_due_on date,
 created_at timestamptz not null default now(),
 check(state not in ('livraison_planifiee','livree') or delivery_on is not null),
 check((state='livree')=(delivered_on is not null))
);
create table public.payments (
 id uuid primary key default gen_random_uuid(), acceptance_id uuid not null references public.quote_acceptances(id),
 amount_cents integer not null check(amount_cents>0), received_on date not null,
 method text not null check(method in ('virement','especes','autre')), reference text not null default '' check(length(reference)<=120),
 fingerprint text not null, created_by uuid not null references public.admin_members(user_id), actor_name text not null,
 created_at timestamptz not null default now(), unique(acceptance_id,fingerprint)
);
create table public.deposit_confirmations (
 acceptance_id uuid primary key references public.quote_acceptances(id), order_id uuid not null unique references public.orders(id),
 payment_id uuid references public.payments(id), payload jsonb not null,
 created_by uuid not null references public.admin_members(user_id), actor_name text not null, created_at timestamptz not null default now()
);
create table public.atelier_events (
 id uuid primary key default gen_random_uuid(), inquiry_id uuid not null references public.inquiries(id),
 kind text not null, details jsonb not null default '{}', created_by uuid not null references public.admin_members(user_id),
 actor_name text not null, occurred_at timestamptz not null default now()
);
create index atelier_events_case on public.atelier_events(inquiry_id,occurred_at);
create index orders_delivery on public.orders(delivery_on) where state<>'livree';
create index payments_acceptance on public.payments(acceptance_id);
create table benzart.atelier_commands (id uuid primary key, kind text not null, payload jsonb not null, result jsonb);
revoke all on benzart.atelier_commands from public,anon,authenticated;
alter table public.quote_acceptances enable row level security;
alter table public.orders enable row level security;
alter table public.payments enable row level security;
alter table public.deposit_confirmations enable row level security;
alter table public.atelier_events enable row level security;
revoke all on public.quote_acceptances,public.orders,public.payments,public.deposit_confirmations,public.atelier_events from public,anon,authenticated;
grant select on public.quote_acceptances,public.orders,public.payments,public.deposit_confirmations,public.atelier_events to authenticated;
create policy atelier_read on public.quote_acceptances for select to authenticated using((select public.is_admin()));
create policy atelier_read on public.orders for select to authenticated using((select public.is_admin()));
create policy atelier_read on public.payments for select to authenticated using((select public.is_admin()));
create policy atelier_read on public.deposit_confirmations for select to authenticated using((select public.is_admin()));
create policy atelier_read on public.atelier_events for select to authenticated using((select public.is_admin()));

-- Internal helpers have no grants to API roles. Every public entry checks live MFA staff.
create function benzart.atelier_event(p_inquiry uuid,p_kind text,p_details jsonb) returns void
language sql security definer set search_path='' as $$
 insert into public.atelier_events(inquiry_id,kind,details,created_by,actor_name)
 select p_inquiry,p_kind,p_details,auth.uid(),display_name from public.admin_members where user_id=auth.uid();
$$;
create function benzart.command_begin(p_key uuid,p_kind text,p_payload jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare c benzart.atelier_commands;
begin
 if p_key is null then raise exception 'invalid_key' using errcode='22023'; end if;
 insert into benzart.atelier_commands(id,kind,payload) values(p_key,p_kind,p_payload) on conflict do nothing;
 select * into strict c from benzart.atelier_commands where id=p_key for update;
 if c.kind<>p_kind or c.payload is distinct from p_payload then raise exception 'key_conflict' using errcode='40001'; end if;
 return c.result;
end $$;
create function benzart.add_receipt(p_acceptance uuid,p_receipt jsonb) returns uuid
language plpgsql security definer set search_path='' as $$
declare a public.quote_acceptances; n numeric; received date; method text; ref text; fingerprint text; paid bigint; pid uuid;
begin
 select * into strict a from public.quote_acceptances where id=p_acceptance;
 if jsonb_typeof(p_receipt) is distinct from 'object' or jsonb_typeof(p_receipt->'amountCents') is distinct from 'number' then raise exception 'invalid_payment' using errcode='22023'; end if;
 n:=(p_receipt->>'amountCents')::numeric; received:=(p_receipt->>'receivedOn')::date;
 method:=p_receipt->>'method'; ref:=btrim(coalesce(p_receipt->>'reference',''));
 if n<>trunc(n) or n not between 1 and 1100000000 or received is null or received<a.accepted_on
 or received>(now() at time zone 'Africa/Casablanca')::date or method is null or method not in ('virement','especes','autre') or length(ref)>120
 then raise exception 'invalid_payment' using errcode='22023'; end if;
 fingerprint:=md5(jsonb_build_object('amount',n::integer,'date',received,'method',method,'reference',lower(ref))::text);
 if exists(select 1 from public.payments where acceptance_id=a.id and payments.fingerprint=add_receipt.fingerprint)
 or (ref<>'' and exists(select 1 from public.payments where acceptance_id=a.id and lower(reference)=lower(ref) and payments.method=add_receipt.method))
 then raise exception 'duplicate_payment' using errcode='40001'; end if;
 select coalesce(sum(amount_cents),0) into paid from public.payments where acceptance_id=a.id;
 if paid+n>a.total_cents then raise exception 'excess_payment' using errcode='22023'; end if;
 insert into public.payments(acceptance_id,amount_cents,received_on,method,reference,fingerprint,created_by,actor_name)
 select a.id,n::integer,received,method,ref,fingerprint,auth.uid(),display_name from public.admin_members where user_id=auth.uid() returning id into pid;
 perform benzart.atelier_event(a.inquiry_id,'payment_recorded',jsonb_build_object('payment',pid,'amountCents',n));
 return pid;
end $$;
revoke all on function benzart.atelier_event(uuid,text,jsonb),benzart.command_begin(uuid,text,jsonb),benzart.add_receipt(uuid,jsonb) from public,anon,authenticated;

create function public.accept_atelier_quote(p_key uuid,p_inquiry uuid,p_number integer,p_accepted_on date,p_expected integer) returns jsonb
language plpgsql security definer set search_path='' as $$
declare q public.inquiries; v public.inquiry_quote_versions; a public.quote_acceptances; result jsonb; payload jsonb; total integer; deposit integer;
begin
 if not public.is_admin() then raise exception 'forbidden' using errcode='42501'; end if;
 payload:=jsonb_build_object('inquiry',p_inquiry,'number',p_number,'acceptedOn',p_accepted_on);
 result:=benzart.command_begin(p_key,'accept',payload); if result is not null then return result; end if;
 select * into strict q from public.inquiries where id=p_inquiry for update;
 select * into a from public.quote_acceptances where inquiry_id=q.id;
 if found then
  if a.quote_number is distinct from p_number or a.accepted_on is distinct from p_accepted_on then raise exception 'acceptance_conflict' using errcode='40001'; end if;
 else
  if q.version is distinct from p_expected then raise exception 'status_conflict' using errcode='40001'; end if;
  if q.status='sans_suite' or p_accepted_on is null or p_accepted_on>(now() at time zone 'Africa/Casablanca')::date then raise exception 'invalid_acceptance' using errcode='22023'; end if;
  select * into strict v from public.inquiry_quote_versions where inquiry_id=q.id and number=p_number;
  if p_accepted_on<(v.finalized_at at time zone 'Africa/Casablanca')::date then raise exception 'invalid_acceptance' using errcode='22023'; end if;
  total:=v.table_cents+v.delivery_cents;
  -- Older printable archives carry their original rate. Never consult current settings.
  deposit:=coalesce(v.deposit_cents,round(total::numeric*(v.paper->>'depositBasisPoints')::numeric/10000)::integer);
  if deposit is null or deposit not between 0 and total then raise exception 'invalid_legacy_terms' using errcode='22023'; end if;
  insert into public.quote_acceptances(inquiry_id,quote_number,accepted_on,total_cents,deposit_cents,frozen_quote,project_snapshot,created_by,actor_name)
  select q.id,v.number,p_accepted_on,total,deposit,to_jsonb(v),jsonb_build_object('reference',q.reference,'phone',q.phone,'details',q.project_details,'snapshot',q.snapshot),auth.uid(),display_name
  from public.admin_members where user_id=auth.uid() returning * into a;
  update public.inquiries set version=version+1 where id=q.id;
  perform benzart.atelier_event(q.id,'quote_accepted',jsonb_build_object('acceptance',a.id,'version',v.number));
 end if;
 result:=jsonb_build_object('acceptanceId',a.id);
 update benzart.atelier_commands set result=accept_atelier_quote.result where id=p_key;
 return result;
end $$;

create function public.record_atelier_payment(p_key uuid,p_inquiry uuid,p_receipt jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare a public.quote_acceptances; result jsonb; pid uuid;
begin
 if not public.is_admin() then raise exception 'forbidden' using errcode='42501'; end if;
 result:=benzart.command_begin(p_key,'payment',jsonb_build_object('inquiry',p_inquiry,'receipt',p_receipt)); if result is not null then return result; end if;
 perform 1 from public.inquiries where id=p_inquiry for update;
 select * into strict a from public.quote_acceptances where inquiry_id=p_inquiry;
 pid:=benzart.add_receipt(a.id,p_receipt);
 result:=jsonb_build_object('paymentId',pid);
 update benzart.atelier_commands set result=record_atelier_payment.result where id=p_key;
 return result;
end $$;

create function public.confirm_atelier_deposit(p_key uuid,p_inquiry uuid,p_receipt jsonb,p_expected integer) returns jsonb
language plpgsql security definer set search_path='' as $$
declare q public.inquiries; a public.quote_acceptances; c public.deposit_confirmations; o public.orders; result jsonb; pid uuid; paid bigint;
begin
 if not public.is_admin() then raise exception 'forbidden' using errcode='42501'; end if;
 result:=benzart.command_begin(p_key,'deposit',jsonb_build_object('inquiry',p_inquiry,'receipt',p_receipt)); if result is not null then return result; end if;
 select * into strict q from public.inquiries where id=p_inquiry for update;
 select * into strict a from public.quote_acceptances where inquiry_id=q.id;
 select * into c from public.deposit_confirmations where acceptance_id=a.id;
 if found then
  if c.payload is distinct from coalesce(p_receipt,'null'::jsonb) then raise exception 'deposit_conflict' using errcode='40001'; end if;
  select * into strict o from public.orders where id=c.order_id;
 else
  if q.version is distinct from p_expected then raise exception 'status_conflict' using errcode='40001'; end if;
  if p_receipt is not null and p_receipt<>'null'::jsonb then pid:=benzart.add_receipt(a.id,p_receipt); end if;
  select coalesce(sum(amount_cents),0) into paid from public.payments where acceptance_id=a.id;
  if paid<a.deposit_cents then raise exception 'deposit_not_covered' using errcode='22023'; end if;
  insert into public.orders(inquiry_id,acceptance_id,assigned_to) values(q.id,a.id,q.assigned_to) returning * into o;
  insert into public.deposit_confirmations(acceptance_id,order_id,payment_id,payload,created_by,actor_name)
  select a.id,o.id,pid,coalesce(p_receipt,'null'::jsonb),auth.uid(),display_name from public.admin_members where user_id=auth.uid();
  update public.inquiries set status='acompte',version=version+1,deposit_received_at=coalesce(deposit_received_at,now()) where id=q.id;
  perform benzart.atelier_event(q.id,'deposit_confirmed',jsonb_build_object('order',o.reference,'acceptance',a.id));
 end if;
 result:=jsonb_build_object('orderId',o.id,'reference',o.reference);
 update benzart.atelier_commands set result=confirm_atelier_deposit.result where id=p_key;
 return result;
end $$;

create function public.update_atelier_order(p_key uuid,p_order uuid,p_expected integer,p_state text,p_dates jsonb,p_assigned uuid) returns jsonb
language plpgsql security definer set search_path='' as $$
declare o public.orders; result jsonb; delivery date; delivered date; production date; balance date;
begin
 if not public.is_admin() then raise exception 'forbidden' using errcode='42501'; end if;
 result:=benzart.command_begin(p_key,'order',jsonb_build_object('order',p_order,'state',p_state,'dates',p_dates,'assigned',p_assigned,'expected',p_expected)); if result is not null then return result; end if;
 select * into strict o from public.orders where id=p_order for update;
 if o.revision is distinct from p_expected then raise exception 'status_conflict' using errcode='40001'; end if;
 if p_state is null or not (p_state=o.state or (o.state='a_lancer' and p_state='en_fabrication') or (o.state='en_fabrication' and p_state='prete') or (o.state='prete' and p_state='livraison_planifiee') or (o.state='livraison_planifiee' and p_state='livree')) then raise exception 'invalid_transition' using errcode='22023'; end if;
 if p_assigned is not null then
  perform 1 from public.admin_members where user_id=p_assigned and active for share;
  if not found then raise exception 'inactive_assignee' using errcode='22023'; end if;
 end if;
 if jsonb_typeof(p_dates) is distinct from 'object' then raise exception 'invalid_dates' using errcode='22023'; end if;
 delivery:=nullif(p_dates->>'deliveryOn','')::date; delivered:=nullif(p_dates->>'deliveredOn','')::date;
 production:=nullif(p_dates->>'productionDueOn','')::date; balance:=nullif(p_dates->>'balanceDueOn','')::date;
 if (p_state in ('livraison_planifiee','livree') and delivery is null) or (p_state='livree' and delivered is null)
 or (p_state<>'livree' and delivered is not null) or delivered>(now() at time zone 'Africa/Casablanca')::date
 or delivered<(o.created_at at time zone 'Africa/Casablanca')::date or (o.state='livree' and (delivered is distinct from o.delivered_on or delivery is distinct from o.delivery_on))
 then raise exception 'invalid_dates' using errcode='22023'; end if;
 update public.orders set state=p_state,revision=revision+1,assigned_to=p_assigned,production_due_on=production,delivery_on=delivery,delivered_on=delivered,balance_due_on=balance where id=o.id;
 perform benzart.atelier_event(o.inquiry_id,'order_updated',jsonb_build_object('from',o.state,'to',p_state,'dates',p_dates,'assigned',p_assigned));
 result:=jsonb_build_object('revision',o.revision+1);
 update benzart.atelier_commands set result=update_atelier_order.result where id=p_key;
 return result;
end $$;

create function public.update_atelier_case(p_key uuid,p_inquiry uuid,p_expected integer,p_details jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare q public.inquiries; assignee uuid; result jsonb;
begin
 if not public.is_admin() then raise exception 'forbidden' using errcode='42501'; end if;
 result:=benzart.command_begin(p_key,'case',jsonb_build_object('inquiry',p_inquiry,'expected',p_expected,'details',p_details)); if result is not null then return result; end if;
 select * into strict q from public.inquiries where id=p_inquiry for update;
 if q.version is distinct from p_expected then raise exception 'status_conflict' using errcode='40001'; end if;
 if jsonb_typeof(p_details) is distinct from 'object' or coalesce(length(btrim(p_details->>'brief')),0) not between 1 and 1500
 or coalesce(length(btrim(p_details->>'project_label')),0) not between 1 and 150 or coalesce(length(p_details->>'display_name'),0)>100
 or coalesce(length(p_details->>'dimensions'),0)>200 or coalesce(length(p_details->>'finish'),0)>200 or coalesce(length(p_details->>'base'),0)>100
 or coalesce(length(p_details->>'country'),0)>100 or coalesce(length(p_details->>'city'),0)>100 or coalesce(length(p_details->>'internal_notes'),0)>1500
 or coalesce(p_details->>'language','') not in ('fr','en','ar') then raise exception 'invalid_case' using errcode='22023'; end if;
 assignee:=nullif(p_details->>'assigned_to','')::uuid;
 if assignee is not null then
  perform 1 from public.admin_members where user_id=assignee and active for share;
  if not found then raise exception 'inactive_assignee' using errcode='22023'; end if;
 end if;
 update public.inquiries set project_details=p_details,assigned_to=assignee,language=p_details->>'language',version=version+1 where id=q.id;
 perform benzart.atelier_event(q.id,'case_updated',jsonb_build_object('previous',q.project_details,'details',p_details));
 result:=jsonb_build_object('revision',q.version+1);
 update benzart.atelier_commands set result=update_atelier_case.result where id=p_key;
 return result;
end $$;
revoke all on function public.accept_atelier_quote(uuid,uuid,integer,date,integer),public.record_atelier_payment(uuid,uuid,jsonb),public.confirm_atelier_deposit(uuid,uuid,jsonb,integer),public.update_atelier_order(uuid,uuid,integer,text,jsonb,uuid),public.update_atelier_case(uuid,uuid,integer,jsonb) from public,anon;
grant execute on function public.accept_atelier_quote(uuid,uuid,integer,date,integer),public.record_atelier_payment(uuid,uuid,jsonb),public.confirm_atelier_deposit(uuid,uuid,jsonb,integer),public.update_atelier_order(uuid,uuid,integer,text,jsonb,uuid),public.update_atelier_case(uuid,uuid,integer,jsonb) to authenticated;

-- Status-only confirmation is closed for ALL cases. Existing historical facts remain readable.
create or replace function public.advance_inquiry(p_id uuid,p_version int,p_status text) returns void language plpgsql security definer set search_path='' as $$
declare q public.inquiries;
begin
 if not public.is_admin() then raise exception 'forbidden' using errcode='42501'; end if;
 select * into strict q from public.inquiries where id=p_id for update;
 if p_status in ('devis','acompte') then raise exception 'explicit_workflow_required' using errcode='22023'; end if;
 if q.status='sans_suite' and p_status='sans_suite' then return; end if;
 if q.version is distinct from p_version or p_status is distinct from 'sans_suite' or q.status not in ('nouvelle','devis')
 or exists(select 1 from public.quote_acceptances where inquiry_id=q.id) then raise exception 'status_conflict' using errcode='40001'; end if;
 update public.inquiries set status='sans_suite',version=version+1 where id=q.id;
 insert into public.inquiry_events(inquiry_id,actor_id,previous_status,new_status) values(q.id,auth.uid(),q.status,'sans_suite');
end $$;
-- Restrictive FKs preserve financial history even against an accidental privileged delete.
create or replace function public.collect_prospect_purges() returns setof text language plpgsql security definer set search_path='' as $$
declare q record;
begin
 for q in select i.id from public.inquiries i where i.deposit_received_at is null and i.last_contact_at<now()-interval '90 days'
 and not exists(select 1 from public.inquiry_quote_versions v where v.inquiry_id=i.id)
 and not exists(select 1 from public.follow_ups f where f.inquiry_id=i.id)
 and not exists(select 1 from public.quote_acceptances a where a.inquiry_id=i.id)
 and not exists(select 1 from public.atelier_events e where e.inquiry_id=i.id)
 order by i.last_contact_at limit 50 for update of i skip locked loop
  insert into benzart.object_purges(path) select private_path from public.inspiration_images where inquiry_id=q.id on conflict do nothing;
  delete from public.inquiries where id=q.id;
 end loop;
 return query select path from benzart.object_purges order by queued_at limit 100;
end $$;
