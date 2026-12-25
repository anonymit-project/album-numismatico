#!/usr/bin/env python3
"""Extract conservative BBK3/BBK3a banknote candidates from the Bundesbank page.

Candidates are evidence records only: no catalogue writes and no image downloads.
"""
from __future__ import annotations
import argparse
import json
import re
import urllib.request
from html.parser import HTMLParser
from pathlib import Path

SOURCE_URL = "https://www.bundesbank.de/en/tasks/cash-management/dem-banknotes-and-dem-coins/-/dem-banknotes-623628"
DENOMINATION = re.compile(r"\b(5|10|20|50|100|200|500|1000)\s*(?:DEM|Deutsche Mark)\b", re.I)
FIELD_ALIASES = {
    "colour": "color", "color": "color", "size": "dimensions",
    "front side": "obverse_description", "reverse side": "reverse_description",
    "first issued": "first_issued",
}

class PageParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.heading_level = 0
        self.heading = []
        self.rows = []
        self.row = []
        self.cell = []
        self.in_cell = False
        self.in_row = False
        self.sections = []
        self.current = None

    def handle_starttag(self, tag, attrs):
        if tag in ("h1", "h2", "h3", "h4"):
            self.heading_level += 1
            self.heading = []
        elif tag == "tr":
            self.in_row, self.row = True, []
        elif tag in ("td", "th") and self.in_row:
            self.in_cell, self.cell = True, []

    def handle_endtag(self, tag):
        if tag in ("h1", "h2", "h3", "h4") and self.heading_level:
            title = " ".join("".join(self.heading).split())
            match = DENOMINATION.search(title)
            if match:
                self.current = {"denomination": int(match.group(1)), "heading": title, "fields": {}}
                self.sections.append(self.current)
            self.heading_level -= 1
        elif tag in ("td", "th") and self.in_cell:
            self.row.append(" ".join("".join(self.cell).split()))
            self.in_cell = False
        elif tag == "tr" and self.in_row:
            if len(self.row) >= 2 and self.current:
                key, value = self.row[0].strip().lower().rstrip(": "), self.row[1].strip()
                field = FIELD_ALIASES.get(key)
                if field and value:
                    self.current["fields"].setdefault(field, []).append(value)
            self.in_row = False

    def handle_data(self, data):
        if self.heading_level:
            self.heading.append(data)
        if self.in_cell:
            self.cell.append(data)

def parse_html(html: str, source_url: str = SOURCE_URL) -> dict:
    parser = PageParser()
    parser.feed(html)
    records = []
    for section in parser.sections:
        fields = section["fields"]
        required = ("color", "dimensions", "obverse_description", "reverse_description", "first_issued")
        missing = [field for field in required if len(fields.get(field, [])) != 1]
        records.append({
            "denomination": section["denomination"], "currency": "DEM",
            "series_candidate": "BBK3/BBK3a", "source_url": source_url,
            "source_heading": section["heading"],
            "fields": {k: v[0] for k, v in fields.items() if len(v) == 1},
            "ambiguous_fields": {k: v for k, v in fields.items() if len(v) > 1},
            "missing_fields": missing, "status": "needs_review",
            "published": False, "images_imported": False,
        })
    return {"source": source_url, "parser_version": "0.1.0",
            "candidate_count": len(records), "candidates": records}

def fetch(url: str = SOURCE_URL, timeout: int = 30) -> str:
    if url != SOURCE_URL:
        raise ValueError("Only the official Bundesbank source URL is allowed")
    request = urllib.request.Request(url, headers={"User-Agent": "album-numismatico-source-audit/0.1"})
    with urllib.request.urlopen(request, timeout=timeout) as response:
        if response.status != 200:
            raise RuntimeError(f"Unexpected HTTP status: {response.status}")
        raw = response.read(8 * 1024 * 1024 + 1)
    if len(raw) > 8 * 1024 * 1024:
        raise ValueError("Source page exceeds 8 MiB safety limit")
    return raw.decode("utf-8", errors="replace")

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--input", type=Path, help="Use a saved HTML snapshot instead of fetching")
    parser.add_argument("--output", type=Path)
    args = parser.parse_args()
    html = args.input.read_text(encoding="utf-8") if args.input else fetch()
    result = json.dumps(parse_html(html), ensure_ascii=False, indent=2)
    if args.output:
        args.output.write_text(result + "\n", encoding="utf-8")
    else:
        print(result)

if __name__ == "__main__":
    main()
