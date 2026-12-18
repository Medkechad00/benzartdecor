-- Slice 1: staff-only WhatsApp intake. Historical inquiries and quotes are unchanged.
alter table public.admin_members add column display_name text not null default 'Membre atelier' check(length(display_name) between 1 and 100);
create table public.contacts (
 id uuid primary key default gen_random_uuid(), phone_e164 text not null unique check(phone_e164 ~ '^\+[1-9][0-9]{7,14}$'),
 display_name text not null default '' check(length(display_name)<=100), created_at timestamptz not null default now()
);
alter table public.contacts enable row level security;
revoke all on public.contacts from public,anon,authenticated;
grant select on public.contacts to authenticated;
create policy atelier_contacts on public.contacts for select to authenticated using((select public.is_admin()));
alter table public.inquiries add column contact_id uuid references public.contacts;
alter table public.inquiries add column assigned_to uuid references public.admin_members(user_id);
alter table public.inquiries add column project_details jsonb check(project_details is null or jsonb_typeof(project_details)='object');
create index inquiry_contact on public.inquiries(contact_id);
create index inquiry_assignee on public.inquiries(assigned_to,status,created_at desc);
create function public.atelier_staff() returns table(user_id uuid,display_name text)
language plpgsql security definer set search_path='' as $$
begin
 if not public.is_admin() then raise exception 'forbidden' using errcode='42501'; end if;
 return query select m.user_id,m.display_name from public.admin_members m where active order by m.display_name,m.user_id;
end $$;
create function public.create_whatsapp_case(p_key uuid,p_phone text,p_details jsonb,p_distinct boolean default false)
returns text language plpgsql security definer set search_path='' as $$
declare k benzart.submission_keys; q public.inquiries; cid uuid; assignee uuid; digest text;
begin
 if not public.is_admin() then raise exception 'forbidden' using errcode='42501'; end if;
 if p_phone is null or p_phone !~ '^\+[1-9][0-9]{7,14}$' or jsonb_typeof(p_details) is distinct from 'object'
 or coalesce(length(p_details->>'brief'),0) not between 1 and 1500
 or coalesce(length(p_details->>'project_label'),0) not between 1 and 150
 or coalesce(length(p_details->>'display_name'),0)>100
 or coalesce(length(p_details->>'dimensions'),0)>200 or coalesce(length(p_details->>'finish'),0)>200
 or coalesce(length(p_details->>'base'),0)>100 or coalesce(length(p_details->>'city'),0)>100
 or coalesce(length(p_details->>'country'),0)>100 or coalesce(length(p_details->>'internal_notes'),0)>1500
 or coalesce(p_details->>'language','fr') not in ('fr','en','ar') then raise exception 'invalid_case' using errcode='22023'; end if;
 digest:=md5(jsonb_build_object('actor',auth.uid(),'phone',p_phone,'details',p_details,'distinct',p_distinct)::text);
 insert into benzart.submission_keys(key,digest) values(p_key,digest) on conflict do nothing;
 select * into k from benzart.submission_keys where key=p_key for update;
 if k.digest<>digest then raise exception 'key_conflict'; end if;
 if k.inquiry_id is not null then return (select reference from public.inquiries where id=k.inquiry_id); end if;
 assignee:=coalesce(nullif(p_details->>'assigned_to','')::uuid,auth.uid());
 perform 1 from public.admin_members where user_id=assignee and active for share;
 if not found then raise exception 'inactive_assignee' using errcode='22023'; end if;
 insert into public.contacts(phone_e164,display_name) values(p_phone,coalesce(p_details->>'display_name',''))
 on conflict(phone_e164) do nothing;
 select id into cid from public.contacts where phone_e164=p_phone for update;
 if p_distinct is not true and exists(select 1 from public.inquiries where phone=p_phone) then raise exception 'distinct_project_required' using errcode='40001'; end if;
 insert into public.inquiries(channel,phone,note,snapshot,source,landing_path,created_by,language,contact_id,assigned_to,project_details)
 values('whatsapp',p_phone,p_details->>'brief',jsonb_build_object('dimensions',nullif(p_details->>'dimensions','')),'inconnue','/',auth.uid(),coalesce(p_details->>'language','fr'),cid,assignee,p_details)
 returning * into q;
 insert into public.inquiry_events(inquiry_id,actor_id,new_status) values(q.id,auth.uid(),'nouvelle');
 update benzart.submission_keys set inquiry_id=q.id where key=p_key;
 return q.reference;
end $$;
revoke all on function public.atelier_staff(), public.create_whatsapp_case(uuid,text,jsonb,boolean) from public,anon;
grant execute on function public.atelier_staff(), public.create_whatsapp_case(uuid,text,jsonb,boolean) to authenticated;

-- Close the old internal receiver as well as the HTTP route; keep its read-only
-- idempotency lookup and every historical row intact. Existing staff tools can
-- still call submit() only with a verified actor and the WhatsApp channel.
alter function public.submit_inquiry(uuid,text,jsonb,uuid,text) rename to submit_inquiry_legacy;
revoke all on function public.submit_inquiry_legacy(uuid,text,jsonb,uuid,text) from public,anon,authenticated,benzart_intake;
create function public.submit_inquiry(p_key uuid,p_digest text,p_data jsonb,p_image uuid,p_owner text)
returns text language plpgsql security definer set search_path='' as $$
begin
 if p_data->>'channel' is distinct from 'whatsapp' or nullif(p_data->>'actor','') is null
 or not exists(select 1 from public.admin_members where user_id=(p_data->>'actor')::uuid and active) then
 raise exception 'public_intake_closed' using errcode='42501'; end if;
 return public.submit_inquiry_legacy(p_key,p_digest,p_data,p_image,p_owner);
end $$;
revoke all on function public.submit_inquiry(uuid,text,jsonb,uuid,text) from public,anon,authenticated;
grant execute on function public.submit_inquiry(uuid,text,jsonb,uuid,text) to benzart_intake;
