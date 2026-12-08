alter table public.models add column published_at timestamptz;

create function benzart.record_model_publication() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.status = 'publie' and (tg_op = 'INSERT' or old.status <> 'publie') then
    new.published_at := statement_timestamp();
  elsif tg_op = 'UPDATE' then
    new.published_at := old.published_at;
  end if;
  return new;
end $$;

create trigger model_publication_date before insert or update on public.models
  for each row execute function benzart.record_model_publication();

create table public.catalogue_display (
  slot text primary key check (slot in ('home', 'dining-order', 'coffee-order', 'dining-photo', 'coffee-photo')),
  model_ids uuid[],
  photo_model_id uuid references public.models(id) on delete set null,
  photo_path text check (photo_path ~ '^[a-zA-Z0-9_-]+\.webp$'),
  version integer not null default 1,
  saved_at timestamptz not null default now(),
  check (slot <> 'home' or cardinality(model_ids) <= 6),
  check (slot in ('dining-photo', 'coffee-photo') or (photo_model_id is null and photo_path is null)),
  check (slot not in ('dining-photo', 'coffee-photo') or model_ids is null)
);

insert into public.catalogue_display(slot) values
  ('home'), ('dining-order'), ('coffee-order'), ('dining-photo'), ('coffee-photo');

create function benzart.touch_catalogue_display() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.version := old.version + 1;
  new.saved_at := statement_timestamp();
  return new;
end $$;

create trigger touch_catalogue_display before update on public.catalogue_display
  for each row execute function benzart.touch_catalogue_display();

alter table public.catalogue_display enable row level security;
create policy atelier_catalogue_display_select on public.catalogue_display for select to authenticated
  using ((select public.is_admin()));
create policy atelier_catalogue_display_update on public.catalogue_display for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
revoke all on public.catalogue_display from public, anon, authenticated;
grant select on public.catalogue_display to authenticated;
grant update (model_ids, photo_model_id, photo_path) on public.catalogue_display to authenticated;

create view public.published_catalogue_display as
  select d.slot, d.saved_at,
    case when d.model_ids is null then null else array(
      select choice.id from unnest(d.model_ids) with ordinality as choice(id, position)
      join public.models m on m.id = choice.id and m.status = 'publie'
      order by choice.position
    ) end as model_ids,
    m.id as photo_model_id,
    case when m.id is not null then d.photo_path end as photo_path
  from public.catalogue_display d
  left join public.models m on m.id = d.photo_model_id and m.status = 'publie'
    and m.category = case d.slot when 'dining-photo' then 'tables-a-manger' when 'coffee-photo' then 'tables-basses' end
    and m.config->'images' @> jsonb_build_array(jsonb_build_object('path', d.photo_path))
    and exists (select 1 from storage.objects where bucket_id = 'catalogue' and name = d.photo_path);

revoke all on public.published_catalogue_display from public, anon, authenticated;
grant select on public.published_catalogue_display to anon, authenticated, service_role;
