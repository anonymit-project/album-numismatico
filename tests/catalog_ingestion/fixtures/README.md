# Formex fixture provenance

The XML fixture embedded in test_formex_extract.py is deliberately synthetic,
not a downloaded CELLAR payload. Its element patterns (DATE ISO, P, FT TYPE=NUMBER
and INCL.ELEMENT) are taken from the structures described in docs/CELLAR_POC.md.
It validates extraction mechanics only.

Before production use, add an unmodified redistributable Formex sample with
verified rights and a checksum, and validate field-label mapping against the
Spanish, Lithuanian and Monaco source payloads. The extractor does not infer
semantic fields, create canonical designs/issues, or import image bytes.
