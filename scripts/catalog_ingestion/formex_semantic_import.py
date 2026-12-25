#!/usr/bin/env python3
"""Conservative multilingual CELLAR/Formex semantic mapper.

Maps only explicit label/value pairs. Unknown or ambiguous paragraphs remain in
the raw extraction and are never guessed into catalog attributes.
"""
from __future__ import annotations
import hashlib, json, re, urllib.request, zipfile
from datetime import datetime, timezone
from pathlib import Path
from xml.etree import ElementTree as ET

VERSION = "0.2.0"
LABELS = {
    "issuer": {"país emisor", "land", "country of issue", "pays émetteur", "šalis emitentė"},
    "denomination": {"valor facial", "nennwert", "denomination", "valeur faciale", "nominalas"},
    "issue_date": {"fecha de emisión", "ausgabedatum", "date of issue", "first issued", "date d'émission", "išleidimo data"},
    "mintage": {"tirada", "auflage", "mintage", "tirage", "tiražas"},
    "designer": {"diseñador", "entwurf", "designer", "graveur", "dizaineris"},
    "mint": {"ceca", "prägeanstalt", "mint", "atelier monétaire", "kalykla"},
    "edge": {"canto", "rand", "edge", "tranche", "briauna"},
    "design_description": {"descripción del diseño", "motiv", "design description", "description du motif", "dizaino aprašymas"},
}
def norm(s: str) -> str:
    return re.sub(r"[^\w]+", " ", s.casefold(), flags=re.UNICODE).strip()

def read_xml(data: bytes) -> ET.Element:
    if re.search(br"<!\s*(DOCTYPE|ENTITY)", data, re.I):
        raise ValueError("DTD/entity declarations are forbidden")
    return ET.fromstring(data)

def semantic_map(data: bytes) -> dict:
    root = read_xml(data)
    blocks=[]
    for node in root.iter():
        tag=node.tag.rsplit("}",1)[-1].upper()
        if tag in {"P","TITLE","SUBTITLE"}:
            value=" ".join("".join(node.itertext()).split())
            if value: blocks.append(value)
    aliases={norm(a):k for k,vals in LABELS.items() for a in vals}
    fields, unmatched, consumed = {}, [], set()
    for i, block in enumerate(blocks):
        if i in consumed: continue
        key=aliases.get(norm(block.rstrip(":")))
        if key and i+1 < len(blocks):
            value=blocks[i+1].strip()
            consumed.add(i+1)
            if key not in fields: fields[key]={"value_original":value,"label_original":block}
            else: fields[key]={"ambiguous":True,"observations":[fields[key],{"value_original":value,"label_original":block}]}
        elif not any(norm(block).startswith(a) for a in aliases):
            unmatched.append(block)
    # A label-value pair is a proposal, never a verified catalog fact.
    return {"fields":fields,"unmapped_paragraphs":unmatched,"review_required":True}

def candidate(data: bytes, *, source_uri: str, external_id: str, language: str|None=None) -> dict:
    return {
      "contract_version":"1.1","source_system":"eu-cellar-formex",
      "external_id":external_id,"source_uri":source_uri,
      "captured_at":datetime.now(timezone.utc).isoformat(),
      "parser_version":VERSION,"language":language,
      "payload_sha256":hashlib.sha256(data).hexdigest(),
      "entity_type":"coin_candidate","semantic":semantic_map(data),
      "original_payload_retained":False,
      "images_imported":False,"status":"needs_review","published":False
    }

def main():
    import argparse
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("input",type=Path);p.add_argument("--source-uri",required=True)
    p.add_argument("--external-id",required=True);p.add_argument("--language")
    p.add_argument("--output",type=Path)
    a=p.parse_args()
    raw=a.input.read_bytes()
    if a.input.suffix.lower()==".zip":
        with zipfile.ZipFile(a.input) as z:
            names=[n for n in z.namelist() if n.lower().endswith(".fmx.xml") and ".000101." in n.lower()]
            if len(names)!=1: raise ValueError(f"Expected one principal XML, found {len(names)}")
            raw=z.read(names[0])
    result=candidate(raw,source_uri=a.source_uri,external_id=a.external_id,language=a.language)
    text=json.dumps(result,ensure_ascii=False,indent=2)
    if a.output: a.output.write_text(text+"\n",encoding="utf-8")
    else: print(text)
if __name__=="__main__": main()
