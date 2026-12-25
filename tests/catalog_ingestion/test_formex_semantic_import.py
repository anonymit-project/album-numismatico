import sys
import unittest
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "scripts" / "catalog_ingestion"))
from formex_semantic_import import candidate, semantic_map

class FormexSemanticTests(unittest.TestCase):
    def test_spanish_label_value_pair(self):
        result=semantic_map(b'<ROOT><P>Tirada</P><P>500000</P><P>Texto no mapeado</P></ROOT>')
        self.assertEqual(result["fields"]["mintage"]["value_original"],"500000")
        self.assertTrue(result["review_required"])
        self.assertEqual(result["unmapped_paragraphs"],["Texto no mapeado"])
    def test_german_and_english_labels(self):
        result=semantic_map(b'<ROOT><P>Nennwert</P><P>5 Deutsche Mark</P><P>First issued</P><P>27 October 1992</P></ROOT>')
        self.assertEqual(result["fields"]["denomination"]["value_original"],"5 Deutsche Mark")
        self.assertEqual(result["fields"]["issue_date"]["value_original"],"27 October 1992")
    def test_duplicate_label_is_ambiguous(self):
        result=semantic_map(b'<ROOT><P>Tirada</P><P>100</P><P>Tirada</P><P>200</P></ROOT>')
        self.assertTrue(result["fields"]["mintage"]["ambiguous"])
    def test_identity_and_hash_are_stable(self):
        xml=b'<ROOT><P>Valor facial</P><P>2 EUR</P></ROOT>'
        a=candidate(xml,source_uri="https://example.invalid/item",external_id="ELI:test",language="spa")
        b=candidate(xml,source_uri="https://example.invalid/item",external_id="ELI:test",language="spa")
        self.assertEqual(a["payload_sha256"],b["payload_sha256"])
        self.assertEqual(a["external_id"],"ELI:test")
        self.assertFalse(a["published"])
    def test_dtd_is_rejected(self):
        with self.assertRaises(ValueError):
            semantic_map(b'<!DOCTYPE x [<!ENTITY e "boom">]><ROOT>&e;</ROOT>')
if __name__=="__main__": unittest.main()
