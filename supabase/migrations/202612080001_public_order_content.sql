-- The workshop keeps the full document. Public readers only see fields used by the site.
create view public.published_order_content with (security_barrier = true) as
with faq as (
  select payload from public.order_content where slot = 'faq'
), locales(lang) as (values ('fr'), ('en'), ('ar')),
faq_entries as (
  select entry.data->>'id' as id, entry.position, translations.copy
  from faq
  cross join lateral jsonb_array_elements(faq.payload->'entries')
    with ordinality as entry(data, position)
  cross join lateral (
    select jsonb_object_agg(lang, jsonb_strip_nulls(jsonb_build_object(
      'question', translation->'question', 'answer', translation->'answer',
      'link', case when jsonb_typeof(translation#>'{link,page}') = 'string'
                    and jsonb_typeof(translation#>'{link,label}') = 'string'
               then jsonb_build_object(
                 'page', translation#>'{link,page}', 'label', translation#>'{link,label}',
                 'hash', case when jsonb_typeof(translation#>'{link,hash}') = 'string'
                              then translation#>'{link,hash}' end
               ) end
    ))) as copy
    from locales
    cross join lateral (select entry.data->'copy'->lang as translation) as translated
    where jsonb_typeof(translation->'question') = 'string'
      and jsonb_typeof(translation->'answer') = 'string'
      and btrim(translation->>'question') <> '' and btrim(translation->>'answer') <> ''
  ) as translations
  where translations.copy is not null
), faq_groups as (
  select place, coalesce(jsonb_agg(entry.id order by placement.position)
    filter (where entry.id is not null), '[]'::jsonb) as ids
  from faq
  cross join (values ('home'), ('model'), ('order'), ('workshop'), ('delivery')) as places(place)
  left join lateral jsonb_array_elements_text(faq.payload->'groups'->place)
    with ordinality as placement(id, position) on true
  left join faq_entries entry on entry.id = placement.id
  group by place
)
select 'faq'::text as slot, jsonb_build_object(
  'groups', (select jsonb_object_agg(place, ids) from faq_groups),
  'entries', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'copy', copy) order by position)
    from faq_entries entry where exists (select from faq_groups where ids ? entry.id)), '[]'::jsonb)
) as payload
from faq
union all
select o.slot, jsonb_build_object(
  'weeksMin', jsonb_path_query_first(o.payload, '$.weeksMin ? (@.type() == "number")'),
  'weeksMax', jsonb_path_query_first(o.payload, '$.weeksMax ? (@.type() == "number")'),
  'depositPercent', jsonb_path_query_first(o.payload, '$.depositPercent ? (@.type() == "number")')
) || (select jsonb_object_agg(field, (
  select jsonb_object_agg(lang, o.payload->field->lang) from locales
  where jsonb_typeof(o.payload->field->lang) = 'string'
)) from (values ('timingStart'), ('estimateLabel'), ('quoteFees')) as terms(field))
from public.order_content o where o.slot = 'conditions';

revoke all on public.published_order_content from public, anon, authenticated, service_role;
grant select on public.published_order_content to anon, authenticated;
