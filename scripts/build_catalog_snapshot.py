"""Genera supabase/snapshot/catalog.sql desde un JSON {tabla: [filas]} exportado de la base real.

Consulta de exportación (una fila, una columna), por cada tabla de TABLES:
  select json_build_object('issuer', (select json_agg(t order by id) from public.issuer t), ...);
Solo tablas de catálogo: nunca user_* ni auth.*.
"""
import json
import sys
from pathlib import Path

# Orden compatible con las claves ajenas y los triggers de existencia.
TABLES = [
    "catalog_source", "issuer", "issuer_alias", "issuer_relation", "monetary_authority", "currency", "issuer_currency",
    "monetary_authority_currency", "currency_transition", "denomination", "catalog_series", "producer",
    "design_side", "catalog_design", "catalog_issue", "catalog_issue_producer", "catalog_issue_date", "catalog_variant",
    "catalog_issue_monetary_authority", "catalog_image", "currency_status_event", "external_identifier", "catalog_evidence",
]

data = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
out = [
    "-- Copia del catálogo real (sin datos de usuarios). Generado por scripts/build_catalog_snapshot.py.",
    "-- Solo para una base VACÍA con las migraciones aplicadas:",
    "--   psql --single-transaction -v ON_ERROR_STOP=1 -f supabase/snapshot/catalog.sql",
    "DO $$ BEGIN IF EXISTS (SELECT 1 FROM public.catalog_design) THEN",
    "  RAISE EXCEPTION 'El catálogo no está vacío'; END IF; END $$;",
]
for table in TABLES:
    rows = data.get(table) or []
    if not rows:
        continue
    lines = ",\n".join(json.dumps(row, ensure_ascii=False, separators=(",", ":")) for row in rows)
    assert "$snapshot$" not in lines
    out.append(f"\nINSERT INTO public.{table}\nSELECT * FROM jsonb_populate_recordset(NULL::public.{table}, $snapshot$[\n{lines}\n]$snapshot$::jsonb);")
Path(__file__).resolve().parent.parent.joinpath("supabase/snapshot/catalog.sql").write_text("\n".join(out) + "\n", encoding="utf-8")
