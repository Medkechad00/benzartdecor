-- No existing staff member gains management privileges implicitly.
alter table public.admin_members add column can_manage_staff boolean not null default false;
create function public.can_manage_staff() returns boolean language sql stable security definer set search_path='' as $$
 select public.is_admin() and exists(select 1 from public.admin_members where user_id=auth.uid() and active and can_manage_staff)
$$;
revoke all on function public.can_manage_staff() from public,anon;
grant execute on function public.can_manage_staff() to authenticated;
create table public.staff_invitations (
 id uuid primary key, email text not null unique check(email=lower(btrim(email)) and length(email)<=254),
 display_name text not null check(length(display_name) between 1 and 100),
 user_id uuid references auth.users on delete set null,
 state text not null check(state in ('sending','sent','delivery_failed','password_set','accepted')),
 created_by uuid not null references public.admin_members(user_id), created_at timestamptz not null default now(),
 expires_at timestamptz not null default now()+interval '1 day', sent_at timestamptz,
 lease uuid, lease_until timestamptz, attempts integer not null default 1,
 password_set_at timestamptz, accepted_at timestamptz
);
create table public.staff_management_events (
 id uuid primary key default gen_random_uuid(), actor_id uuid references auth.users on delete set null,
 target_user_id uuid references auth.users on delete set null,
 invitation_id uuid references public.staff_invitations on delete set null,
 action text not null, occurred_at timestamptz not null default now()
);
alter table public.staff_invitations enable row level security;
alter table public.staff_management_events enable row level security;
revoke all on public.staff_invitations,public.staff_management_events from public,anon,authenticated;
grant select on public.staff_invitations,public.staff_management_events to authenticated;
create policy managers on public.staff_invitations for select to authenticated using((select public.can_manage_staff()));
create policy managers on public.staff_management_events for select to authenticated using((select public.can_manage_staff()));

create function public.reserve_staff_invitation(p_key uuid,p_email text,p_name text,p_resend boolean default false) returns jsonb
language plpgsql security definer set search_path='' as $$
declare inv public.staff_invitations; uid uuid; next_lease uuid; v_email text:=lower(btrim(p_email));
begin
 if not public.can_manage_staff() then raise exception 'forbidden' using errcode='42501'; end if;
 if p_key is null or v_email is null or v_email !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' or length(v_email)>254
 or p_name is null or length(btrim(p_name)) not between 1 and 100 then raise exception 'invalid_invitation' using errcode='22023'; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(v_email,19));
 select * into inv from public.staff_invitations where id=p_key for update;
 if found and (inv.email<>v_email or inv.display_name<>btrim(p_name)) then raise exception 'key_conflict' using errcode='40001'; end if;
 if inv.id is null then select * into inv from public.staff_invitations where email=v_email for update; end if;
 select id into uid from auth.users where lower(auth.users.email)=v_email;
 if uid is not null and (inv.id is null or exists(select 1 from public.admin_members where user_id=uid and active)
 or not exists(select 1 from auth.users where id=uid and invited_at is not null and raw_user_meta_data->>'atelier_invitation_id'=inv.id::text))
 then raise exception 'existing_account' using errcode='40001'; end if;
 if inv.id is not null then
  if inv.display_name<>btrim(p_name) then raise exception 'invitation_conflict' using errcode='40001'; end if;
  if inv.state='accepted' or (inv.state='password_set' and p_resend is not true and inv.expires_at>now()) then return jsonb_build_object('id',inv.id,'state',inv.state,'send',false); end if;
  if inv.state='sending' and inv.lease_until>now() then return jsonb_build_object('id',inv.id,'state','sending','send',false); end if;
  if inv.state='sent' and inv.expires_at>now() and p_resend is not true then return jsonb_build_object('id',inv.id,'state','sent','send',false); end if;
  if inv.expires_at<=now() and p_resend is not true then return jsonb_build_object('id',inv.id,'state','expired','send',false); end if;
  -- Do not let an equivalent retry send another message after confirmed delivery.
  if inv.state='sent' and inv.sent_at>now()-interval '1 minute' then return jsonb_build_object('id',inv.id,'state','sent','send',false); end if;
 end if;
 next_lease:=gen_random_uuid();
 if inv.id is null then
  insert into public.staff_invitations(id,email,display_name,created_by,state,lease,lease_until)
  values(p_key,v_email,btrim(p_name),auth.uid(),'sending',next_lease,now()+interval '90 seconds') returning * into inv;
 else
  update public.staff_invitations set state='sending',lease=next_lease,lease_until=now()+interval '90 seconds',attempts=attempts+1,expires_at=now()+interval '1 day' where id=inv.id;
 end if;
 insert into public.staff_management_events(actor_id,invitation_id,action) values(auth.uid(),inv.id,'invitation_requested');
 return jsonb_build_object('id',inv.id,'state','sending','send',true,'lease',next_lease,'existingUser',uid);
end $$;

create function public.finish_staff_invitation(p_id uuid,p_lease uuid,p_delivered boolean) returns text
language plpgsql security definer set search_path='' as $$
declare inv public.staff_invitations; uid uuid; next_state text;
begin
 if not public.can_manage_staff() then raise exception 'forbidden' using errcode='42501'; end if;
 select * into strict inv from public.staff_invitations where id=p_id for update;
 if inv.lease is distinct from p_lease or inv.state<>'sending' then return inv.state; end if;
 select u.id into uid from auth.users u where lower(u.email)=inv.email and u.invited_at is not null and u.raw_user_meta_data->>'atelier_invitation_id'=inv.id::text;
 if uid is not null then
  insert into public.admin_members(user_id,active,display_name) values(uid,false,inv.display_name) on conflict(user_id) do nothing;
 end if;
 next_state:=case when p_delivered is true and uid is not null then 'sent' else 'delivery_failed' end;
 update public.staff_invitations set user_id=uid,state=next_state,lease=null,lease_until=null,sent_at=case when next_state='sent' then now() else sent_at end where id=inv.id;
 insert into public.staff_management_events(actor_id,target_user_id,invitation_id,action) values(auth.uid(),uid,inv.id,case when next_state='sent' then 'invitation_sent' else 'invitation_delivery_failed' end);
 return next_state;
