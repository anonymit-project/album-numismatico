import sys, unittest, zipfile
from pathlib import Path
from tempfile import TemporaryDirectory
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "scripts" / "catalog_ingestion"))
from formex_extract import extract_formex, extract_package

FIXTURE = b"""<?xml version="1.0" encoding="UTF-8"?>
<FORMEX><DATE ISO="20260121">21 January 2026</DATE>
<P>Issuing country: The Principality of Monaco</P>
<P>Date of issue: September 2025</P>
<P>1, 2 and 5 cent: The Grimaldi coat of arms is featured.</P>
<FT TYPE="NUMBER">500000</FT>
<INCL.ELEMENT TYPE="TIFF" REF="coin-face.tif"/></FORMEX>"""

class FormexExtractTests(unittest.TestCase):
    def metadata(self):
        return dict(source_uri="https://eur-lex.europa.eu/eli/C/2026/419/oj/eng",
                    external_id="OJ:C/2026/419", issuer="Monaco", currency="EUR", language="en")
    def test_extracts_observed_literals_and_keeps_unpublished(self):
        r = extract_formex(FIXTURE, **self.metadata())
        self.assertEqual(r["extraction"]["dates_iso"], ["20260121"])
        self.assertEqual(r["extraction"]["numeric_literals"], ["500000"])
        self.assertEqual(r["extraction"]["image_references_not_imported"], ["coin-face.tif"])
        self.assertFalse(r["published"])
    def test_identity_is_repeatable(self):
        a, b = extract_formex(FIXTURE, **self.metadata()), extract_formex(FIXTURE, **self.metadata())
        self.assertEqual((a["source_system"], a["external_id"]), (b["source_system"], b["external_id"]))
    def test_zip_selects_principal_xml(self):
        with TemporaryDirectory() as tmp:
            p = Path(tmp) / "sample.zip"
            with zipfile.ZipFile(p, "w") as z:
                z.writestr("C_202600419EN.doc.fmx.xml", b"<DOC/>")
                z.writestr("C_202600419EN.000101.fmx.xml", FIXTURE)
            r = extract_package(p, **self.metadata())
            self.assertIn("The Principality of Monaco", " ".join(r["extraction"]["paragraphs"]))
    def test_rejects_entity_declarations(self):
        with self.assertRaises(ValueError):
            extract_formex(b'<!DOCTYPE x [<!ENTITY e "boom">]><x>&e;</x>', **self.metadata())
if __name__ == "__main__": unittest.main()
