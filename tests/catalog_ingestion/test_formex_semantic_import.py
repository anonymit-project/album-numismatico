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
    def test_inline_bold_formex_label_and_value(self):
        xml = b'<ROOT><P><HT TYPE="BOLD">Issuing country:</HT> The Principality of Monaco</P></ROOT>'
        result = semantic_map(xml)
        self.assertEqual(result["fields"]["issuer"]["value_original"], "The Principality of Monaco")
        self.assertEqual(result["fields"]["issuer"]["mapping_method"], "bold_inline")
        self.assertEqual(result["unmapped_paragraphs"], [])

    def test_three_duplicate_observations_remain_ambiguous(self):
        xml = b'<ROOT><P>Tirada</P><P>100</P><P>Tirada</P><P>200</P><P>Tirada</P><P>300</P></ROOT>'
        result = semantic_map(xml)
        self.assertTrue(result["fields"]["mintage"]["ambiguous"])
        self.assertEqual(len(result["fields"]["mintage"]["observations"]), 3)

    def test_adjacent_label_is_not_consumed_as_previous_value(self):
        xml = b'<ROOT><P>Tirada</P><P>100</P><P>First issued</P><P>2025</P></ROOT>'
        result = semantic_map(xml)
        self.assertEqual(result["fields"]["mintage"]["value_original"], "100")
        self.assertEqual(result["fields"]["issue_date"]["value_original"], "2025")

if __name__=="__main__": unittest.main()
