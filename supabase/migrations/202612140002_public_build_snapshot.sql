-- One invoker-rights MVCC statement for all public build data. No drafts or sessions.
create function public.bz_public_build_snapshot() returns jsonb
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
    'published_order_content', coalesce((select jsonb_agg(to_jsonb(o) order by o.slot)
      from public.published_order_content o), '[]'::jsonb)
  );
$$;
revoke all on function public.bz_public_build_snapshot() from public;
grant execute on function public.bz_public_build_snapshot() to anon;

-- Minimal fresh authorization for the Worker; no bytes or private Storage URLs.
create function public.bz_catalogue_media_visibility(p_path text) returns jsonb
language sql stable security invoker set search_path = public, pg_catalog as $$
  select jsonb_build_object(
    'models', coalesce((select jsonb_agg(jsonb_build_object('id',m.id,'slug',m.slug,
      'demo',jsonb_path_exists(m.config,'$.prices[*] ? (@.demo == true)')))
      from public.models m where m.status='publie'
      and m.config->'images' @> jsonb_build_array(jsonb_build_object('path',p_path))), '[]'::jsonb),
    'guide', exists(select 1 from public.published_guides g
      where g.content#>>'{photo,path}'=p_path or g.content#>>'{cardPhoto,path}'=p_path)
  );
$$;
revoke all on function public.bz_catalogue_media_visibility(text) from public;
grant execute on function public.bz_catalogue_media_visibility(text) to anon;
