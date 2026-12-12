-- Revoke atelier access at logout, including direct PostgREST/RPC/Storage use.
-- A valid, unexpired JWT alone must not outlive its Auth session.
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
 select coalesce(auth.jwt()->>'aal' = 'aal2', false)
   and exists (
     select 1 from public.admin_members
     where user_id = auth.uid() and active
   )
   and exists (
     select 1 from auth.sessions as session
     where session.user_id = auth.uid()
       and session.id::text = auth.jwt()->>'session_id'
       and (session.not_after is null or session.not_after > now())
   )
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;
