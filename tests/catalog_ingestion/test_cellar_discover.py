import json
import sys
import unittest
from pathlib import Path
from unittest.mock import patch
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "scripts" / "catalog_ingestion"))
import cellar_discover

ELI = "http://data.europa.eu/eli/C/2025/3839/oj"

class CellarDiscoverTests(unittest.TestCase):
    def test_query_uses_documented_wemi_relations_and_exact_eli(self):
        query = cellar_discover.build_query(ELI)
        self.assertIn("cdm:resource_legal_eli", query)
        self.assertIn("cdm:expression_belongs_to_work", query)
        self.assertIn("cdm:manifestation_manifests_expression", query)
        self.assertIn("cdm:item_belongs_to_manifestation", query)
        self.assertIn(ELI, query)

    def test_rejects_non_eli_and_invalid_language(self):
        with self.assertRaises(ValueError):
            cellar_discover.build_query("https://example.org/doc")
        with self.assertRaises(ValueError):
            cellar_discover.build_query(ELI, "english")

    def test_discovery_returns_only_official_cellar_items(self):
        payload = {"results": {"bindings": [
            {"work": {"value": "urn:work"},
             "expr": {"value": "urn:expr"},
             "manif": {"value": "urn:manif"},
             "format": {"value": "fmx4"},
             "item": {"value": "http://publications.europa.eu/resource/cellar/abc.000101.fmx.xml"}},
            {"item": {"value": "https://evil.example/file.zip"}}
        ]}}
        class Response:
            def __enter__(self): return self
            def __exit__(self, *args): return False
            def read(self): return json.dumps(payload).encode()
        with patch.object(cellar_discover.urllib.request, "urlopen", return_value=Response()):
            result = cellar_discover.discover(ELI)
        self.assertEqual(result["status"], "resolved")
        self.assertEqual(len(result["items"]), 1)
        self.assertTrue(result["items"][0]["item"].startswith(
            "http://publications.europa.eu/resource/cellar/"))

if __name__ == "__main__":
    unittest.main()
