import sys
import unittest
from pathlib import Path
from unittest.mock import patch
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "scripts" / "catalog_ingestion"))
import bundesbank_dem_import as importer

class BundesbankParserTests(unittest.TestCase):
    def test_extracts_a_complete_denomination_as_review_candidate(self):
        html = """
        <h2>5 DEM (Deutsche Mark) banknotes, BBK3 series</h2>
        <table>
          <tr><th>feature</th><th>shaping</th></tr>
          <tr><td>Colour</td><td>Greenish-yellow</td></tr>
          <tr><td>Size</td><td>122 x 62mm</td></tr>
          <tr><td>Front side</td><td>Bettina von Armin</td></tr>
          <tr><td>Reverse side</td><td>Brandenburg Gate</td></tr>
          <tr><td>First issued</td><td>27 October 1992</td></tr>
        </table>
        """
        result = importer.parse_html(html)
        self.assertEqual(result["candidate_count"], 1)
        candidate = result["candidates"][0]
        self.assertEqual(candidate["denomination"], 5)
        self.assertEqual(candidate["fields"]["dimensions"], "122 x 62mm")
        self.assertEqual(candidate["status"], "needs_review")
        self.assertFalse(candidate["published"])
        self.assertFalse(candidate["images_imported"])

    def test_duplicate_values_are_not_silently_selected(self):
        html = """
        <h2>10 DEM banknotes, BBK3 series</h2><table>
        <tr><td>Colour</td><td>Blue</td></tr>
        <tr><td>Colour</td><td>Violet</td></tr></table>
        """
        candidate = importer.parse_html(html)["candidates"][0]
        self.assertNotIn("color", candidate["fields"])
        self.assertEqual(candidate["ambiguous_fields"]["color"], ["Blue", "Violet"])

    def test_unknown_url_is_rejected(self):
        with self.assertRaises(ValueError):
            importer.fetch("https://example.org/fake")

if __name__ == "__main__":
    unittest.main()
