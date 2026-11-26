-- Retire uniquement les deux liens hérités de la démo initiale.
-- Une association retirée ou modifiée puis recréée par l'atelier est conservée.
with legacy(id, slug, partner) as (
  values
    ('bd000000-0000-4000-8000-000000000001'::uuid, 'ronde-fumee', 'bd000000-0000-4000-8000-000000000007'),
    ('bd000000-0000-4000-8000-000000000007'::uuid, 'ronde-en-noyer', 'bd000000-0000-4000-8000-000000000001')
)
update public.models m
set config=jsonb_set(m.config, '{duo}', 'null')
from legacy l
where m.id=l.id and m.slug=l.slug and m.config->>'duo'=l.partner
  and not exists (
    select 1 from benzart.model_revisions r where r.model_id=m.id
      and (r.record->'config'->>'duo') is distinct from l.partner
  );

-- Verrouiller et revérifier la paire dans la transaction qui mémorise le devis.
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
