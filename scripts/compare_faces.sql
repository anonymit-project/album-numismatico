-- Anversos publicados, para scripts/compare_faces.py:  psql -At -f scripts/compare_faces.sql > faces.json
select json_agg(t) from (
  select i.name as issuer, concat(cu.iso4217_code, ' ', round(dn.value_numerator::numeric / dn.value_denominator, 4)) as value,
         d.id as design, d.obverse_side_id as side, d.description, im.storage_uri, im.content_sha256 as sha,
         (select min(x.year_from) from catalog_issue_date x where x.catalog_issue_id = ci.id) as year
  from catalog_design d
  join issuer i on i.id = d.primary_issuer_id
  join currency cu on cu.id = d.currency_id
  join denomination dn on dn.id = d.denomination_id
  join catalog_issue ci on ci.design_id = d.id
  join catalog_image im on im.catalog_issue_id = ci.id and im.side = 'obverse'
  where d.item_type = 'coin'
) t;
