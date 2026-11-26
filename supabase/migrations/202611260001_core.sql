create schema if not exists benzart;
revoke all on schema benzart from public, anon, authenticated;
create table public.admin_members (
 user_id uuid primary key references auth.users on delete cascade, active boolean not null default true
);
create function public.is_admin() returns boolean language sql stable security definer set search_path='' as $$
 select coalesce(auth.jwt()->>'aal'='aal2',false) and exists(select from public.admin_members where user_id=auth.uid() and active)
$$;
create table public.models (
 id uuid primary key default gen_random_uuid(), category text not null check(category in ('tables-basses','tables-a-manger')),
 slug text not null check(slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), name text not null check(length(name) between 2 and 100),
 status text not null check(status in ('brouillon','publie','retire')), config jsonb not null,
 version integer not null default 1, created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 unique(category,slug), check(jsonb_typeof(config)='object')
);
create index published_category on public.models(category,created_at,id) where status='publie';
-- Each catalogue revision is one aggregate: its images, finishes, links and price rows change together.
create table benzart.model_revisions(model_id uuid references public.models, version integer, record jsonb not null, archived_at timestamptz default now(), primary key(model_id,version));
create function benzart.archive_model() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if old.slug<>new.slug or old.category<>new.category then raise exception 'stable_url'; end if;
 insert into benzart.model_revisions values(old.id,old.version,to_jsonb(old),now());
 new.version=old.version+1; new.updated_at=now(); return new;
