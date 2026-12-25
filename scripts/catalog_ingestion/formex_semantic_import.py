#!/usr/bin/env python3
"""Conservative multilingual CELLAR/Formex semantic mapper."""
from __future__ import annotations
import hashlib, json, re, urllib.request, zipfile
from datetime import datetime, timezone
from pathlib import Path
from xml.etree import ElementTree as ET

VERSION = "0.3.0"
LABELS = {
    "issuer": {"país emisor", "land", "country of issue", "pays émetteur", "šalis emitentė", "issuing country"},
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

def _text(node: ET.Element) -> str:
    return " ".join("".join(node.itertext()).split())

def _inline_bold_pairs(paragraph: ET.Element, aliases: dict[str, str]) -> list[tuple[str, str, str]]:
    children = list(paragraph)
    pairs = []
    for index, child in enumerate(children):
        if child.tag.rsplit("}", 1)[-1].upper() != "HT":
            continue
        if child.attrib.get("TYPE", "").upper() != "BOLD":
            continue
        label = _text(child).rstrip(":").strip()
        key = aliases.get(norm(label))
        if not key:
            continue
        trailing = [child.tail or ""]
        for sibling in children[index + 1:]:
            trailing.append(_text(sibling))
            trailing.append(sibling.tail or "")
        value = " ".join(" ".join(trailing).split()).strip(" :")
        if value:
            pairs.append((key, label, value))
    return pairs

def semantic_map(data: bytes) -> dict:
    root = read_xml(data)
    blocks = []
    inline = []
    inline_paragraphs = set()
    aliases = {norm(a): k for k, vals in LABELS.items() for a in vals}
    for node in root.iter():
        tag = node.tag.rsplit("}", 1)[-1].upper()
        if tag in {"P", "TITLE", "SUBTITLE"}:
            value = _text(node)
            if value:
                blocks.append(value)
            if tag == "P":
                pairs = _inline_bold_pairs(node, aliases)
                if pairs:
                    inline_paragraphs.add(value)
                    inline.extend(pairs)
    observations: dict[str, list[dict]] = {}
    consumed = set()
    for key, label, value in inline:
        observations.setdefault(key, []).append({"value_original": value, "label_original": label, "mapping_method": "bold_inline"})
    for i, block in enumerate(blocks):
        if i in consumed:
            continue
        key = aliases.get(norm(block.rstrip(":")))
        if not key or i + 1 >= len(blocks):
            continue
        next_value = blocks[i + 1].strip()
        # Do not consume the next paragraph if it is itself another known label.
        if norm(next_value.rstrip(":")) in aliases:
            continue
        observations.setdefault(key, []).append({"value_original": next_value, "label_original": block, "mapping_method": "adjacent_blocks"})
        consumed.add(i + 1)
    fields = {}
    for key, values in observations.items():
        fields[key] = values[0] if len(values) == 1 else {"ambiguous": True, "observations": values}
    unmatched = [block for i, block in enumerate(blocks) if i not in consumed
                 and block not in inline_paragraphs
                 and not aliases.get(norm(block.rstrip(":")))]
    return {"fields": fields, "unmapped_paragraphs": unmatched, "review_required": True}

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
