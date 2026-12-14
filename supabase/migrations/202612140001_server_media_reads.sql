-- Client JWT downloads can be retained by Storage CDN after an RLS dependency changes.
-- Public and atelier reads therefore go through application authorization + service reads.
-- Signed uploads and the limited maintenance role keep their existing policies.
create policy media_reads_through_application on storage.objects
  as restrictive for select to anon, authenticated using (false);

-- Rollback for a legacy application that still downloads with client JWTs:
-- drop policy media_reads_through_application on storage.objects;
