import { useEffect, useMemo, useState } from "react";
import { CollectionEntryEditor } from "../components/CollectionEntryEditor";
import { useAuth } from "../auth/AuthProvider";
import {
  createCollectionEntry, deleteCollectionEntry, filterAlbumPieces,
  loadAlbumSnapshot, updateCollectionEntry,
} from "../data/album";
import type { AlbumPiece, CollectionEntry } from "../data/album";

export function SearchView() {
  const { session } = useAuth();
  const [pieces, setPieces] = useState<AlbumPiece[]>([]);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<{ piece: AlbumPiece; entry: CollectionEntry | null } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function refresh() {
    const snapshot = await loadAlbumSnapshot();
    setPieces(snapshot.pieces);
  }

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
    if (selected.entry) await updateCollectionEntry(selected.entry.id, values);
    else await createCollectionEntry({ designId: selected.piece.design.id, ...values });
    setSelected(null);
    await refresh();
  }

  async function remove() {
    if (!selected?.entry) return;
    await deleteCollectionEntry(selected.entry.id);
    setSelected(null);
    await refresh();
  }

  return <>
    <div className="view-heading"><span className="eyebrow">Catálogo</span><h1>Buscar</h1><p>Busca en emisores, monedas, emisiones, valores faciales y años del catálogo disponible.</p></div>
    <div className="search-toolbar"><input autoFocus aria-label="Buscar en el catálogo" placeholder="Ej. España, 2 euros, 2015…" value={query} onChange={(event) => setQuery(event.target.value)} /><span>{results.length} resultados</span></div>
    {loading ? <p className="loading-state">Cargando catálogo…</p> : null}
    {error ? <p className="form-error" role="alert">{error}</p> : null}
    {!loading && !error && results.length === 0 ? <div className="empty-state"><h2>{pieces.length ? "Sin resultados" : "Catálogo vacío"}</h2><p>{pieces.length ? "No hay coincidencias para esta búsqueda." : "Todavía no hay registros disponibles."}</p></div> : null}
    <section className="search-results">{results.map((piece) => <article className="search-result" key={piece.design.id}>
      <div><span className="eyebrow">{piece.issuer.name} · {piece.currency.name}</span><h2>{piece.design.description || piece.issues[0]?.face_value_original || piece.currency.name}</h2><p>{piece.issues.slice(0, 5).map((issue) => [issue.face_value_original, issue.year, issue.series].filter(Boolean).join(" · ")).join(" / ")}</p>
        {piece.entries.map((entry) => <p key={entry.id}>Registrada: {entry.quantity} ejemplar(es)</p>)}
      </div>
      {piece.entries.length ? <div className="search-entry-actions">{piece.entries.map((entry) => <button key={entry.id} type="button" className="secondary-button" onClick={() => setSelected({ piece, entry })}>Editar</button>)}<button type="button" onClick={() => setSelected({ piece, entry: null })}>Añadir emisión</button></div> : <button type="button" onClick={() => setSelected({ piece, entry: null })}>Registrar</button>}
    </article>)}</section>
    {selected ? <div className="editor-overlay"><CollectionEntryEditor piece={selected.piece} entry={selected.entry} onSave={save} onDelete={selected.entry ? remove : undefined} onCancel={() => setSelected(null)} /></div> : null}
  </>;
}
