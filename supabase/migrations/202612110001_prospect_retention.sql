alter table public.inquiries
  add column preservation_required boolean not null default false,
  add column disputed boolean not null default false;

create index prospect_retention_due on public.inquiries(last_contact_at,id)
  where deposit_received_at is null and not preservation_required and not disputed;

create view benzart.expired_prospects as
  select id, reference, last_contact_at
  from public.inquiries
  where deposit_received_at is null and not preservation_required and not disputed
    and last_contact_at <= now() - interval '90 days';

-- Keep existing contact dates. Future status changes do not constitute a client exchange.
create or replace function public.advance_inquiry(p_id uuid,p_version int,p_status text)
returns void language plpgsql security definer set search_path='' as $$
declare q public.inquiries;
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  select * into strict q from public.inquiries where id=p_id for update;
  if q.status=p_status then return; end if;
  if q.version<>p_version or not ((q.status='nouvelle' and p_status in ('devis','sans_suite')) or
    (q.status='devis' and p_status in ('acompte','sans_suite'))) then raise exception 'status_conflict'; end if;
  update public.inquiries set status=p_status,version=version+1,
    deposit_received_at=case when p_status='acompte' then now() end
  where id=p_id;
  insert into public.inquiry_events(inquiry_id,actor_id,previous_status,new_status)
    values(p_id,auth.uid(),q.status,p_status);
end $$;

create function public.set_inquiry_retention(p_id uuid,p_version int,p_preserve boolean,p_disputed boolean)
returns void language plpgsql security definer set search_path='' as $$
begin
  if not public.is_admin() then raise exception 'forbidden' using errcode='42501'; end if;
  update public.inquiries
    set preservation_required=p_preserve, disputed=p_disputed, version=version+1
    where id=p_id and version=p_version;
  if not found then raise exception 'status_conflict'; end if;
end $$;

revoke all on function public.set_inquiry_retention(uuid,int,boolean,boolean) from public,anon,authenticated;
grant execute on function public.set_inquiry_retention(uuid,int,boolean,boolean) to authenticated;

create or replace function public.collect_prospect_purges()
returns setof text language plpgsql security definer set search_path='' as $$
declare q record;
begin
  for q in select id from benzart.expired_prospects
    order by last_contact_at,id limit 50 for update skip locked loop
    insert into benzart.object_purges(path)
      select private_path from public.inspiration_images where inquiry_id=q.id
      on conflict do nothing;
    delete from public.inquiries where id=q.id;
  end loop;
  return query select path from benzart.object_purges order by queued_at,path limit 100;
end $$;

-- The report contains identifiers and counts, never contact details or free text.
create function public.preview_prospect_purges()
returns jsonb language sql stable security definer set search_path='' as $$
  select jsonb_build_object(
    'asOf', now(),
    'cutoff', now() - interval '90 days',
    'eligible', (select count(*) from benzart.expired_prospects),
    'requests', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', q.id, 'reference', q.reference, 'lastContactAt', q.last_contact_at,
        'quoteDraft', exists(select from public.inquiry_quote_drafts d where d.inquiry_id=q.id),
        'quoteVersions', array(select v.number from public.inquiry_quote_versions v where v.inquiry_id=q.id order by v.number),
        'events', (select count(*) from public.inquiry_events e where e.inquiry_id=q.id),
        'alerts', (select count(*) from public.notification_outbox a where a.inquiry_id=q.id),
        'submissionKeys', (select count(*) from benzart.submission_keys k where k.inquiry_id=q.id),
        'photos', coalesce((
          select jsonb_agg(jsonb_build_object('id', i.id, 'bucket', 'inspirations', 'path', i.private_path,
            'present', exists(select from storage.objects o where o.bucket_id='inspirations' and o.name=i.private_path)))
          from public.inspiration_images i where i.inquiry_id=q.id
        ), '[]'::jsonb)
      ) order by q.last_contact_at,q.id)
      from (select * from benzart.expired_prospects order by last_contact_at,id limit 50) q
    ), '[]'::jsonb),
    'queued', (select count(*) from benzart.object_purges),
    'queuedObjects', coalesce((
      select jsonb_agg(jsonb_build_object('bucket', 'inspirations', 'path', p.path,
        'present', exists(select from storage.objects o where o.bucket_id='inspirations' and o.name=p.path))
        order by p.queued_at,p.path)
      from (select * from benzart.object_purges order by queued_at,path limit 100) p
    ), '[]'::jsonb)
  )
$$;

revoke all on function public.preview_prospect_purges() from public,anon,authenticated;
grant execute on function public.preview_prospect_purges() to benzart_worker,service_role;
