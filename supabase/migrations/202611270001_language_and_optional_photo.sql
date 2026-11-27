alter table public.inquiries add column language text not null default 'fr' check(language in ('fr','en','ar'));

create or replace function public.submit_inquiry(p_key uuid,p_digest text,p_data jsonb,p_image uuid,p_owner text)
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
 perform 1 from public.models partner
 where partner.id=(p_data->'snapshot'->>'duoId')::uuid
   and partner.status='publie' and partner.id<>m.id
   and m.config->>'duo'=partner.id::text and partner.config->>'duo'=m.id::text
   and partner.name=p_data->'snapshot'->>'duoName'
 for share;
 if not found then raise exception 'selection_changed'; end if; end if;
 end if;
 insert into public.inquiries(channel,phone,note,model_id,snapshot,source,landing_path,created_by,language)
 values(p_data->>'channel',p_data->>'phone',p_data->>'note',(p_data->>'model_id')::uuid,p_data->'snapshot',p_data->>'source',p_data->>'landing_path',(p_data->>'actor')::uuid,coalesce(p_data->>'language','fr')) returning * into q;
 if p_image is not null then
 update public.inspiration_images set state='rattachee',inquiry_id=q.id where id=p_image and owner_hash=p_owner and state='validee' and expires_at>now();
 if not found then raise exception 'invalid_photo'; end if;
 end if;
 insert into public.inquiry_events(inquiry_id,actor_id,new_status) values(q.id,q.created_by,'nouvelle');
 insert into public.notification_outbox(inquiry_id) values(q.id);
 update benzart.submission_keys set inquiry_id=q.id where key=p_key;
 return q.reference;
end $$;

drop function public.activity_report(timestamptz);
create function public.activity_report(p_after timestamptz)
returns table(category text, model text, language text, source text, requests bigint, quotes bigint, deposits bigint)
language sql stable security invoker set search_path='' as $$
 select coalesce(m.category,'sur-mesure'), coalesce(q.snapshot->>'model','—'), q.language, q.source, count(*),
 count(*) filter(where exists(select from public.inquiry_events e where e.inquiry_id=q.id and e.new_status='devis')),
 count(*) filter(where q.deposit_received_at is not null)
 from public.inquiries q left join public.models m on m.id=q.model_id
 where public.is_admin() and q.created_at>=p_after group by 1,2,3,4 order by 1,2,3,4
$$;
revoke all on function public.activity_report(timestamptz) from public,anon;
grant execute on function public.activity_report(timestamptz) to authenticated;
