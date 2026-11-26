alter policy catalog_images on storage.objects using (
 bucket_id='catalogue' and (public.is_admin() or exists (
 select 1 from public.models m where m.status='publie' and
 m.config->'images' @> jsonb_build_array(jsonb_build_object('path',storage.objects.name))
 ))
);
