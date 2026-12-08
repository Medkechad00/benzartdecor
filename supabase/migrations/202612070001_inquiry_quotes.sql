create table public.inquiry_quote_drafts (
  inquiry_id uuid primary key references public.inquiries(id) on delete cascade,
  revision integer not null check (revision > 0),
  detail text not null check (length(detail) <= 480),
  schedule text not null check (length(schedule) <= 240),
  table_cents integer check (table_cents between 1 and 1000000000),
  delivery_cents integer check (delivery_cents between 0 and 100000000),
  finalized boolean not null default false,
  updated_at timestamptz not null default now()
);

create table public.inquiry_quote_versions (
  inquiry_id uuid not null references public.inquiries(id) on delete cascade,
  number integer not null check (number > 0),
  finalized_at timestamptz not null default now(),
  detail text not null check (length(detail) between 1 and 480),
  schedule text not null check (length(schedule) between 1 and 240),
  table_cents integer not null check (table_cents between 1 and 1000000000),
  delivery_cents integer not null check (delivery_cents between 0 and 100000000),
  paper jsonb not null check (jsonb_typeof(paper) = 'object'),
  primary key (inquiry_id, number)
);

alter table public.inquiry_quote_drafts enable row level security;
alter table public.inquiry_quote_versions enable row level security;
create policy atelier_read_quote_drafts on public.inquiry_quote_drafts for select to authenticated
  using ((select public.is_admin()));
create policy atelier_read_quote_versions on public.inquiry_quote_versions for select to authenticated
  using ((select public.is_admin()));
revoke all on public.inquiry_quote_drafts, public.inquiry_quote_versions from anon, authenticated;
grant select on public.inquiry_quote_drafts, public.inquiry_quote_versions to authenticated;

create function public.save_inquiry_quote(
  p_inquiry uuid, p_expected integer, p_detail text, p_schedule text,
  p_table integer, p_delivery integer, p_paper jsonb
) returns table(revision integer, finalized_number integer)
language plpgsql security definer set search_path = '' as $$
declare
  current_revision integer;
  next_number integer;
begin
  if not public.is_admin() then raise exception 'forbidden' using errcode = '42501'; end if;
  -- Serialize edits to this quote, including the first write and version allocation.
  perform 1 from public.inquiries where id = p_inquiry for update;
  if not found then raise exception 'inquiry_not_found' using errcode = 'P0002'; end if;
  select d.revision into current_revision from public.inquiry_quote_drafts d where d.inquiry_id = p_inquiry;
  if coalesce(current_revision, 0) is distinct from p_expected then
    raise exception 'quote_conflict' using errcode = '40001';
  end if;
  if p_paper is not null then
    if p_table is null or p_delivery is null or nullif(btrim(p_detail), '') is null
      or nullif(btrim(p_schedule), '') is null then
      raise exception 'quote_incomplete' using errcode = '23514';
    end if;
    select coalesce(max(v.number), 0) + 1 into next_number
      from public.inquiry_quote_versions v where v.inquiry_id = p_inquiry;
    insert into public.inquiry_quote_versions
      (inquiry_id, number, detail, schedule, table_cents, delivery_cents, paper)
      values (p_inquiry, next_number, p_detail, p_schedule, p_table, p_delivery, p_paper);
  end if;
  insert into public.inquiry_quote_drafts
    (inquiry_id, revision, detail, schedule, table_cents, delivery_cents, finalized)
    values (p_inquiry, p_expected + 1, p_detail, p_schedule, p_table, p_delivery, p_paper is not null)
    on conflict (inquiry_id) do update
    set revision = excluded.revision, detail = excluded.detail, schedule = excluded.schedule,
      table_cents = excluded.table_cents, delivery_cents = excluded.delivery_cents,
      finalized = excluded.finalized, updated_at = now();
  return query select p_expected + 1, next_number;
end $$;

revoke all on function public.save_inquiry_quote(uuid, integer, text, text, integer, integer, jsonb)
  from public, anon, authenticated;
grant execute on function public.save_inquiry_quote(uuid, integer, text, text, integer, integer, jsonb)
  to authenticated;
