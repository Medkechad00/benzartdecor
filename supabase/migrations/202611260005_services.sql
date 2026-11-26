-- Internal PostgREST roles. Server tokens are issued separately for intake and maintenance.
do $$ begin
 if not exists(select from pg_roles where rolname='benzart_intake') then create role benzart_intake nologin noinherit; end if;
 if not exists(select from pg_roles where rolname='benzart_worker') then create role benzart_worker nologin noinherit; end if;
end $$;
alter policy images_admin on public.inspiration_images to authenticated;
alter policy queue_admin on public.notification_outbox to authenticated;
alter policy catalog_images on storage.objects to anon,authenticated;
grant benzart_intake,benzart_worker to authenticator;
grant usage on schema public to benzart_intake,benzart_worker;
grant execute on function public.take_quota(text,int,int),public.submit_inquiry(uuid,text,jsonb,uuid,text),public.submission_result(uuid,text) to benzart_intake;
grant execute on function public.claim_alerts(int),public.collect_prospect_purges(),public.ack_object_purge(text) to benzart_worker;
grant select(id,inquiry_id,private_path,state,expires_at),delete on public.inspiration_images to benzart_worker;
create policy worker_expired_images on public.inspiration_images for select to benzart_worker using(state<>'rattachee' and expires_at<now());
create policy worker_drop_expired on public.inspiration_images for delete to benzart_worker using(state<>'rattachee' and expires_at<now());
grant select(id,lease_token,state,created_at),update(state,provider_id,lease_until,lease_token,next_attempt_at) on public.notification_outbox to benzart_worker;
create policy worker_queue on public.notification_outbox for select to benzart_worker using(true);
create policy worker_queue_result on public.notification_outbox for update to benzart_worker using(lease_token is not null) with check(lease_token is null);
grant usage on schema storage to benzart_worker;
grant select,delete on storage.objects to benzart_worker;
create function public.worker_can_remove(b text,p text) returns boolean language sql stable security definer set search_path='' as $$
 select (b='inspirations' and (exists(select from benzart.object_purges where path=p) or
 exists(select from public.inspiration_images i where i.private_path=p and i.state<>'rattachee' and i.expires_at<now())))
 or (b='temporaires' and exists(select from public.inspiration_images i where i.id::text=p and i.expires_at<now()))
$$;
revoke all on function public.worker_can_remove(text,text) from public, anon, authenticated;
grant execute on function public.worker_can_remove(text,text) to benzart_worker;
create policy maintenance_read on storage.objects for select to benzart_worker using(public.worker_can_remove(bucket_id,name));
create policy maintenance_remove on storage.objects for delete to benzart_worker using(public.worker_can_remove(bucket_id,name));
