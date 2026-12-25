#!/usr/bin/env python3
"""Index BBK III/IIIa image variants from the official Bundesbank archive page.

Image URLs and alt labels are captured as source references only. No image bytes
are downloaded or admitted to the catalogue.
"""
from __future__ import annotations
import argparse
import json
import re
import urllib.request
from collections import defaultdict
from html.parser import HTMLParser
from pathlib import Path

SOURCE_URL = "https://www.bundesbank.de/en/bundesbank/numismatics/pictures-archive/banknotes-of-the-bbk-iii-iiia-series-616554"
ALT = re.compile(r"^(\d+) Deutsche Mark \((\d{4})\) - (obverse|reverse)$", re.I)

class ImageIndexParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.images = []
    def handle_starttag(self, tag, attrs):
        if tag.lower() != "img":
            return
        data = dict(attrs)
        alt = " ".join((data.get("alt") or "").split())
        match = ALT.match(alt)
        if not match:
            return
        self.images.append({
            "denomination": int(match.group(1)),
            "year_label": int(match.group(2)),
            "side": match.group(3).lower(),
            "alt": alt,
            "image_reference": data.get("src") or data.get("data-src"),
        })

def parse_archive(html: str) -> dict:
    parser = ImageIndexParser()
    parser.feed(html)
    grouped = defaultdict(dict)
    for image in parser.images:
        key = (image["denomination"], image["year_label"])
        grouped[key].setdefault(image["side"], []).append(image["image_reference"])
    candidates = []
    for (denomination, year), sides in sorted(grouped.items()):
        candidates.append({
            "currency": "DEM", "denomination": denomination,
            "year_label": year, "source_url": SOURCE_URL,
            "obverse_references": sides.get("obverse", []),
            "reverse_references": sides.get("reverse", []),
            "missing_sides": [side for side in ("obverse", "reverse") if not sides.get(side)],
            "status": "needs_review", "images_downloaded": False,
            "published": False,
        })
    return {"source": SOURCE_URL, "candidate_count": len(candidates),
            "image_reference_count": len(parser.images), "candidates": candidates}

def fetch(timeout: int = 30) -> str:
    request = urllib.request.Request(SOURCE_URL, headers={"User-Agent": "album-numismatico-source-audit/0.1"})
    with urllib.request.urlopen(request, timeout=timeout) as response:
        if response.status != 200:
            raise RuntimeError(f"Unexpected HTTP status: {response.status}")
        raw = response.read(8 * 1024 * 1024 + 1)
    if len(raw) > 8 * 1024 * 1024:
        raise ValueError("Source page exceeds 8 MiB safety limit")
    return raw.decode("utf-8", errors="replace")

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--input", type=Path)
    parser.add_argument("--output", type=Path)
    args = parser.parse_args()
    html = args.input.read_text(encoding="utf-8") if args.input else fetch()
    result = json.dumps(parse_archive(html), ensure_ascii=False, indent=2)
    if args.output:
        args.output.parent.mkdir(parents=True, exist_ok=True)
        args.output.write_text(result + "\n", encoding="utf-8")
    else:
        print(result)

if __name__ == "__main__":
    main()
