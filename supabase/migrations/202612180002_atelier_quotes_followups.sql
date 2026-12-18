-- Slice 2. Old versions remain unchanged; all new facts are explicit staff actions.
alter table public.inquiry_quote_drafts add column deposit_terms jsonb;
alter table public.inquiry_quote_versions
 add column deposit_terms jsonb,
 add column total_cents integer,
 add column deposit_cents integer,
 add column balance_cents integer,
 add column agreed_config jsonb;

alter function public.save_inquiry_quote(uuid,integer,text,text,integer,integer,jsonb) rename to save_inquiry_quote_legacy;
revoke all on function public.save_inquiry_quote_legacy(uuid,integer,text,text,integer,integer,jsonb) from public,anon,authenticated;
create function public.save_inquiry_quote(p_inquiry uuid,p_expected integer,p_detail text,p_schedule text,p_table integer,p_delivery integer,p_paper jsonb)
returns table(revision integer,finalized_number integer) language plpgsql security definer set search_path='' as $$
begin
 if not public.is_admin() then raise exception 'forbidden' using errcode='42501'; end if;
 if exists(select 1 from public.inquiries where id=p_inquiry and project_details is not null) then raise exception 'use_atelier_quote'; end if;
 return query select * from public.save_inquiry_quote_legacy(p_inquiry,p_expected,p_detail,p_schedule,p_table,p_delivery,p_paper);
end $$;
revoke all on function public.save_inquiry_quote(uuid,integer,text,text,integer,integer,jsonb) from public,anon;
grant execute on function public.save_inquiry_quote(uuid,integer,text,text,integer,integer,jsonb) to authenticated;

create function public.save_atelier_quote(
 p_inquiry uuid,p_expected integer,p_detail text,p_schedule text,p_table integer,p_delivery integer,p_paper jsonb,p_deposit jsonb
) returns table(revision integer,finalized_number integer)
language plpgsql security definer set search_path='' as $$
declare q public.inquiries; total integer; deposit integer; amount numeric; config jsonb; saved record;
begin
 if not public.is_admin() then raise exception 'forbidden' using errcode='42501'; end if;
 select * into strict q from public.inquiries where id=p_inquiry for update;
 if jsonb_typeof(p_deposit) is distinct from 'object' then raise exception 'invalid_deposit' using errcode='22023'; end if;
 if p_table is not null and p_delivery is not null then total:=p_table+p_delivery; end if;
 if p_deposit->>'mode'='percent' and jsonb_typeof(p_deposit->'basisPoints')='number' then
   amount:=(p_deposit->>'basisPoints')::numeric;
   if amount<>trunc(amount) or amount not between 0 and 10000 then raise exception 'invalid_deposit' using errcode='22023'; end if;
   deposit:=round(total::numeric*amount/10000)::integer;
 elsif p_deposit->>'mode'='fixed' and jsonb_typeof(p_deposit->'amountCents')='number' then
   amount:=(p_deposit->>'amountCents')::numeric;
   if amount<>trunc(amount) or amount not between 0 and 1100000000 then raise exception 'invalid_deposit' using errcode='22023'; end if;
   deposit:=amount::integer;
 else raise exception 'invalid_deposit' using errcode='22023'; end if;
 if total is not null and deposit>total then raise exception 'deposit_exceeds_total' using errcode='22023'; end if;
 config:=case when q.project_details is null then q.snapshot else jsonb_build_object(
   'model',q.project_details->>'project_label','dimensions',q.project_details->>'dimensions',
   'finish',q.project_details->>'finish','base',q.project_details->>'base',
   'country',q.project_details->>'country','city',q.project_details->>'city') end;
 config:=config||jsonb_build_object('agreedDetail',p_detail,'agreedDelivery',p_schedule);
 if p_paper is not null then
   p_paper:=p_paper||jsonb_build_object('depositTerms',p_deposit,'frozenAmounts',jsonb_build_object('total',total,'deposit',deposit,'balance',total-deposit));
 end if;
 select * into saved from public.save_inquiry_quote_legacy(p_inquiry,p_expected,p_detail,p_schedule,p_table,p_delivery,p_paper);
 update public.inquiry_quote_drafts set deposit_terms=p_deposit where inquiry_id=p_inquiry;
 if saved.finalized_number is not null then
  update public.inquiry_quote_versions set deposit_terms=p_deposit,total_cents=total,deposit_cents=deposit,balance_cents=total-deposit,agreed_config=config
   where inquiry_id=p_inquiry and number=saved.finalized_number;
 end if;
 return query select saved.revision,saved.finalized_number;
