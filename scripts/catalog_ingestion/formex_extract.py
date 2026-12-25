#!/usr/bin/env python3
"""Conservative CELLAR/Formex extractor. It produces review candidates, never catalog rows."""
from __future__ import annotations
import argparse, json, re, zipfile
from pathlib import Path
from xml.etree import ElementTree as ET

def _safe_xml(data: bytes) -> ET.Element:
    if re.search(br"<!\\s*(DOCTYPE|ENTITY)", data, re.IGNORECASE):
        raise ValueError("DTD/entity declarations are not accepted")
    return ET.fromstring(data)

def extract_formex(data: bytes, *, source_uri: str, external_id: str,
                   issuer: str, currency: str, language: str | None = None) -> dict:
    root = _safe_xml(data)
    paragraphs, dates, numbers, image_refs = [], [], [], []
    for node in root.iter():
        tag = node.tag.rsplit("}", 1)[-1]
        if tag in {"P", "TITLE", "SUBTITLE"}:
            value = " ".join("".join(node.itertext()).split())
            if value: paragraphs.append(value)
        elif tag == "DATE":
            value = node.attrib.get("ISO")
            if value and re.fullmatch(r"\\d{8}", value): dates.append(value)
        elif tag == "FT" and node.attrib.get("TYPE") == "NUMBER":
            value = " ".join("".join(node.itertext()).split())
            if value: numbers.append(value)
        elif tag == "INCL.ELEMENT":
            ref = node.attrib.get("REF") or node.attrib.get("FILE") or node.attrib.get("NAME")
            if ref: image_refs.append(ref)
    return {
        "contract_version": "1.0", "source_system": "eu-cellar-formex",
        "external_id": external_id, "source_uri": source_uri,
        "issuer_candidate": issuer, "currency_candidate": currency,
        "item_type_candidate": "coin", "language": language,
        "extraction": {"paragraphs": paragraphs, "dates_iso": sorted(set(dates)),
                       "numeric_literals": numbers, "image_references_not_imported": image_refs},
        "decision": "needs_field_mapping_and_review", "published": False,
    }

def extract_package(path: Path, **metadata) -> dict:
    if path.suffix.lower() != ".zip": return extract_formex(path.read_bytes(), **metadata)
    with zipfile.ZipFile(path) as archive:
        candidates = [n for n in archive.namelist()
                      if n.lower().endswith(".fmx.xml") and ".000101." in n.lower()]
        if len(candidates) != 1:
            raise ValueError(f"Expected one principal .000101.fmx.xml, found {len(candidates)}")
        return extract_formex(archive.read(candidates[0]), **metadata)

def main() -> None:
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("input", type=Path); p.add_argument("--source-uri", required=True)
    p.add_argument("--external-id", required=True); p.add_argument("--issuer", required=True)
    p.add_argument("--currency", default="EUR"); p.add_argument("--language")
    a = p.parse_args()
    result = extract_package(a.input, source_uri=a.source_uri, external_id=a.external_id,
                             issuer=a.issuer, currency=a.currency, language=a.language)
    print(json.dumps(result, ensure_ascii=False, indent=2))
if __name__ == "__main__": main()
