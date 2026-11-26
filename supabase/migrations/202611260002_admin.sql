create function public.save_model(p_model jsonb) returns uuid language plpgsql security definer set search_path='' as $$
declare mid uuid:=(p_model->>'id')::uuid; v int:=(p_model->>'version')::int; p jsonb;
begin
 if not public.is_admin() then raise exception 'forbidden'; end if;
 for p in select value from jsonb_array_elements(p_model->'config'->'images') loop
 if not exists(select from storage.objects where bucket_id='catalogue' and name=p->>'path') then raise exception 'invalid_photo'; end if;
 end loop;
 if v=0 then
 insert into public.models(id,category,slug,name,status,config) values(mid,p_model->>'category',p_model->>'slug',p_model->>'name',p_model->>'status',p_model->'config');
 else update public.models set name=p_model->>'name',category=p_model->>'category',slug=p_model->>'slug',status=p_model->>'status',config=p_model->'config' where id=mid and version=v;
 if not found then raise exception 'status_conflict'; end if; end if;
 return mid;
end $$;
create function public.save_contacts(p_version int,p_phone text,p_email text,p_instagram text) returns void language plpgsql security definer set search_path='' as $$
begin
 if not public.is_admin() then raise exception 'forbidden'; end if;
 update public.site_settings set whatsapp=p_phone,email=p_email,instagram=p_instagram,version=version+1 where id=1 and version=p_version;
 if not found then raise exception 'status_conflict'; end if;
end $$;
revoke all on function public.save_model(jsonb),public.save_contacts(int,text,text,text) from public,anon;
grant execute on function public.save_model(jsonb),public.save_contacts(int,text,text,text) to authenticated;
