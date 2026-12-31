-- Recortes de los billetes de 5.000 y 10.000 pesetas de 1992 (dos caras en un fichero). Aplicado el 2026-12-29.
do $do$
declare r record; g record; img uuid; re uuid;
begin
for r in select * from (values ('8780ed42-c57e-4868-b529-1304ee7d98f1'::uuid,'#box=0,0,1,0.475','#box=0,0.513,1,0.487'),('0b95b558-94b4-4ac2-9412-0f21dcab6dfd'::uuid,'#box=0,0,1,0.475','#box=0,0.49,1,0.51')) v(id,a,b) loop
 select * into g from catalog_image where id=r.id and storage_uri not like '%#box=%';
 continue when not found;
 select d.reverse_side_id into re from catalog_issue s join catalog_design d on d.id=s.design_id where s.id=g.catalog_issue_id;
 continue when exists (select 1 from catalog_image x where x.catalog_issue_id=g.catalog_issue_id and x.side='reverse');
 insert into catalog_image(catalog_issue_id,storage_uri,reference_uri,author,attribution,license,restrictions,license_verified_on,side,image_kind,image_scope,validation_status,confidence)
 values (g.catalog_issue_id,g.storage_uri||r.b,g.reference_uri,g.author,g.attribution,g.license,g.restrictions,g.license_verified_on,'reverse',g.image_kind,g.image_scope,g.validation_status,g.confidence) returning id into img;
 insert into catalog_evidence(source_id,subject_type,subject_id,field_name,excerpt,locator,verification_status)
 select source_id,'catalog_image',img,field_name,case field_name when 'design_side_id' then re::text else excerpt end,locator,verification_status from catalog_evidence where subject_type='catalog_image' and subject_id=r.id;
 update catalog_image set storage_uri=storage_uri||r.a where id=r.id;
end loop;
end $do$;
