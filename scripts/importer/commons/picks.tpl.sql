do $do$
declare n jsonb; p jsonb; ob uuid; re uuid; de uuid; dg uuid; isu uuid; img uuid; src uuid; iss uuid; cur uuid; k int; u text; f text; key text; ref text; fresh boolean;
begin
select id into src from catalog_source where title='Wikimedia Commons: ficheros elegidos';
if src is null then insert into catalog_source(title,publisher,reference_uri,source_type,license_notes,consulted_on)
 values ('Wikimedia Commons: ficheros elegidos','Wikimedia Commons','https://commons.wikimedia.org/','community_reference','Licencia de cada ficha; imágenes enlazadas.',current_date) returning id into src; end if;
for n in select * from jsonb_array_elements($j$__ROWS__$j$::jsonb) loop
 key := n->6->>0; ref := 'https://commons.wikimedia.org/wiki/File:'||key;
 continue when exists (select 1 from external_identifier where system='commons-picks' and external_id=key);
 select id into iss from issuer where name=n->>0;
 select d.currency_id into cur from catalog_design d join currency c on c.id=d.currency_id where d.primary_issuer_id=iss and c.iso4217_code=case n->>0 when 'Marruecos' then 'MAD' when 'Tailandia' then 'THB' end limit 1;
 -- la casilla sin foto del mismo valor recibe la foto; si no la hay, casilla nueva
 dg := null;
 if n->>1='coin' then
  select d.id, s.id, d.obverse_side_id, d.reverse_side_id into dg, isu, ob, re from catalog_design d join catalog_issue s on s.design_id=d.id
   where d.primary_issuer_id=iss and d.currency_id=cur and d.item_type='coin' and d.validation_status<>'rejected'
     and s.face_value_numerator*(n->>3)::int = s.face_value_denominator*(n->>2)::int
     and not exists (select 1 from catalog_image g join catalog_issue x on x.id=g.catalog_issue_id where x.design_id=d.id) limit 1;
 end if;
 fresh := dg is null;
 if fresh then
  insert into denomination(currency_id,item_type,label,value_numerator,value_denominator) values (cur,n->>1,n->>4,(n->>2)::int,(n->>3)::int)
   on conflict (currency_id,item_type,label) do update set label=excluded.label returning id into de;
  insert into design_side(side_type,description) values ('obverse','Anverso: '||(n->>5)) returning id into ob;
  insert into design_side(side_type,description) values ('reverse','Reverso: '||(n->>5)) returning id into re;
  insert into catalog_design(item_type,currency_id,primary_issuer_id,denomination_id,obverse_side_id,reverse_side_id,description,validation_status,confidence)
   values (n->>1,cur,iss,de,ob,re,n->>5,'pending_review','medium') returning id into dg;
  insert into catalog_issue(design_id,currency_id,issuer_id,face_value_original,face_value_numerator,face_value_denominator,issue_type,validation_status,confidence)
   values (dg,cur,iss,n->>4,(n->>2)::int,(n->>3)::int,'circulation','pending_review','medium') returning id into isu;
  insert into catalog_evidence(source_id,subject_type,subject_id,field_name,excerpt,locator,verification_status) values
   (src,'catalog_design',dg,null,n->>5,ref,'unverified'), (src,'catalog_issue',isu,null,n->>4,ref,'unverified');
 else
  update catalog_design set description=n->>5 where id=dg;
 end if;
 for k in 6..7 loop
  p := n->k; continue when p is null or p='null'::jsonb;
  f := p->>0; h := md5(f);
  u := 'https://commons.wikimedia.org/wiki/Special:FilePath/'||replace(replace(replace(replace(f,'(','%28'),')','%29'),',','%2C'),'''','%27')||'?width=330';
  insert into catalog_image(catalog_issue_id,storage_uri,reference_uri,author,attribution,license,restrictions,license_verified_on,side,image_kind,image_scope,validation_status,confidence)
   values (isu,u,'https://commons.wikimedia.org/wiki/File:'||f,coalesce(nullif(p->>2,''),'Autor no indicado en la ficha'),coalesce(nullif(p->>2,''),'Autor no indicado en la ficha'),p->>1,
    'Enlazada desde Wikimedia Commons; uso privado. Elegida por el nombre del fichero, sin revisión visual.',current_date,case k when 6 then 'obverse' else 'reverse' end,'official_image','issue_specific','pending_review','medium') returning id into img;
  insert into catalog_evidence(source_id,subject_type,subject_id,field_name,excerpt,locator,verification_status)
   select src,'catalog_image',img,v.fn,v.ex,'https://commons.wikimedia.org/wiki/File:'||f,'verified' from (values ('image_type','official_image'),('design_side_id',(case k when 6 then ob else re end)::text),('image_scope','issue_specific')) v(fn,ex);
 end loop;
 insert into external_identifier(system,external_id,subject_type,subject_id,uri) values ('commons-picks',key,'catalog_design',dg,ref);
end loop;
end $do$;
