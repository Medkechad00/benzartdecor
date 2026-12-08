create table public.guides (
  id uuid primary key default gen_random_uuid(),
  kind text unique check (kind in ('budget','guide','material','coffeeGuide','abroad')),
  position integer not null default 60 check (position between 0 and 9999),
  created_at timestamptz not null default now()
);

create table public.guide_translations (
  guide_id uuid not null references public.guides(id) on delete cascade,
  language text not null check (language in ('fr','en','ar')),
  slug text not null check (char_length(slug) <= 90 and slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  slug_locked boolean not null default false,
  draft jsonb not null check (jsonb_typeof(draft) = 'object'),
  published jsonb check (jsonb_typeof(published) = 'object'),
  version integer not null default 1,
  primary key (guide_id, language),
  unique (language, slug),
  check (published is null or slug_locked)
);

create function benzart.keep_guide_slug() returns trigger language plpgsql set search_path = '' as $$
begin
  if old.slug_locked and (not new.slug_locked or new.slug <> old.slug) then
    raise exception 'L’URL publiée d’un guide est conservée.' using errcode = '23514';
  end if;
  return new;
end;
$$;

create trigger keep_guide_slug before update on public.guide_translations
  for each row execute function benzart.keep_guide_slug();

create table public.guide_placements (
  id integer primary key default 1 check (id = 1),
  home_first uuid references public.guides(id) on delete set null,
  home_second uuid references public.guides(id) on delete set null,
  dining uuid references public.guides(id) on delete set null,
  coffee uuid references public.guides(id) on delete set null,
  version integer not null default 1,
  check (home_first is distinct from home_second or home_first is null)
);

alter table public.guides enable row level security;
alter table public.guide_translations enable row level security;
alter table public.guide_placements enable row level security;
create policy atelier_guides on public.guides for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy atelier_guide_translations on public.guide_translations for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy atelier_guide_placements on public.guide_placements for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

revoke all on public.guides, public.guide_translations, public.guide_placements from anon, authenticated;
grant select, insert, update on public.guides, public.guide_translations, public.guide_placements to authenticated;
grant all on public.guides, public.guide_translations, public.guide_placements to service_role;

-- Deliberately expose only the public snapshot; the admin tables retain their own RLS.
create view public.published_guides as
  select g.id, g.kind, g.position, t.language, t.slug, t.published as content,
    case when p.home_first = g.id then 1 when p.home_second = g.id then 2 end as home_slot,
    coalesce(p.dining = g.id, false) as dining, coalesce(p.coffee = g.id, false) as coffee
  from public.guides g join public.guide_translations t on t.guide_id = g.id
  left join public.guide_placements p on p.id = 1
  where t.published is not null;

revoke all on public.published_guides from anon, authenticated;
grant select on public.published_guides to anon, authenticated, service_role;

-- Reuse the private catalogue bucket. Only a published snapshot opens an uploaded object.
create policy published_guide_images on storage.objects for select to anon, authenticated
  using (bucket_id = 'catalogue' and exists (
    select 1 from public.published_guides g
    where g.content #>> '{photo,path}' = storage.objects.name
       or g.content #>> '{cardPhoto,path}' = storage.objects.name
  ));
