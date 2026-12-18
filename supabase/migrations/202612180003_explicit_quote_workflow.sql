-- All new quote writes use the validated/frozen per-quote terms RPC.
-- Archived rows and historical statuses are never rewritten.
revoke execute on function public.save_inquiry_quote(uuid,integer,text,text,integer,integer,jsonb) from authenticated;
create or replace function public.advance_inquiry(p_id uuid,p_version int,p_status text) returns void language plpgsql security definer set search_path='' as $$
declare q public.inquiries;
begin
 if not public.is_admin() then raise exception 'forbidden'; end if;
 select * into strict q from public.inquiries where id=p_id for update;
 if p_status='devis' or (q.project_details is not null and p_status='acompte') then raise exception 'explicit_workflow_required' using errcode='22023'; end if;
 if q.status=p_status then return; end if;
 if q.version<>p_version or not ((q.status='nouvelle' and p_status='sans_suite') or (q.status='devis' and p_status in ('acompte','sans_suite'))) then raise exception 'status_conflict'; end if;
 update public.inquiries set status=p_status,version=version+1,deposit_received_at=case when p_status='acompte' then now() end,
 last_contact_at=case when p_status='acompte' then now() else last_contact_at end where id=p_id;
 insert into public.inquiry_events(inquiry_id,actor_id,previous_status,new_status) values(p_id,auth.uid(),q.status,p_status);
end $$;
