#!/usr/bin/env python3
"""Resolve EUR-Lex ELI documents to official CELLAR Formex item URIs.

Uses the Publications Office SPARQL endpoint and the documented CELLAR WEMI
relations. Discovery is read-only; it downloads nothing and imports no images.
"""
from __future__ import annotations
import argparse, json, urllib.parse, urllib.request
from pathlib import Path

ENDPOINT = "https://publications.europa.eu/webapi/rdf/sparql"
CDM = "http://publications.europa.eu/ontology/cdm#"

def build_query(eli: str, language: str = "ENG") -> str:
    if not eli.startswith(("http://data.europa.eu/eli/", "https://data.europa.eu/eli/")):
        raise ValueError("Only official data.europa.eu ELI URIs are accepted")
    if not language.isalpha() or len(language) != 3:
        raise ValueError("language must be a three-letter ISO 639-3 code")
    # Bind the supplied ELI as a literal, not executable SPARQL syntax.
    literal = json.dumps(eli)
    lang = json.dumps(language.upper())
    return f"""PREFIX cdm: <{CDM}>
PREFIX purl: <http://purl.org/dc/elements/1.1/>
PREFIX owl: <http://www.w3.org/2002/07/owl#>
SELECT DISTINCT ?work ?expr ?manif ?format ?item WHERE {{
  ?work cdm:resource_legal_eli ?eli .
  FILTER(STR(?eli) = {literal})
  ?expr cdm:expression_belongs_to_work ?work ;
        cdm:expression_uses_language ?lang .
  ?lang purl:identifier ?langCode .
  FILTER(STR(?langCode) = {lang})
  ?manif cdm:manifestation_manifests_expression ?expr ;
         cdm:manifestation_type ?format .
  ?item cdm:item_belongs_to_manifestation ?manif .
  FILTER(CONTAINS(LCASE(STR(?format)), "fmx"))
}} ORDER BY ?item"""

def discover(eli: str, language: str = "ENG", timeout: int = 45) -> dict:
    query = build_query(eli, language)
    body = urllib.parse.urlencode({"query": query}).encode()
    request = urllib.request.Request(
        ENDPOINT, data=body,
        headers={"Accept": "application/sparql-results+json",
                 "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
                 "User-Agent": "album-numismatico-cellar-discovery/0.1"},
        method="POST")
    with urllib.request.urlopen(request, timeout=timeout) as response:
        payload = json.loads(response.read().decode("utf-8"))
    rows = payload.get("results", {}).get("bindings", [])
    results = []
    for row in rows:
        item = row.get("item", {}).get("value", "")
        if not item.startswith("http://publications.europa.eu/resource/cellar/"):
            continue
        results.append({k: row.get(k, {}).get("value") for k in
                        ("work", "expr", "manif", "format", "item")})
    return {"eli": eli, "language": language.upper(), "endpoint": ENDPOINT,
            "query_version": "1.0", "items": results,
            "status": "resolved" if results else "no_formex_item"}

def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("eli")
    parser.add_argument("--language", default="ENG")
    parser.add_argument("--output", type=Path)
    args = parser.parse_args()
    result = discover(args.eli, args.language)
    text = json.dumps(result, ensure_ascii=False, indent=2)
    if args.output:
        args.output.write_text(text + "\\n", encoding="utf-8")
    else:
        print(text)

if __name__ == "__main__":
    main()
