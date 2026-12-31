-- Alta de piezas por país (ciclo país a país). Filas JSON:
-- [emisor, moneda(ISO o nombre), tipo, num, den, valor, título, anverso[fichero,licencia,autor]|null, reverso|null, fuente]
create or replace function review.add_pieces(rows jsonb) returns text language plpgsql set search_path = public as $f$
declare n jsonb; p jsonb; ob uuid; re uuid; de uuid; dg uuid; isu uuid; img uuid; src uuid; iss uuid; cur uuid; k int; f text; key text; ref text; made int := 0; skipped int := 0;
begin
for n in select * from jsonb_array_elements(rows) loop
 key := n->7->>0;
 ref := coalesce('https://commons.wikimedia.org/wiki/File:'||key, n->>9);
 select id into iss from issuer where name=n->>0;
 if iss is null then raise exception 'emisor desconocido: %', n->>0; end if;
 select id into cur from currency where iso4217_code=n->>1 or name=n->>1 limit 1;
 if cur is null then insert into currency(name,major_unit) values (n->>1,split_part(n->>1,' ',1)) returning id into cur; end if;
 if exists (select 1 from external_identifier where system='commons-picks' and external_id=key)
    or exists (select 1 from catalog_design where primary_issuer_id=iss and currency_id=cur and description=n->>6) then skipped:=skipped+1; continue; end if;
 dg := null;
 if n->>2='coin' then
  select d.id, s.id, d.obverse_side_id, d.reverse_side_id into dg, isu, ob, re from catalog_design d join catalog_issue s on s.design_id=d.id
   where d.primary_issuer_id=iss and d.currency_id=cur and d.item_type='coin' and d.validation_status<>'rejected'
     and s.face_value_numerator*(n->>4)::int = s.face_value_denominator*(n->>3)::int
     and not exists (select 1 from catalog_image g join catalog_issue x on x.id=g.catalog_issue_id where x.design_id=d.id) limit 1;
  if key is null and exists (select 1 from catalog_design d join catalog_issue s on s.design_id=d.id where d.primary_issuer_id=iss and d.currency_id=cur and d.item_type='coin' and d.validation_status<>'rejected'
     and s.face_value_numerator*(n->>4)::int = s.face_value_denominator*(n->>3)::int) then skipped:=skipped+1; continue; end if;
 end if;
 select id into src from catalog_source where reference_uri = case when key is null then ref else 'https://commons.wikimedia.org/' end limit 1;
 if src is null then insert into catalog_source(title,publisher,reference_uri,source_type,license_notes,consulted_on)
  values ('Wikipedia: '||regexp_replace(ref,'^.*/',''),'Wikipedia',ref,'community_reference','CC BY-SA 4.0; solo datos.',current_date) returning id into src; end if;
 if dg is null then
  insert into denomination(currency_id,item_type,label,value_numerator,value_denominator) values (cur,n->>2,n->>5,(n->>3)::int,(n->>4)::int)
   on conflict (currency_id,item_type,label) do update set label=excluded.label returning id into de;
  insert into design_side(side_type,description) values ('obverse','Anverso: '||(n->>6)) returning id into ob;
  insert into design_side(side_type,description) values ('reverse','Reverso: '||(n->>6)) returning id into re;
  insert into catalog_design(item_type,currency_id,primary_issuer_id,denomination_id,obverse_side_id,reverse_side_id,description,validation_status,confidence)
   values (n->>2,cur,iss,de,ob,re,n->>6,case when key is null then 'pending_review' else 'rejected' end,'medium') returning id into dg;
  insert into catalog_issue(design_id,currency_id,issuer_id,face_value_original,face_value_numerator,face_value_denominator,issue_type,validation_status,confidence)
   values (dg,cur,iss,n->>5,(n->>3)::int,(n->>4)::int,'circulation','pending_review','medium') returning id into isu;
  insert into catalog_evidence(source_id,subject_type,subject_id,field_name,excerpt,locator,verification_status) values
   (src,'catalog_design',dg,null,n->>6,ref,'unverified'),(src,'catalog_issue',isu,null,n->>5,ref,'unverified');
 end if;
 for k in 7..8 loop
  p := n->k; continue when p is null or p='null'::jsonb; f := p->>0;
  insert into catalog_image(catalog_issue_id,storage_uri,reference_uri,author,attribution,license,restrictions,license_verified_on,side,image_kind,image_scope,validation_status,confidence)
   values (isu,'https://commons.wikimedia.org/wiki/Special:FilePath/'||replace(replace(replace(replace(f,'(','%28'),')','%29'),',','%2C'),'''','%27')||'?width=330','https://commons.wikimedia.org/wiki/File:'||f,p->>2,p->>2,p->>1,
   'Enlazada desde Wikimedia Commons; uso privado.',current_date,case k when 7 then 'obverse' else 'reverse' end,'official_image','issue_specific','pending_review','medium') returning id into img;
  insert into catalog_evidence(source_id,subject_type,subject_id,field_name,excerpt,locator,verification_status)
   select src,'catalog_image',img,v.fn,v.ex,'https://commons.wikimedia.org/wiki/File:'||f,'verified' from (values ('image_type','official_image'),('design_side_id',(case k when 7 then ob else re end)::text),('image_scope','issue_specific')) v(fn,ex);
 end loop;
 if key is not null then insert into external_identifier(system,external_id,subject_type,subject_id,uri) values ('commons-picks',key,'catalog_design',dg,ref); end if;
 made := made+1;
end loop;
return 'altas '||made||', ya existían '||skipped;
end $f$;
revoke all on function review.add_pieces(jsonb) from public, anon, authenticated;
