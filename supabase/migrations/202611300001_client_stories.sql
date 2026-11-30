create table public.client_stories (
  id uuid primary key,
  version integer not null default 1,
  model_id uuid references public.models(id),
  model_name text not null default '',
  language text not null check (language in ('fr','en','ar')),
  original text not null check (length(original) <= 3500),
  translations jsonb not null default '{}' check (jsonb_typeof(translations) = 'object'),
  first_name text not null default '' check (length(first_name) <= 80),
  city text not null default '' check (length(city) <= 100),
  dimensions text not null default '' check (length(dimensions) <= 120),
  photos uuid[] not null default '{}' check (cardinality(photos) <= 3),
  consent boolean not null default false,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  check (not published or (model_id is not null and consent and original ~ '[^[:space:]]' and cardinality(photos) >= 1))
);
alter table public.client_stories enable row level security;
revoke all on public.client_stories from public, anon, authenticated;
grant select on public.client_stories to anon, authenticated;
grant all on public.client_stories to service_role;
create policy story_read on public.client_stories for select to anon,authenticated
  using (published or public.is_admin());

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('temoignages','temoignages',false,8388608,array['image/webp']);

-- Seuls les objets réencodés par le serveur peuvent être rattachés au dossier qui les a reçus.
create function public.save_client_story(p_story jsonb) returns int
language plpgsql security definer set search_path='' as $$
declare
  sid uuid := (p_story->>'id')::uuid;
  expected int := (p_story->>'version')::int;
  model uuid := (p_story->>'model_id')::uuid;
  items uuid[] := array(select jsonb_array_elements_text(p_story->'photos')::uuid);
  old public.client_stories%rowtype;
  item uuid;
  name_of_model text;
  tr jsonb := (p_story->'translations') - (p_story->>'language');
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  select * into old from public.client_stories where id=sid for update;
  if cardinality(items)>3 then
    raise exception 'story_capacity:%', 3-coalesce(cardinality(old.photos),0);
  end if;
  if expected is distinct from coalesce(old.version,0) then raise exception 'status_conflict'; end if;
  if cardinality(items) <> (select count(distinct x) from unnest(items) x) then raise exception 'invalid_photo'; end if;
  if tr is null or jsonb_typeof(tr)<>'object' or exists (
    select from jsonb_each(tr) x where x.key not in ('fr','en','ar') or jsonb_typeof(x.value)<>'string' or length(tr->>x.key)>3500
  ) then raise exception 'invalid_translation'; end if;
  foreach item in array items loop
    if not exists(select from storage.objects where bucket_id='temoignages' and name=sid::text||'/'||item::text||'.webp'
       and (item=any(old.photos) or created_at>now()-interval '2 hours')) then raise exception 'invalid_photo'; end if;
  end loop;
  if model is not null then select name into strict name_of_model from public.models where id=model; end if;
  if (p_story->>'published')::boolean and (not coalesce((p_story->>'consent')::boolean,false)
     or model is null or coalesce(p_story->>'original','') !~ '[^[:space:]]' or cardinality(items)=0) then
    raise exception 'story_incomplete';
  end if;
  insert into public.client_stories as s
    (id,version,model_id,model_name,language,original,translations,first_name,city,dimensions,photos,consent,published)
    values (sid,expected+1,model,coalesce(name_of_model,''),p_story->>'language',p_story->>'original',tr,
      p_story->>'first_name',p_story->>'city',p_story->>'dimensions',items,(p_story->>'consent')::boolean,(p_story->>'published')::boolean)
  on conflict (id) do update set
    version=excluded.version,model_id=excluded.model_id,model_name=excluded.model_name,language=excluded.language,
    original=excluded.original,translations=excluded.translations,first_name=excluded.first_name,city=excluded.city,
    dimensions=excluded.dimensions,photos=excluded.photos,consent=excluded.consent,published=excluded.published
  where s.version=expected;
  if not found then raise exception 'status_conflict'; end if;
  return expected+1;
end $$;
revoke all on function public.save_client_story(jsonb) from public,anon;
grant execute on function public.save_client_story(jsonb) to authenticated;

create function public.unused_story_photo(object_name text) returns boolean
language sql stable security definer set search_path='' as $$
  select not exists(select from public.client_stories s where s.id::text=split_part(object_name,'/',1)
    and replace(split_part(object_name,'/',2),'.webp','')=any(s.photos::text[]))
$$;
revoke all on function public.unused_story_photo(text) from public,anon,authenticated;
grant execute on function public.unused_story_photo(text) to benzart_worker;
create policy story_cleanup_read on storage.objects for select to benzart_worker using
  (bucket_id='temoignages' and created_at<now()-interval '1 day' and public.unused_story_photo(name));
create policy story_cleanup_delete on storage.objects for delete to benzart_worker using
  (bucket_id='temoignages' and created_at<now()-interval '1 day' and public.unused_story_photo(name));
create function public.old_story_photos() returns setof text language sql stable security definer set search_path='' as $$
  select name from storage.objects where bucket_id='temoignages' and created_at<now()-interval '1 day'
    and public.unused_story_photo(name) order by created_at limit 50
$$;
revoke all on function public.old_story_photos() from public,anon,authenticated;
grant execute on function public.old_story_photos() to benzart_worker;
