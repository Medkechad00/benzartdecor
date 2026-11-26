create function public.activity_report(p_after timestamptz) returns table(category text,source text,requests bigint,quotes bigint,deposits bigint) language sql stable security invoker set search_path='' as $$
 select coalesce(m.category,'sur-mesure'),q.source,count(*),
 count(*) filter(where exists(select from public.inquiry_events e where e.inquiry_id=q.id and e.new_status='devis')),
 count(*) filter(where q.deposit_received_at is not null)
 from public.inquiries q left join public.models m on m.id=q.model_id
 where public.is_admin() and q.created_at>=p_after group by 1,2 order by 1,2
$$;
revoke all on function public.activity_report(timestamptz) from public,anon;
grant execute on function public.activity_report(timestamptz) to authenticated;
