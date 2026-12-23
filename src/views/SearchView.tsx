import { useEffect, useMemo, useState } from "react";
import { CollectionEntryEditor } from "../components/CollectionEntryEditor";
import { useAuth } from "../auth/AuthProvider";
import { createCollectionEntry, filterAlbumPieces, loadAlbumSnapshot } from "../data/album";
import type { AlbumPiece } from "../data/album";

export function SearchView() {
  const { session } = useAuth();
  const [pieces, setPieces] = useState<AlbumPiece[]>([]);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<AlbumPiece | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    loadAlbumSnapshot()
      .then((snapshot) => { if (active) setPieces(snapshot.pieces); })
      .catch((cause: unknown) => { if (active) setError(cause instanceof Error ? cause.message : "No se pudo consultar el catálogo."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [session?.user.id]);

  const results = useMemo(
    () => filterAlbumPieces(pieces, { issuerId: "", itemType: "all", ownership: "all", query }),
    [pieces, query],
  );

  async function save(values: { issueId: string | null; quantity: number; specificYear: number | null; conditionGrade: number | null; notes: string | null }) {
    if (!selected) return;
    await createCollectionEntry({ designId: selected.design.id, ...values });
    setSelected(null);
    const snapshot = await loadAlbumSnapshot();
    setPieces(snapshot.pieces);
  }

  return <>
    <div className="view-heading"><span className="eyebrow">Catálogo</span><h1>Buscar</h1><p>Busca en emisores, monedas, emisiones, valores faciales y años del catálogo disponible.</p></div>
    <div className="search-toolbar"><input autoFocus aria-label="Buscar en el catálogo" placeholder="Ej. España, 2 euros, 2015…" value={query} onChange={(event) => setQuery(event.target.value)} /><span>{results.length} resultados</span></div>
    {loading ? <p className="loading-state">Cargando catálogo…</p> : null}
    {error ? <p className="form-error" role="alert">{error}</p> : null}
    {!loading && !error && results.length === 0 ? <div className="empty-state"><h2>{pieces.length ? "Sin resultados" : "Catálogo vacío"}</h2><p>{pieces.length ? "No hay coincidencias para esta búsqueda." : "Todavía no hay registros disponibles."}</p></div> : null}
    <section className="search-results">{results.map((piece) => <article className="search-result" key={piece.design.id}>
      <div><span className="eyebrow">{piece.issuer.name} · {piece.currency.name}</span><h2>{piece.design.description || piece.issues[0]?.face_value_original || piece.currency.name}</h2><p>{piece.issues.slice(0, 5).map((issue) => [issue.face_value_original, issue.year, issue.series].filter(Boolean).join(" · ")).join(" / ")}</p></div>
      <button type="button" onClick={() => setSelected(piece)}>Registrar</button>
    </article>)}</section>
    {selected ? <div className="editor-overlay"><CollectionEntryEditor piece={selected} entry={null} onSave={save} onCancel={() => setSelected(null)} /></div> : null}
  </>;
}
