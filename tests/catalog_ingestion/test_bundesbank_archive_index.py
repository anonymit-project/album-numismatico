import sys
import unittest
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "scripts" / "catalog_ingestion"))
import bundesbank_archive_index as indexer

class BundesbankArchiveIndexTests(unittest.TestCase):
    def test_pairs_obverse_reverse_by_denomination_and_year(self):
        html = """
        <img alt="50 Deutsche Mark (1991) - obverse" src="/img/50-1991-front.jpg">
        <img alt="50 Deutsche Mark (1991) - reverse" src="/img/50-1991-back.jpg">
        <img alt="50 Deutsche Mark (1996) - obverse" src="/img/50-1996-front.jpg">
        <img alt="50 Deutsche Mark (1996) - reverse" src="/img/50-1996-back.jpg">
        <img alt="100 Deutsche Mark (1989) - obverse" src="/img/100-1989-front.jpg">
        """
        result = indexer.parse_archive(html)
        self.assertEqual(result["candidate_count"], 3)
        first = result["candidates"][0]
        self.assertEqual((first["denomination"], first["year_label"]), (50, 1991))
        self.assertEqual(first["missing_sides"], [])
        self.assertEqual(result["candidates"][2]["missing_sides"], ["reverse"])
        self.assertFalse(first["images_downloaded"])
        self.assertFalse(first["published"])

    def test_unrelated_images_are_ignored(self):
        result = indexer.parse_archive('<img alt="Euro banknote" src="/other.jpg">')
        self.assertEqual(result["candidate_count"], 0)

if __name__ == "__main__":
    unittest.main()
