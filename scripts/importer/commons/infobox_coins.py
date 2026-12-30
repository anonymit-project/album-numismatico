import re,json,time,urllib.request,urllib.parse,os,sys
P='''Azerbaiyán|Azerbaijani_manat
Bahamas|Bahamian_dollar
Barbados|Barbadian_dollar
Baréin|Bahraini_dinar
Belice|Belize_dollar
Birmania|Myanmar_kyat
Bosnia y Herzegovina|Bosnia_and_Herzegovina_convertible_mark
Brunéi|Brunei_dollar
Burundi|Burundian_franc
Cabo Verde|Cape_Verdean_escudo
Camboya|Cambodian_riel
Catar|Qatari_riyal
Comoras|Comorian_franc
Corea del Norte|North_Korean_won
Egipto|Egyptian_pound
Emiratos Árabes Unidos|United_Arab_Emirates_dirham
Fiyi|Fijian_dollar
Guatemala|Guatemalan_quetzal
Guinea|Guinean_franc
Guyana|Guyanese_dollar
Haití|Haitian_gourde
Indonesia|Indonesian_rupiah
Irak|Iraqi_dinar
Islandia|Icelandic_króna
Islas Salomón|Solomon_Islands_dollar
Jamaica|Jamaican_dollar
Jordania|Jordanian_dinar
Kenia|Kenyan_shilling
Kuwait|Kuwaiti_dinar
Lesoto|Lesotho_loti
Liberia|Liberian_dollar
Libia|Libyan_dinar
Macedonia del Norte|Macedonian_denar
Mauritania|Mauritanian_ouguiya
Mozambique|Mozambican_metical
Nepal|Nepalese_rupee
Pakistán|Pakistani_rupee
República Checa|Czech_koruna
Ruanda|Rwandan_franc
Santo Tomé y Príncipe|São_Tomé_and_Príncipe_dobra
Serbia|Serbian_dinar
Seychelles|Seychellois_rupee
Sierra Leona|Sierra_Leonean_leone
Siria|Syrian_pound
Sri Lanka|Sri_Lankan_rupee
Sudán|Sudanese_pound
Suecia|Swedish_krona
Surinam|Surinamese_dollar
Tanzania|Tanzanian_shilling
Tayikistán|Tajikistani_somoni
Territorios franceses del Pacífico|CFP_franc
Tonga|Tongan_paʻanga
Trinidad y Tobago|Trinidad_and_Tobago_dollar
Turkmenistán|Turkmenistani_manat
Uganda|Ugandan_shilling
Uzbekistán|Uzbekistani_sum
Vietnam|Vietnamese_đồng
Yemen|Yemeni_rial
Yibuti|Djiboutian_franc
Zambia|Zambian_kwacha'''
out=json.load(open('coins.json')) if os.path.exists('coins.json') else {}
end=time.time()+560
for line in P.split('\n'):
    c,page=line.split('|')
    if c in out: continue
    if time.time()>end: break
    try: s=urllib.request.urlopen(urllib.request.Request('https://en.wikipedia.org/w/index.php?title='+urllib.parse.quote(page)+'&action=raw',headers={'User-Agent':'album-catalogue-research/1.0 (private project)'}),timeout=20).read().decode()
    except Exception as e:
        print('FALLO',c,e,flush=True); time.sleep(20); continue
    s=re.sub(r'<ref[^>]*/>|<ref.*?</ref>|<!--.*?-->','',s,flags=re.S)
    rows=[l.strip() for l in s.split('\n') if re.match(r'\s*\|\s*(used_coins|frequently_used_coins|rarely_used_coins|coins)\s*=',l)]
    out[c]=[page,' ; '.join(rows)[:400]]; json.dump(out,open('coins.json','w'),ensure_ascii=False)
    time.sleep(7)
print(len(out))
