do $do$
declare n jsonb; p jsonb; ob uuid; re uuid; de uuid; dg uuid; isu uuid; img uuid; src uuid; iss uuid; cur uuid; k int; f text; key text; ref text;
begin
select id into iss from issuer where name='Marruecos';
select id into src from catalog_source where title='Wikimedia Commons: ficheros elegidos';
if iss is null or src is null then raise exception 'faltan emisor o fuente'; end if;
for n in select * from jsonb_array_elements($j$[["falus","coin",1,1,"1 falus","1 falus de 1843 (sin confirmar)",["Coin_MA_Falus,_Second_Standard_1843_Obverse.jpg","Public domain","Autor desconocido"],["Coin_MA_Falus,_Second_Standard_1843_Reverse.jpg","Public domain","Autor desconocido"]],["falus","coin",1,1,"1 falus","1 falus de 1855 (sin confirmar)",["Coin_MA_Falus,_Third_Standard_1855_Obverse.jpg","Public domain","Autor desconocido"],["Coin_MA_Falus,_Third_Standard_1855_Reverse.jpg","Public domain","Autor desconocido"]],["falus","coin",2,1,"2 falus","2 falus de 1857 (sin confirmar)",["Coin_MA_2_Falus_1857_Obverse.jpg","Public domain","Autor desconocido"],["Coin_MA_2_Falus_1857_Reverse.jpg","Public domain","Autor desconocido"]],["falus","coin",4,1,"4 falus","4 falus de 1873 (AH 1290) (sin confirmar)",["Moroccan_4_Falus_Coin_(AH_1290).jpg","CC BY-SA 3.0","Jpb1301"],null],["rial","coin",1,1,"1 rial","1 rial (10 dírhams) de Yusuf, 1918 (sin confirmar)",["10_Dirhams_or_1_Rial_of_Morocco_-_Yusuf.png","CC0","Windrain"],null],["franco","coin",50,100,"50 céntimos","50 céntimos de 1945 (sin confirmar)",["Coin_empire_chérifien_(former_french_colony_now_Morocco)_50_centimes_1945_(A).jpg","CC BY-SA 3.0","Philippe Giabbanelli"],["Coin_empire_chérifien_(former_french_colony_now_Morocco)_50_centimes_1945_(B).jpg","CC BY-SA 3.0","Philippe Giabbanelli"]],["franco","coin",1,1,"1 franco","1 franco (sin confirmar)",["Coin_empire_chérifien_(former_french_colony_now_Morocco)_1_franc_(A).jpg","CC BY-SA 3.0","Philippe Giabbanelli"],["Coin_empire_chérifien_(former_french_colony_now_Morocco)_1_franc_(B).jpg","CC BY-SA 3.0","Philippe Giabbanelli"]],["franco","coin",5,1,"5 francos","5 francos de 1946 (sin confirmar)",["Coin_empire_chérifien_(former_french_colony_now_Morocco)_5_francs_1946_(A).jpg","CC BY-SA 3.0","Philippe Giabbanelli"],["Coin_empire_chérifien_(former_french_colony_now_Morocco)_5_francs_1946_(B).jpg","CC BY-SA 3.0","Philippe Giabbanelli"]],["franco","coin",5,1,"5 francos","5 francos de 1951 (AH 1370) (sin confirmar)",["AH1370Moroccan5francs.jpg","CC BY-SA 2.5","Physics-fan3.14"],null],["franco","coin",500,1,"500 francos","500 francos de 1956 (sin confirmar)",["500_Francs_-_Mohammed_V_of_Morocco_1956.png","CC0","Windrain"],null],["franco","banknote",10,1,"10 francos","Billete de 10 francos de 1943 (sin confirmar)",["Moroccan_10_franc_note_1943.jpg","CC BY-SA 3.0","Scanned by Laurascudder"],null]]$j$::jsonb) loop
 key := n->6->>0; ref := 'https://commons.wikimedia.org/wiki/File:'||key;
 continue when exists (select 1 from external_identifier where system='commons-picks' and external_id=key);
 select id into cur from currency where name=n->>0||' marroquí';
 if cur is null then insert into currency(name,major_unit) values ((n->>0)||' marroquí',n->>0) returning id into cur; end if;
 insert into denomination(currency_id,item_type,label,value_numerator,value_denominator) values (cur,n->>1,n->>4,(n->>2)::int,(n->>3)::int)
  on conflict (currency_id,item_type,label) do update set label=excluded.label returning id into de;
 insert into design_side(side_type,description) values ('obverse','Anverso: '||(n->>5)) returning id into ob;
 insert into design_side(side_type,description) values ('reverse','Reverso: '||(n->>5)) returning id into re;
 insert into catalog_design(item_type,currency_id,primary_issuer_id,denomination_id,obverse_side_id,reverse_side_id,description,validation_status,confidence)
  values (n->>1,cur,iss,de,ob,re,n->>5,'rejected','medium') returning id into dg;
 insert into catalog_issue(design_id,currency_id,issuer_id,face_value_original,face_value_numerator,face_value_denominator,issue_type,validation_status,confidence)
  values (dg,cur,iss,n->>4,(n->>2)::int,(n->>3)::int,'circulation','pending_review','medium') returning id into isu;
 insert into catalog_evidence(source_id,subject_type,subject_id,field_name,excerpt,locator,verification_status) values
  (src,'catalog_design',dg,null,n->>5,ref,'unverified'),(src,'catalog_issue',isu,null,n->>4,ref,'unverified');
 for k in 6..7 loop
  p := n->k; continue when p is null or p='null'::jsonb; f := p->>0;
  insert into catalog_image(catalog_issue_id,storage_uri,reference_uri,author,attribution,license,restrictions,license_verified_on,side,image_kind,image_scope,validation_status,confidence)
   values (isu,'https://commons.wikimedia.org/wiki/Special:FilePath/'||replace(replace(replace(f,'(','%28'),')','%29'),',','%2C')||'?width=330','https://commons.wikimedia.org/wiki/File:'||f,p->>2,p->>2,p->>1,
   'Enlazada desde Wikimedia Commons; uso privado.',current_date,case k when 6 then 'obverse' else 'reverse' end,'official_image','issue_specific','pending_review','medium') returning id into img;
  insert into catalog_evidence(source_id,subject_type,subject_id,field_name,excerpt,locator,verification_status)
   select src,'catalog_image',img,v.fn,v.ex,'https://commons.wikimedia.org/wiki/File:'||f,'verified' from (values ('image_type','official_image'),('design_side_id',(case k when 6 then ob else re end)::text),('image_scope','issue_specific')) v(fn,ex);
 end loop;
 insert into external_identifier(system,external_id,subject_type,subject_id,uri) values ('commons-picks',key,'catalog_design',dg,ref);
end loop;
end $do$;