end $$;
revoke all on function public.save_atelier_quote(uuid,integer,text,text,integer,integer,jsonb,jsonb) from public,anon;
grant execute on function public.save_atelier_quote(uuid,integer,text,text,integer,integer,jsonb,jsonb) to authenticated;

create table public.quote_dispatches(
 id uuid primary key,
 inquiry_id uuid not null,
 quote_number integer not null,
 sent_on date not null,
 created_by uuid not null references public.admin_members(user_id),
 created_by_name text not null,
 recorded_at timestamptz not null default now(),
 channel text not null default 'whatsapp' check(channel='whatsapp'),
 foreign key(inquiry_id,quote_number) references public.inquiry_quote_versions(inquiry_id,number) on delete cascade
);
create index quote_dispatch_case on public.quote_dispatches(inquiry_id,quote_number,recorded_at);
create table public.follow_ups(
 id uuid primary key,
 inquiry_id uuid not null references public.inquiries(id) on delete cascade,
 due_on date not null,
 assigned_to uuid not null references public.admin_members(user_id),
 assigned_name text not null,
 note text not null default '' check(length(note)<=1000),
 state text not null default 'a_faire' check(state in ('a_faire','faite')),
 revision integer not null default 1,
 created_by uuid not null references public.admin_members(user_id),
 created_at timestamptz not null default now(),
 completed_by uuid references public.admin_members(user_id),
 completed_by_name text,
 completed_at timestamptz,
 check((state='a_faire' and completed_by is null and completed_at is null) or
       (state='faite' and completed_by is not null and completed_at is not null))
);
create index follow_up_due on public.follow_ups(due_on,assigned_to) where state='a_faire';
create index follow_up_case on public.follow_ups(inquiry_id,created_at);
alter table public.quote_dispatches enable row level security;
alter table public.follow_ups enable row level security;
revoke all on public.quote_dispatches,public.follow_ups from public,anon,authenticated;
grant select on public.quote_dispatches,public.follow_ups to authenticated;
create policy atelier_read_dispatches on public.quote_dispatches for select to authenticated using((select public.is_admin()));
create policy atelier_read_followups on public.follow_ups for select to authenticated using((select public.is_admin()));

create function public.record_quote_sent(p_key uuid,p_inquiry uuid,p_number integer,p_sent_on date) returns uuid
language plpgsql security definer set search_path='' as $$
declare prior public.quote_dispatches; q public.inquiries; actor_name text;
begin
 if not public.is_admin() then raise exception 'forbidden' using errcode='42501'; end if;
 select * into strict q from public.inquiries where id=p_inquiry for update;
 select * into prior from public.quote_dispatches where id=p_key;
 if found then
  if prior.inquiry_id<>p_inquiry or prior.quote_number<>p_number or prior.sent_on is distinct from p_sent_on or prior.created_by<>auth.uid() then raise exception 'key_conflict'; end if;
  return prior.id;
 end if;
 if p_sent_on is null or p_sent_on>(now() at time zone 'Africa/Casablanca')::date then raise exception 'invalid_sent_date' using errcode='22023'; end if;
 select display_name into actor_name from public.admin_members where user_id=auth.uid();
 insert into public.quote_dispatches(id,inquiry_id,quote_number,sent_on,created_by,created_by_name)
 values(p_key,p_inquiry,p_number,p_sent_on,auth.uid(),actor_name);
 if q.status='nouvelle' then
  update public.inquiries set status='devis',version=version+1,last_contact_at=now() where id=q.id;
  insert into public.inquiry_events(inquiry_id,actor_id,previous_status,new_status) values(q.id,auth.uid(),'nouvelle','devis');
 end if;
 return p_key;
