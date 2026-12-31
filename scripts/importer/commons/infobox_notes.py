# Lee la fila «Banknotes» de la ficha de cada moneda en en.wikipedia
import re,html,json,time,urllib.request,urllib.parse,os
M='''Angola|AOA|Angolan_kwanza
Arabia Saudí|SAR|Saudi_riyal
Bahamas|BSD|Bahamian_dollar
Bangladés|BDT|Bangladeshi_taka
Barbados|BBD|Barbados_dollar
Bolivia|BOB|Bolivian_boliviano
Bosnia y Herzegovina|BAM|Bosnia_and_Herzegovina_convertible_mark
Botsuana|BWP|Botswana_pula
Cabo Verde|CVE|Cape_Verdean_escudo
Catar|QAR|Qatari_riyal
Colombia|COP|Colombian_peso
Comoras|KMF|Comorian_franc
Corea del Norte|KPW|North_Korean_won
Costa Rica|CRC|Costa_Rican_col%C3%B3n
Emiratos Árabes Unidos|AED|UAE_dirham
Georgia|GEL|Georgian_lari
Ghana|GHS|Ghanaian_cedi
Guatemala|GTQ|Guatemalan_quetzal
Guinea|GNF|Guinean_franc
Guyana|GYD|Guyanese_dollar
Haití|HTG|Haitian_gourde
Honduras|HNL|Honduran_lempira
Jamaica|JMD|Jamaican_dollar
Lesoto|LSL|Lesotho_loti
Liberia|LRD|Liberian_dollar
Libia|LYD|Libyan_dinar
Macedonia del Norte|MKD|Macedonian_denar
Madagascar|MGA|Malagasy_ariary
Malasia|MYR|Malaysian_ringgit
Maldivas|MVR|Maldivian_rufiyaa
Mauricio|MUR|Mauritian_rupee
Mauritania|MRU|Mauritanian_ouguiya
Mozambique|MZN|Mozambican_metical
Namibia|NAD|Namibian_dollar
Nepal|NPR|Nepalese_rupee
Nicaragua|NIO|Nicaraguan_c%C3%B3rdoba
Nigeria|NGN|Nigerian_naira
Omán|OMR|Omani_rial
Papúa Nueva Guinea|PGK|Papua_New_Guinean_kina
Paraguay|PYG|Paraguayan_guaran%C3%AD
Polonia|PLN|Polish_z%C5%82oty
Samoa|WST|Samoan_t%C4%81l%C4%81
Santo Tomé y Príncipe|STN|S%C3%A3o_Tom%C3%A9_and_Pr%C3%ADncipe_dobra
Seychelles|SCR|Seychellois_rupee
Sierra Leona|SLE|Sierra_Leonean_leone
Siria|SYP|Syrian_pound
Somalia|SOS|Somali_shilling
Suazilandia|SZL|Swazi_lilangeni
Sudán|SDG|Sudanese_pound
Sudán del Sur|SSP|South_Sudanese_pound
Suecia|SEK|Swedish_krona
Tonga|TOP|Tongan_pa%CA%BBanga
Uganda|UGX|Ugandan_shilling
Uruguay|UYU|Uruguayan_peso
Uzbekistán|UZS|Uzbekistani_sum
Vanuatu|VUV|Vanuatu_vatu
Zambia|ZMW|Zambian_kwacha
Vietnam|VND|Vietnamese_%C4%91%E1%BB%93ng
Sri Lanka|LKR|Sri_Lankan_rupee
Kuwait|KWD|Kuwaiti_dinar
Serbia|RSD|Serbian_dinar
Islandia|ISK|Icelandic_kr%C3%B3na
República Checa|CZK|Czech_koruna
Tanzania|TZS|Tanzanian_shilling
Ruanda|RWF|Rwandan_franc
Zimbabue|ZWL|Zimbabwean_dollar
Surinam|SRD|Surinamese_dollar
Trinidad y Tobago|TTD|Trinidad_and_Tobago_dollar
Belice|BZD|Belize_dollar
Birmania|MMK|Myanmar_kyat'''
out=json.load(open('ib.json')) if os.path.exists('ib.json') else {}
for line in M.split('\n'):
    c,iso,page=line.split('|')
    if c in out: continue
    h=None
    for t in range(3):
        try: h=urllib.request.urlopen(urllib.request.Request('https://en.wikipedia.org/wiki/'+page,headers={'User-Agent':'album-catalogue-research/1.0 (private project)'}),timeout=40).read().decode(); break
        except Exception as e:
            if '404' in str(e): break
            time.sleep(90)
    time.sleep(8)
    if h is None: print('FALLO',c,flush=True); continue
    h=re.sub(r'<style.*?</style>|<sup.*?</sup>','',h,flags=re.S)
    i=h.find('class="infobox'); box=h[i:h.find('</table>',i)+60000] if i>=0 else ''
    m=re.search(r'Banknotes\s*(?:</[^>]+>\s*)*</th>(.*?)</tr>|>Banknotes</(?:a|div|th|td)>(.*?)(?:>Coins<|Demographics|</tbody>)',box,re.S)
    txt=''
    if m: txt=' '.join(html.unescape(re.sub(r'<[^>]+>',' ',m.group(1) or m.group(2))).split())[:220]
    # filas siguientes (Freq. used / Rarely used)
    if not re.search(r'\d',txt):
        t=' '.join(html.unescape(re.sub(r'<[^>]+>',' ',box[:60000])).split()); k=t.find('Banknotes')
        txt=t[k:k+220] if k>=0 else ''
    out[c]=[iso,page,txt]; json.dump(out,open('ib.json','w'),ensure_ascii=False)
    print(c,'|',txt[:170],flush=True)