end $$;
create trigger model_version before update on public.models for each row execute function benzart.archive_model();
create table public.site_settings(
 id integer primary key default 1 check(id=1), whatsapp text check(whatsapp ~ '^\+[1-9][0-9]{7,14}$'),
 email text not null default 'contact@benzartdecor.com', instagram text, version integer not null default 1
);
insert into public.site_settings(id) values(1);
create table public.inquiries(
 id uuid primary key default gen_random_uuid(), reference text unique not null default ('BD-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,14))),
 channel text not null check(channel in ('catalogue','inspiration','whatsapp')), status text not null default 'nouvelle' check(status in ('nouvelle','devis','acompte','sans_suite')),
 phone text not null check(phone ~ '^\+[1-9][0-9]{7,14}$'), note text not null default '' check(length(note)<=1500),
 model_id uuid references public.models, snapshot jsonb not null, source text not null, landing_path text not null,
 created_by uuid references auth.users, deposit_received_at timestamptz, version int not null default 1,
 created_at timestamptz not null default now(), last_contact_at timestamptz not null default now(),
 check((status='acompte')=(deposit_received_at is not null))
);
create index inquiry_queue on public.inquiries(status,created_at desc,id desc);
create index inquiry_phone on public.inquiries(phone,created_at desc);
create index inquiry_recent on public.inquiries(created_at desc,id desc);
create table public.inspiration_images(
 id uuid primary key default gen_random_uuid(), owner_hash text not null, private_path text not null unique,
 state text not null default 'temporaire' check(state in ('temporaire','validee','rattachee')),
 expires_at timestamptz not null default now()+interval '15 minutes', inquiry_id uuid unique references public.inquiries on delete cascade
);
create table public.inquiry_events(
 id bigint generated always as identity primary key, inquiry_id uuid not null references public.inquiries on delete cascade,
 actor_id uuid references auth.users, previous_status text, new_status text not null, occurred_at timestamptz not null default now()
);
create table benzart.submission_keys(key uuid primary key,digest text not null,inquiry_id uuid references public.inquiries on delete cascade);
create table public.notification_outbox(
 id uuid primary key default gen_random_uuid(), inquiry_id uuid unique not null references public.inquiries on delete cascade,
 state text not null default 'attente', attempts int not null default 0, next_attempt_at timestamptz default now(),
 lease_token uuid, lease_until timestamptz, provider_id text, created_at timestamptz not null default now()
);
create index outbox_due on public.notification_outbox(next_attempt_at) where state<>'envoyee';
create table benzart.rate_windows(bucket text primary key, hits integer not null, until_at timestamptz not null);
do $$ declare t text; begin
 foreach t in array array['admin_members','models','site_settings','inquiries','inspiration_images','inquiry_events','notification_outbox'] loop
 execute format('alter table public.%I enable row level security',t);
 execute format('revoke all on public.%I from public,anon,authenticated',t);
 end loop;
end $$;
grant select on public.models, public.site_settings to anon,authenticated;
grant select on public.admin_members,public.inquiries,public.inquiry_events,public.inspiration_images,public.notification_outbox to authenticated;
create policy own_membership on public.admin_members for select to authenticated using(user_id=auth.uid());
create policy catalogue on public.models for select using(status='publie' or public.is_admin());
create policy contacts on public.site_settings for select using(true);
create policy inquiries_admin on public.inquiries for select using(public.is_admin());
create policy events_admin on public.inquiry_events for select using(public.is_admin());
create policy images_admin on public.inspiration_images for select using(public.is_admin());
create policy queue_admin on public.notification_outbox for select using(public.is_admin());
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values
('catalogue','catalogue',false,8388608,array['image/webp']),
('inspirations','inspirations',false,8388608,array['image/webp']),
('temporaires','temporaires',false,8388608,array['image/webp','image/png','image/jpeg']);
create policy catalog_images on storage.objects for select using(bucket_id='catalogue' and
 (public.is_admin() or exists(select from public.models m where m.status='publie' and m.config->'images' @> jsonb_build_array(jsonb_build_object('path',name)))));
create policy attached_images on storage.objects for select to authenticated using(bucket_id='inspirations' and public.is_admin()
 and exists(select from public.inspiration_images i where i.private_path=name and i.state='rattachee'));
create function public.take_quota(p_bucket text,p_limit int,p_seconds int) returns boolean language plpgsql security definer set search_path='' as $$
declare n int;
begin
 insert into benzart.rate_windows as w values(p_bucket,1,now()+make_interval(secs=>p_seconds))
 on conflict(bucket) do update set hits=case when w.until_at<=now() then 1 else w.hits+1 end,
 until_at=case when w.until_at<=now() then excluded.until_at else w.until_at end returning hits into n;
 delete from benzart.rate_windows where until_at<now()-interval '1 hour';
 return n<=p_limit;
end $$;
create function public.submit_inquiry(p_key uuid,p_digest text,p_data jsonb,p_image uuid,p_owner text)
returns text language plpgsql security definer set search_path='' as $$
declare prior benzart.submission_keys; q public.inquiries; m public.models;
begin
 insert into benzart.submission_keys(key,digest) values(p_key,p_digest) on conflict do nothing;
 select * into prior from benzart.submission_keys where key=p_key for update;
 if prior.digest<>p_digest then raise exception 'key_conflict'; end if;
 if prior.inquiry_id is not null then return (select reference from public.inquiries where id=prior.inquiry_id); end if;
 if p_data->>'channel'='catalogue' then
 select * into m from public.models where id=(p_data->>'model_id')::uuid for share;
 if not found or m.status<>'publie' or m.version<>(p_data->>'version')::int then raise exception 'selection_changed'; end if;
 if p_data->'snapshot'->>'duoId' is not null then
 perform 1 from public.models where id=(p_data->'snapshot'->>'duoId')::uuid and status='publie' for share;
 if not found then raise exception 'selection_changed'; end if; end if;
 end if;
 insert into public.inquiries(channel,phone,note,model_id,snapshot,source,landing_path,created_by)
 values(p_data->>'channel',p_data->>'phone',p_data->>'note',(p_data->>'model_id')::uuid,p_data->'snapshot',p_data->>'source',p_data->>'landing_path',(p_data->>'actor')::uuid) returning * into q;
 if p_image is not null then
 update public.inspiration_images set state='rattachee',inquiry_id=q.id where id=p_image and owner_hash=p_owner and state='validee' and expires_at>now();
 if not found then raise exception 'invalid_photo'; end if;
 elsif q.channel='inspiration' then raise exception 'invalid_photo'; end if;
 insert into public.inquiry_events(inquiry_id,actor_id,new_status) values(q.id,q.created_by,'nouvelle');
 insert into public.notification_outbox(inquiry_id) values(q.id);
 update benzart.submission_keys set inquiry_id=q.id where key=p_key;
 return q.reference;
end $$;
create function public.submission_result(p_key uuid,p_digest text) returns text language plpgsql security definer set search_path='' as $$
declare k benzart.submission_keys;
begin select * into k from benzart.submission_keys where key=p_key;
 if found and k.digest<>p_digest then raise exception 'key_conflict'; end if;
 return (select reference from public.inquiries where id=k.inquiry_id);
end $$;
create function public.advance_inquiry(p_id uuid,p_version int,p_status text) returns void language plpgsql security definer set search_path='' as $$
declare q public.inquiries;
begin
 if not public.is_admin() then raise exception 'forbidden'; end if;
 select * into strict q from public.inquiries where id=p_id for update;
 if q.status=p_status then return; end if;
 if q.version<>p_version or not ((q.status='nouvelle' and p_status in ('devis','sans_suite')) or
 (q.status='devis' and p_status in ('acompte','sans_suite'))) then raise exception 'status_conflict'; end if;
 update public.inquiries set status=p_status,version=version+1,deposit_received_at=case when p_status='acompte' then now() end,
 last_contact_at=case when p_status in ('devis','acompte') then now() else last_contact_at end where id=p_id;
 insert into public.inquiry_events(inquiry_id,actor_id,previous_status,new_status) values(p_id,auth.uid(),q.status,p_status);
end $$;
create function public.claim_alerts(p_batch int) returns table(id uuid,reference text,lease uuid,attempt int)
language sql security definer set search_path='' as $$
 with due as (select n.id from public.notification_outbox n where n.state<>'envoyee' and n.next_attempt_at<=now()
 and (n.lease_until is null or n.lease_until<now()) order by n.created_at limit least(p_batch,10) for update skip locked),
 claimed as (update public.notification_outbox n set attempts=attempts+1,lease_token=gen_random_uuid(),lease_until=now()+interval '2 minutes'
 from due where n.id=due.id returning n.*)
 select c.id,q.reference,c.lease_token,c.attempts from claimed c join public.inquiries q on q.id=c.inquiry_id
$$;
do $$ declare fn regprocedure;
begin
 for fn in select p.oid::regprocedure from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname in
 ('is_admin','take_quota','submit_inquiry','submission_result','advance_inquiry','claim_alerts') loop
 execute format('revoke all on function %s from public,anon,authenticated',fn);
 execute format('grant execute on function %s to service_role',fn);
 end loop;
end $$;
grant execute on function public.is_admin() to anon,authenticated;
grant execute on function public.advance_inquiry(uuid,int,text) to authenticated;