end $$;
create function public.plan_follow_up(p_key uuid,p_inquiry uuid,p_due_on date,p_assigned uuid,p_note text default '') returns uuid
language plpgsql security definer set search_path='' as $$
declare prior public.follow_ups; responsible text;
begin
 if not public.is_admin() then raise exception 'forbidden' using errcode='42501'; end if;
 -- Serialize creation/retry for a case; the key also protects network retries.
 perform 1 from public.inquiries where id=p_inquiry for update;
 if not found then raise exception 'inquiry_not_found'; end if;
 select * into prior from public.follow_ups where id=p_key;
 if found then
  if prior.inquiry_id<>p_inquiry or prior.due_on is distinct from p_due_on or prior.assigned_to is distinct from p_assigned or prior.note is distinct from p_note or prior.created_by<>auth.uid() then raise exception 'key_conflict'; end if;
  return prior.id;
 end if;
 if p_due_on is null or p_note is null or length(p_note)>1000 then raise exception 'invalid_follow_up' using errcode='22023'; end if;
 select display_name into responsible from public.admin_members where user_id=p_assigned and active for share;
 if not found then raise exception 'inactive_assignee' using errcode='22023'; end if;
 insert into public.follow_ups(id,inquiry_id,due_on,assigned_to,assigned_name,note,created_by)
 values(p_key,p_inquiry,p_due_on,p_assigned,responsible,p_note,auth.uid());
 return p_key;
end $$;
create function public.complete_follow_up(p_id uuid,p_expected integer) returns integer
language plpgsql security definer set search_path='' as $$
declare task public.follow_ups; actor_name text;
begin
 if not public.is_admin() then raise exception 'forbidden' using errcode='42501'; end if;
 select * into strict task from public.follow_ups where id=p_id for update;
 if task.state='faite' then return task.revision; end if;
 if task.revision is distinct from p_expected then raise exception 'status_conflict' using errcode='40001'; end if;
 select display_name into actor_name from public.admin_members where user_id=auth.uid();
 update public.follow_ups set state='faite',completed_at=now(),completed_by=auth.uid(),completed_by_name=actor_name,revision=revision+1 where id=p_id;
 return task.revision+1;
end $$;
revoke all on function public.record_quote_sent(uuid,uuid,integer,date),public.plan_follow_up(uuid,uuid,date,uuid,text),public.complete_follow_up(uuid,integer) from public,anon;
grant execute on function public.record_quote_sent(uuid,uuid,integer,date),public.plan_follow_up(uuid,uuid,date,uuid,text),public.complete_follow_up(uuid,integer) to authenticated;

-- Preserve old status-only historical tools, but new cases must name a finalized version.
create or replace function public.advance_inquiry(p_id uuid,p_version int,p_status text) returns void language plpgsql security definer set search_path='' as $$
declare q public.inquiries;
begin
 if not public.is_admin() then raise exception 'forbidden'; end if;
 select * into strict q from public.inquiries where id=p_id for update;
 if q.project_details is not null and p_status in ('devis','acompte') then raise exception 'explicit_workflow_required' using errcode='22023'; end if;
 if q.status=p_status then return; end if;
 if q.version<>p_version or not ((q.status='nouvelle' and p_status in ('devis','sans_suite')) or (q.status='devis' and p_status in ('acompte','sans_suite'))) then raise exception 'status_conflict'; end if;
 update public.inquiries set status=p_status,version=version+1,deposit_received_at=case when p_status='acompte' then now() end,
 last_contact_at=case when p_status in ('devis','acompte') then now() else last_contact_at end where id=p_id;
 insert into public.inquiry_events(inquiry_id,actor_id,previous_status,new_status) values(p_id,auth.uid(),q.status,p_status);
end $$;

-- Never expire a case that now owns an immutable quote or follow-up history.
create or replace function public.collect_prospect_purges() returns setof text language plpgsql security definer set search_path='' as $$
declare q record;
begin
 for q in select i.id from public.inquiries i where i.deposit_received_at is null and i.last_contact_at<now()-interval '90 days'
 and not exists(select 1 from public.inquiry_quote_versions v where v.inquiry_id=i.id)
 and not exists(select 1 from public.follow_ups f where f.inquiry_id=i.id)
 order by i.last_contact_at limit 50 for update of i skip locked loop
  insert into benzart.object_purges(path) select private_path from public.inspiration_images where inquiry_id=q.id on conflict do nothing;
  delete from public.inquiries where id=q.id;
 end loop;
 return query select path from benzart.object_purges order by queued_at limit 100;
end $$;
