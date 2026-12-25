#!/usr/bin/env python3
"""Download a CELLAR Item URI to a local Formex package, without importing images."""
from __future__ import annotations
import argparse, hashlib, json, time, urllib.error, urllib.request, zipfile
from pathlib import Path

MAX_BYTES=40*1024*1024
def fetch(uri: str, output: Path, *, timeout: int=30, attempts: int=3) -> dict:
    if not uri.startswith(("https://publications.europa.eu/resource/cellar/","http://publications.europa.eu/resource/cellar/")):
        raise ValueError("Only official publications.europa.eu CELLAR resource URIs are accepted")
    request=urllib.request.Request(uri,headers={"Accept":"application/zip, application/xml, application/octet-stream","User-Agent":"album-numismatico-catalog-ingestion/0.1"})
    last=None
    for attempt in range(attempts):
        try:
            with urllib.request.urlopen(request,timeout=timeout) as response:
                data=response.read(MAX_BYTES+1)
                final_url=response.geturl()
                if len(data)>MAX_BYTES: raise ValueError("CELLAR package exceeds 40 MiB safety limit")
                if not final_url.startswith("https://publications.europa.eu/resource/cellar/"):
                    raise ValueError("Unexpected redirect outside official CELLAR host")
                if data[:2]==b"PK":
                    import io
                    with zipfile.ZipFile(io.BytesIO(data)) as archive:
                        names=[n for n in archive.namelist() if n.lower().endswith(".fmx.xml") and ".000101." in n.lower()]
                        if len(names)!=1: raise ValueError(f"Expected one principal Formex XML, found {len(names)}")
                elif b"<" not in data[:100]:
                    raise ValueError("Response is neither a ZIP package nor XML")
                output.parent.mkdir(parents=True,exist_ok=True)
                output.write_bytes(data)
                return {"requested_uri":uri,"final_uri":final_url,"bytes":len(data),"sha256":hashlib.sha256(data).hexdigest(),"content_type":response.headers.get("Content-Type"),"saved_to":str(output),"images_extracted":False}
        except (urllib.error.URLError,TimeoutError) as exc:
            last=exc
            if attempt+1<attempts: time.sleep(2**attempt)
    raise RuntimeError(f"CELLAR download failed after {attempts} attempts: {last}")

def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument("item_uri");p.add_argument("output",type=Path)
    a=p.parse_args();print(json.dumps(fetch(a.item_uri,a.output),ensure_ascii=False,indent=2))
if __name__=="__main__": main()