end $$;
revoke all on function public.reserve_staff_invitation(uuid,text,text,boolean),public.finish_staff_invitation(uuid,uuid,boolean) from public,anon;
grant execute on function public.reserve_staff_invitation(uuid,text,text,boolean),public.finish_staff_invitation(uuid,uuid,boolean) to authenticated;

-- Only the narrow intake identity may resolve a recovery address. Never public.
create function public.recoverable_staff(p_email text) returns uuid language sql stable security definer set search_path='' as $$
 select u.id from auth.users u join public.admin_members m on m.user_id=u.id
 where m.active and lower(u.email)=lower(btrim(p_email))
$$;
revoke all on function public.recoverable_staff(text) from public,anon,authenticated;
grant execute on function public.recoverable_staff(text) to benzart_intake;

-- Minimal self-only state; a valid invite session cannot read private records.
create function public.staff_link_state() returns jsonb language plpgsql security definer set search_path='' as $$
declare inv public.staff_invitations; usr auth.users;
begin
 if not exists(select 1 from auth.sessions s where s.user_id=auth.uid() and s.id::text=auth.jwt()->>'session_id' and (s.not_after is null or s.not_after>now())) then raise exception 'session_expired' using errcode='42501'; end if;
 if exists(select 1 from public.admin_members where user_id=auth.uid() and active) then return jsonb_build_object('eligible',true,'invitation',false,'mayLogin',true); end if;
 select * into usr from auth.users where id=auth.uid();
 select i.* into inv from public.staff_invitations i join public.admin_members manager on manager.user_id=i.created_by
 where i.email=lower(usr.email) and i.id::text=usr.raw_user_meta_data->>'atelier_invitation_id'
 and manager.active and manager.can_manage_staff and i.expires_at>now() and i.state<>'accepted'
 and usr.invited_at is not null and usr.email_confirmed_at is not null for update of i;
 if inv.id is null then return jsonb_build_object('eligible',false,'invitation',false,'mayLogin',false); end if;
 if inv.user_id is null then
  update public.staff_invitations set user_id=auth.uid() where id=inv.id;
  insert into public.admin_members(user_id,active,display_name) values(auth.uid(),false,inv.display_name) on conflict(user_id) do nothing;
 end if;
 return jsonb_build_object('eligible',true,'invitation',true,'mayLogin',inv.state='password_set');
end $$;
revoke all on function public.staff_link_state() from public,anon;
grant execute on function public.staff_link_state() to authenticated;

create function public.finish_staff_password(p_user uuid,p_invitation boolean) returns void language plpgsql security definer set search_path='' as $$
declare inv public.staff_invitations;
begin
 if auth.role() is distinct from 'service_role' then raise exception 'forbidden' using errcode='42501'; end if;
 if p_invitation is true then
  select i.* into strict inv from public.staff_invitations i join public.admin_members manager on manager.user_id=i.created_by
  where i.user_id=p_user and i.state in ('sending','sent','delivery_failed','password_set') and i.expires_at>now() and manager.active and manager.can_manage_staff for update of i;
  update public.staff_invitations set state='password_set',password_set_at=coalesce(password_set_at,now()) where id=inv.id;
 else
  if not exists(select 1 from public.admin_members where user_id=p_user and active) then raise exception 'forbidden' using errcode='42501'; end if;
 end if;
 -- Immediate invalidation also protects direct SQL/RPC with an unexpired old JWT.
 delete from auth.sessions where user_id=p_user;
 insert into public.staff_management_events(actor_id,target_user_id,invitation_id,action) values(p_user,p_user,inv.id,case when p_invitation then 'invitation_password_set' else 'password_recovered' end);
end $$;
revoke all on function public.finish_staff_password(uuid,boolean) from public,anon,authenticated;
grant execute on function public.finish_staff_password(uuid,boolean) to service_role;

create function public.finish_staff_onboarding() returns boolean language plpgsql security definer set search_path='' as $$
declare inv public.staff_invitations;
begin
 if auth.jwt()->>'aal' is distinct from 'aal2' or not exists(select 1 from auth.sessions s where s.user_id=auth.uid() and s.id::text=auth.jwt()->>'session_id' and (s.not_after is null or s.not_after>now())) then raise exception 'forbidden' using errcode='42501'; end if;
 if exists(select 1 from public.admin_members where user_id=auth.uid() and active) then return true; end if;
 select i.* into inv from public.staff_invitations i join public.admin_members manager on manager.user_id=i.created_by
 where i.user_id=auth.uid() and i.state='password_set' and i.expires_at>now() and manager.active and manager.can_manage_staff for update of i;
 if inv.id is null then raise exception 'invitation_expired' using errcode='42501'; end if;
 update public.admin_members set active=true,can_manage_staff=false where user_id=auth.uid() and not active;
 update public.staff_invitations set state='accepted',accepted_at=now() where id=inv.id;
 insert into public.staff_management_events(actor_id,target_user_id,invitation_id,action) values(auth.uid(),auth.uid(),inv.id,'staff_onboarded');
 return public.is_admin();
end $$;
revoke all on function public.finish_staff_onboarding() from public,anon;
grant execute on function public.finish_staff_onboarding() to authenticated;
