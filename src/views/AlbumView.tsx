import { useEffect, useMemo, useState } from "react";
import { CollectionEntryEditor } from "../components/CollectionEntryEditor";
import { useAuth } from "../auth/AuthProvider";
import {
  calculateProgress, createCollectionEntry, deleteCollectionEntry,
  filterAlbumPieces, loadAlbumSnapshot, updateCollectionEntry,
} from "../data/album";
import type { AlbumPiece, AlbumPreferences, CollectionEntry } from "../data/album";
import { loadAlbumPreferences, saveAlbumPreferences } from "../data/preferences";

const defaults: AlbumPreferences = { issuerId: "", itemType: "all", ownership: "all", layout: "grid" };

export function AlbumView() {
  const { session } = useAuth();
  const [pieces, setPieces] = useState<AlbumPiece[]>([]);
  const [issuers, setIssuers] = useState<{ id: string; name: string }[]>([]);
  const [preferences, setPreferences] = useState(defaults);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<{ pieceId: string; entry: CollectionEntry | null } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function refresh() {
    const snapshot = await loadAlbumSnapshot();
    setPieces(snapshot.pieces);
    setIssuers(snapshot.issuers);
  }

  useEffect(() => {
    let active = true;
    Promise.all([loadAlbumSnapshot(), loadAlbumPreferences(session!.user.id)])
      .then(([snapshot, saved]) => {
        if (!active) return;
        setPieces(snapshot.pieces);
        setIssuers(snapshot.issuers);
        setPreferences(saved);
      })
      .catch((cause: unknown) => { if (active) setError(cause instanceof Error ? cause.message : "No se pudo cargar el álbum."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [session?.user.id]);

  const visible = useMemo(() => filterAlbumPieces(pieces, { ...preferences, query }), [pieces, preferences, query]);
  const progress = useMemo(() => calculateProgress(pieces), [pieces]);

  async function changePreferences(next: AlbumPreferences) {
    setPreferences(next);
    try {
      await saveAlbumPreferences(session!.user.id, next);
      setError(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "No se pudieron guardar las preferencias.");
    }
  }

  async function save(values: { issueId: string | null; quantity: number; specificYear: number | null; conditionGrade: number | null; notes: string | null }) {
    if (!selected) return;
    if (selected.entry) await updateCollectionEntry(selected.entry.id, values);
    else await createCollectionEntry({ designId: selected.pieceId, ...values });
    setSelected(null);
    await refresh();
  }

  async function remove(entry: CollectionEntry) {
    await deleteCollectionEntry(entry.id);
    setSelected(null);
    await refresh();
  }

  const selectedPiece = selected ? pieces.find((piece) => piece.design.id === selected.pieceId) ?? null : null;
  if (loading) return <p className="loading-state">Cargando catálogo y colección…</p>;
  if (error && pieces.length === 0) return <div className="empty-state"><h2>No se pudo cargar el álbum</h2><p>{error}</p></div>;

  return <>
    <div className="view-heading">
      <span className="eyebrow">Colección privada</span><h1>Álbum</h1>
      <p>Catálogo incorporado y posesiones registradas. El progreso solo mide los diseños incluidos en este catálogo.</p>
    </div>
    <section className="progress-list" aria-label="Progreso por emisor y moneda">
      {progress.map((item) => <div className="progress-item" key={item.issuer + item.currency}>
        <div><strong>{item.issuer}</strong><span>{item.currency}</span></div>
        <b>{item.owned} / {item.total}</b>
        <div className="progress-track"><span style={{ width: `${item.total ? item.owned / item.total * 100 : 0}%` }} /></div>
      </div>)}
    </section>
    <section className="album-toolbar" aria-label="Filtros del álbum">
      <input aria-label="Buscar en el álbum" placeholder="Buscar moneda, emisión o año…" value={query} onChange={(event) => setQuery(event.target.value)} />
      <select aria-label="Emisor" value={preferences.issuerId} onChange={(event) => void changePreferences({ ...preferences, issuerId: event.target.value })}>
        <option value="">Todos los emisores</option>{issuers.map((issuer) => <option key={issuer.id} value={issuer.id}>{issuer.name}</option>)}
      </select>
      <select aria-label="Tipo de pieza" value={preferences.itemType} onChange={(event) => void changePreferences({ ...preferences, itemType: event.target.value as AlbumPreferences["itemType"] })}>
        <option value="all">Monedas y billetes</option><option value="coin">Monedas</option><option value="banknote">Billetes</option>
      </select>
      <select aria-label="Estado de posesión" value={preferences.ownership} onChange={(event) => void changePreferences({ ...preferences, ownership: event.target.value as AlbumPreferences["ownership"] })}>
        <option value="all">Todas las piezas</option><option value="owned">Registradas</option><option value="missing">Sin registrar</option>
      </select>
      <div className="layout-switch"><button type="button" aria-pressed={preferences.layout === "grid"} onClick={() => void changePreferences({ ...preferences, layout: "grid" })}>Cuadrícula</button><button type="button" aria-pressed={preferences.layout === "list"} onClick={() => void changePreferences({ ...preferences, layout: "list" })}>Lista</button></div>
    </section>
    {error ? <p className="form-error" role="alert">{error}</p> : null}
    {visible.length === 0 ? <div className="empty-state"><h2>{pieces.length ? "No hay piezas que coincidan" : "Catálogo vacío"}</h2><p>{pieces.length ? "Prueba a cambiar los filtros." : "Todavía no hay registros disponibles en el catálogo."}</p></div> :
      <section className={preferences.layout === "grid" ? "album-grid" : "album-list"} aria-label="Piezas del catálogo">
        {visible.map((piece) => <article className="coin-card" key={piece.design.id}>
          <div className="coin-card-top"><span>{piece.design.item_type === "coin" ? "Moneda" : "Billete"}</span><span>{piece.issuer.name}</span></div>
          <h2>{piece.design.description || piece.issues[0]?.face_value_original || piece.currency.name}</h2>
          <p>{piece.currency.name}{piece.currency.iso4217_code ? ` · ${piece.currency.iso4217_code}` : ""}</p>
          <div className="issue-summary">{piece.issues.slice(0, 4).map((issue) => <span key={issue.id}>{issue.face_value_original}{issue.year ? ` · ${issue.year}` : ""}</span>)}{piece.issues.length > 4 ? <span>+{piece.issues.length - 4} emisiones</span> : null}</div>
          {piece.entries.length ? <div className="entry-list">{piece.entries.map((entry) => <div className="entry-row" key={entry.id}><span>{entry.quantity} ejemplar(es){entry.catalog_issue_id ? ` · ${piece.issues.find((issue) => issue.id === entry.catalog_issue_id)?.year ?? "emisión"}` : ""}</span><button type="button" className="text-button" onClick={() => setSelected({ pieceId: piece.design.id, entry })}>Editar</button></div>)}</div> : <p className="missing-label">Sin registrar</p>}
          <button type="button" className="card-action" onClick={() => setSelected({ pieceId: piece.design.id, entry: null })}>Registrar posesión</button>
        </article>)}
      </section>}
    {selected && selectedPiece ? <div className="editor-overlay"><CollectionEntryEditor piece={selectedPiece} entry={selected.entry} onSave={save} onDelete={selected.entry ? () => remove(selected.entry as CollectionEntry) : undefined} onCancel={() => setSelected(null)} /></div> : null}
  </>;
}
