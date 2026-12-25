import sys
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "scripts" / "catalog_ingestion"))
import cellar_pilot

class CellarPilotTests(unittest.TestCase):
    def test_pilot_never_publishes_or_writes_supabase(self):
        discovery = {
            "status": "resolved",
            "items": [{"format": "fmx4"}],
            "formex_items": [{"item": "http://publications.europa.eu/resource/cellar/test.000101.fmx.xml",
                              "format": "fmx4"}]
        }
        def fake_fetch(uri, output, **kwargs):
            output.write_bytes(b"<ROOT><P>Tirada</P><P>1000</P></ROOT>")
            return {"sha256": "abc", "bytes": 40}
        with patch.object(cellar_pilot.cellar_discover, "discover", return_value=discovery), \
             patch.object(cellar_pilot.cellar_fetch, "fetch", side_effect=fake_fetch):
            result = cellar_pilot.run_pilot(["http://data.europa.eu/eli/C/2025/3839/oj"])
        self.assertFalse(result["published"])
        self.assertEqual(result["supabase_writes"], 0)
        self.assertEqual(result["images_imported"], 0)
        self.assertEqual(len(result["elis"][0]["candidates"]), 1)
        self.assertEqual(result["elis"][0]["status"], "needs_review")

    def test_no_formex_is_reported_without_fabricating_candidate(self):
        discovery = {"status": "resolved", "items": [{"format": "pdf"}], "formex_items": []}
        with patch.object(cellar_pilot.cellar_discover, "discover", return_value=discovery):
            result = cellar_pilot.run_pilot(["http://data.europa.eu/eli/C/2025/3839/oj"])
        self.assertEqual(result["elis"][0]["status"], "no_formex_items")
        self.assertEqual(result["elis"][0]["candidates"], [])

if __name__ == "__main__":
    unittest.main()
