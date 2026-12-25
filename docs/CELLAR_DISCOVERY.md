# CELLAR discovery — ELI to Formex item

Status: implementation added; live endpoint resolution not yet verified in this environment.

## Official data model and endpoint

The Publications Office documents its CELLAR knowledge graph and SPARQL endpoint at:
- https://op.europa.eu/en/web/cellar/cellar-data/metadata/knowledge-graph
- https://publications.europa.eu/webapi/rdf/sparql

The documented WEMI relations are:
- `cdm:expression_belongs_to_work`
- `cdm:expression_uses_language`
- `cdm:manifestation_manifests_expression`
- `cdm:item_belongs_to_manifestation`

The query also uses `cdm:resource_legal_eli` to resolve the ELI. Returned item URIs are accepted only on the official CELLAR resource host. Formex format is filtered by its manifestation type.

## Implementation

- `scripts/catalog_ingestion/cellar_discover.py` performs a read-only SPARQL POST and emits candidate item URIs.
- `tests/catalog_ingestion/test_cellar_discover.py` checks query construction, input validation and host filtering.
- Discovery never downloads packages, imports images, writes Supabase, or publishes catalog facts.
- Next step after running in a network-enabled environment: inspect exact returned manifestation formats and item URI shape; download the principal XML with `cellar_fetch.py`; then add original-source regression fixtures only where redistribution terms permit.

## Test targets

- Spain: `http://data.europa.eu/eli/C/2025/3839/oj`
- Monaco: `http://data.europa.eu/eli/C/2026/419/oj`

A zero-result response is an unresolved source/metadata condition, not proof that the notice lacks Formex. Do not silently fall back to guessed identifiers.
