-- Clarify who receives the deposit. Preserve any already edited translation.
with confirmed(language, original, approved) as (values
  ('fr', 'la réception de l’acompte', 'la réception de l’acompte par l’atelier'),
  ('en', 'receipt of the deposit', 'the workshop’s receipt of the deposit'),
  ('ar', 'استلام العربون', 'استلام الورشة للعربون')
)
update public.order_content as terms
set payload = jsonb_set(terms.payload, '{timingStart}', terms.payload->'timingStart' || edits.copy),
    version = version + 1
from (
  select jsonb_object_agg(confirmed.language, confirmed.approved) as copy
  from public.order_content as current_terms join confirmed
    on current_terms.payload->'timingStart'->>confirmed.language = confirmed.original
  where current_terms.slot = 'conditions'
) as edits
where terms.slot = 'conditions' and edits.copy is not null;
