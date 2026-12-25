#!/usr/bin/env python3
"""Run a read-only CELLAR discovery/download/extraction pilot for one or more ELIs."""
from __future__ import annotations
import argparse
import hashlib
import json
import tempfile
import zipfile
from pathlib import Path

import cellar_discover
import cellar_fetch
import formex_semantic_import

def principal_xml(path: Path) -> bytes:
    raw = path.read_bytes()
    if raw[:2] != b"PK":
        return raw
    with zipfile.ZipFile(path) as archive:
        names = [n for n in archive.namelist()
                 if n.lower().endswith(".fmx.xml") and ".000101." in n.lower()]
        if len(names) != 1:
            raise ValueError(f"Expected one principal Formex XML, found {len(names)}")
        return archive.read(names[0])

def run_pilot(elis: list[str], language: str = "ENG", timeout: int = 45) -> dict:
    report = {"pilot_version": "0.1.0", "language": language.upper(),
              "elis": [], "published": False, "supabase_writes": 0,
              "images_imported": 0}
    with tempfile.TemporaryDirectory(prefix="album-cellar-pilot-") as tmp:
        temp = Path(tmp)
        for index, eli in enumerate(elis):
            discovery = cellar_discover.discover(eli, language, timeout)
            entry = {"eli": eli, "discovery_status": discovery["status"],
                     "formats_found": sorted({x.get("format") or "" for x in discovery["items"]}),
                     "item_count": len(discovery["items"]), "candidates": [], "errors": []}
            for item_index, item in enumerate(discovery["formex_items"]):
                uri = item["item"]
                try:
                    downloaded = temp / f"{index}-{item_index}.payload"
                    fetch_meta = cellar_fetch.fetch(uri, downloaded, timeout=timeout)
                    xml = principal_xml(downloaded)
                    candidate = formex_semantic_import.candidate(
                        xml, source_uri=uri, external_id=uri, language=language)
                    candidate["download_sha256"] = fetch_meta["sha256"]
                    candidate["download_bytes"] = fetch_meta["bytes"]
                    candidate["manifestation_format"] = item.get("format")
                    entry["candidates"].append(candidate)
                except Exception as exc:
                    entry["errors"].append({"item_uri": uri, "error": str(exc)})
            entry["formex_item_count"] = len(discovery["formex_items"])
            entry["status"] = ("needs_review" if entry["candidates"] else
                               "source_error" if entry["errors"] else
                               "no_formex_items")
            report["elis"].append(entry)
    return report

def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--eli", action="append", required=True,
                        help="Official data.europa.eu ELI URI; repeat for multiple documents")
    parser.add_argument("--language", default="ENG")
    parser.add_argument("--timeout", type=int, default=45)
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    result = run_pilot(args.eli, args.language, args.timeout)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n",
                           encoding="utf-8")
    print(json.dumps({"output": str(args.output), "documents": len(result["elis"]),
                      "candidates": sum(len(x["candidates"]) for x in result["elis"]),
                      "errors": sum(len(x["errors"]) for x in result["elis"]),
                      "published": False, "supabase_writes": 0}, indent=2))

if __name__ == "__main__":
    main()
