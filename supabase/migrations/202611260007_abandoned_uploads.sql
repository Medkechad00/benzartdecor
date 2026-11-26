-- Signed upload URLs can be reused after a temporary object has been consumed.
-- Remove such objects even when their application reservation is already gone.
create function public.old_temporary_paths() returns setof text language sql stable security definer set search_path='' as $$
 select name from storage.objects where bucket_id='temporaires' and created_at<now()-interval '3 hours' order by created_at limit 50
$$;
revoke all on function public.old_temporary_paths() from public,anon,authenticated;
grant execute on function public.old_temporary_paths() to benzart_worker;
create policy old_temp_read on storage.objects for select to benzart_worker using(bucket_id='temporaires' and created_at<now()-interval '3 hours');
create policy old_temp_remove on storage.objects for delete to benzart_worker using(bucket_id='temporaires' and created_at<now()-interval '3 hours');
