-- Include curated collection/home display choices in the same MVCC snapshot.
create or replace function public.bz_public_build_snapshot() returns jsonb
language sql stable security invoker set search_path = public, pg_catalog as $$
  select jsonb_build_object(
    'models', coalesce((select jsonb_agg(to_jsonb(m) order by m.created_at,m.id) from
      (select id,category,slug,name,config,version,status,created_at,published_at from public.models where status='publie') m), '[]'::jsonb),
    'site_settings', coalesce((select jsonb_agg(to_jsonb(s)) from
      (select whatsapp,email,instagram,pinterest,version from public.site_settings where id=1) s), '[]'::jsonb),
    'client_stories', coalesce((select jsonb_agg(to_jsonb(s) order by s.created_at desc,s.id)
      from public.client_stories s where s.published), '[]'::jsonb),
    'published_guides', coalesce((select jsonb_agg(to_jsonb(g) order by g.position,g.id,g.language)
      from public.published_guides g), '[]'::jsonb),
    'published_catalogue_display', coalesce((select jsonb_agg(to_jsonb(d) order by d.slot)
      from public.published_catalogue_display d), '[]'::jsonb),
    'published_order_content', coalesce((select jsonb_agg(to_jsonb(o) order by o.slot)
      from public.published_order_content o), '[]'::jsonb)
  );
$$;
