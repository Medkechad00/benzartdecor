create table benzart.object_purges(path text primary key, queued_at timestamptz not null default now());
create function public.collect_prospect_purges() returns setof text language plpgsql security definer set search_path='' as $$
declare q record;
begin
 for q in select id from public.inquiries where deposit_received_at is null and last_contact_at<now()-interval '90 days' order by last_contact_at limit 50 for update skip locked loop
 insert into benzart.object_purges(path) select private_path from public.inspiration_images where inquiry_id=q.id on conflict do nothing;
 delete from public.inquiries where id=q.id;
 end loop;
 return query select path from benzart.object_purges order by queued_at limit 100;
end $$;
create function public.ack_object_purge(p_path text) returns void language sql security definer set search_path='' as $$
 delete from benzart.object_purges where path=p_path
$$;
create function public.record_contact(p_id uuid,p_version int) returns void language plpgsql security definer set search_path='' as $$
begin
 if not public.is_admin() then raise exception 'forbidden'; end if;
 update public.inquiries set last_contact_at=now(), version=version+1 where id=p_id and version=p_version and deposit_received_at is null;
 if not found then raise exception 'status_conflict'; end if;
end $$;
revoke all on function public.collect_prospect_purges(),public.ack_object_purge(text),public.record_contact(uuid,int) from public,anon,authenticated;
grant execute on function public.collect_prospect_purges(),public.ack_object_purge(text) to service_role;
grant execute on function public.record_contact(uuid,int) to authenticated;
