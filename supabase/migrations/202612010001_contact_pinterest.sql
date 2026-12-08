alter table public.site_settings add column pinterest text
  check (pinterest ~ '^https://(www[.]|[a-z][a-z][.])?pinterest[.]com/[a-zA-Z0-9_]+/?$');

update public.site_settings
set whatsapp = '+212660203060', version = version + 1
where id = 1 and whatsapp is null;

create function public.save_contacts(
  p_version int, p_phone text, p_email text, p_instagram text, p_pinterest text
) returns void language plpgsql security definer set search_path='' as $$
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  update public.site_settings
  set whatsapp = p_phone, email = p_email, instagram = p_instagram,
      pinterest = p_pinterest, version = version + 1
  where id = 1 and version = p_version;
  if not found then raise exception 'status_conflict'; end if;
end $$;

revoke all on function public.save_contacts(int,text,text,text,text) from public,anon;
grant execute on function public.save_contacts(int,text,text,text,text) to authenticated;
