import { useEffect, useMemo, useState } from "react";
import { CollectionEntryEditor } from "../components/CollectionEntryEditor";
import { ItemArtwork, ownPhotoImage } from "../components/ItemArtwork";
import { OwnPieceEditor } from "../components/OwnPieceEditor";
import { PieceDetail } from "../components/PieceDetail";
import { useAuth } from "../auth/AuthProvider";
import {
  calculateProgress, createCollectionEntry, getIssuePeriod, groupAlbumPieces, getPieceFaceValues,
  filterAlbumPieces, loadAlbumSnapshot, updateCollectionEntry,
} from "../data/album";
import type { AlbumPiece, AlbumPreferences, AlbumSide, CollectionEntry } from "../data/album";
import { createOwnPiece, deleteEntryWithPhotos, deleteOwnPiece, filterOwnPieces, loadOwnCollection, savePhotos, updateOwnPiece } from "../data/ownPieces";
import type { OwnPiece, OwnPieceValues, PhotoChanges, PhotoSubject, UserPhoto } from "../data/ownPieces";
import { loadAlbumPreferences, saveAlbumPreferences } from "../data/preferences";

const defaults: AlbumPreferences = { issuerId: "", currencyId: "", itemType: "all", ownership: "all", layout: "grid" };

export function AlbumView() {
  const { session } = useAuth();
  const [pieces, setPieces] = useState<AlbumPiece[]>([]);
  const [issuers, setIssuers] = useState<{ id: string; name: string }[]>([]);
  const [currencies, setCurrencies] = useState<{ id: string; name: string }[]>([]);
  const [preferences, setPreferences] = useState(defaults);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<{ pieceId: string; entry: CollectionEntry | null } | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [own, setOwn] = useState<{ available: boolean; pieces: OwnPiece[]; photos: UserPhoto[] }>({ available: false, pieces: [], photos: [] });
  const [ownSelected, setOwnSelected] = useState<{ piece: OwnPiece | null } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function refresh() {
    const [snapshot, collection] = await Promise.all([loadAlbumSnapshot(), loadOwnCollection()]);
    setOwn(collection);
    setPieces(snapshot.pieces);
    setIssuers(snapshot.issuers);
    setCurrencies(snapshot.currencies);
  }

  useEffect(() => {
    let active = true;
    Promise.all([loadAlbumSnapshot(), loadAlbumPreferences(session!.user.id), loadOwnCollection()])
      .then(([snapshot, saved, collection]) => {
        if (!active) return;
        setOwn(collection);
        setPieces(snapshot.pieces);
        setIssuers(snapshot.issuers);
        setCurrencies(snapshot.currencies);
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

  const entryPhotos = (entryId: string) => own.photos.filter((photo) => photo.entry_id === entryId);
  const ownPhotos = (pieceId: string) => own.photos.filter((photo) => photo.own_piece_id === pieceId);

  // La ficha ya está guardada cuando se suben las fotos: si fallan, se avisa sin repetir el alta.
  async function finishSave(subject: PhotoSubject, changes: PhotoChanges, current: UserPhoto[]) {
    let photoError: string | null = null;
    try {
      await savePhotos(session!.user.id, subject, changes, current);
    } catch (cause) {
      photoError = `Se ha guardado la pieza, pero no todas las fotos. ${cause instanceof Error ? cause.message : ""}`;
    }
    setSelected(null);
    setOwnSelected(null);
    await refresh();
    setError(photoError);
  }

  async function save(values: { quantity: number; specificYear: number | null; conditionGrade: number | null; notes: string | null }, changes: PhotoChanges) {
    if (!selected) return;
    let entryId = selected.entry?.id;
    if (entryId) await updateCollectionEntry(entryId, values);
    else entryId = await createCollectionEntry({ designId: selected.pieceId, ...values });
    await finishSave({ entry_id: entryId }, changes, entryPhotos(entryId));
  }

  async function remove(entry: CollectionEntry) {
    await deleteEntryWithPhotos(entry.id);
    setSelected(null);
    await refresh();
  }

  async function saveOwn(values: OwnPieceValues, changes: PhotoChanges) {
    let id = ownSelected?.piece?.id;
    if (id) await updateOwnPiece(id, values);
    else id = await createOwnPiece(values);
    await finishSave({ own_piece_id: id }, changes, ownPhotos(id));
  }

  async function removeOwn(piece: OwnPiece) {
    await deleteOwnPiece(piece.id, ownPhotos(piece.id));
    setOwnSelected(null);
    await refresh();
  }

  // Las fotos propias solo ocupan la cara para la que el catálogo no tiene imagen.
  const cardImages = (piece: AlbumPiece) => {
    const photos = piece.entries.flatMap((entry) => entryPhotos(entry.id));
    const image = (side: AlbumSide) => {
      const url = photos.find((photo) => photo.side === side)?.url;
      return piece.images[side] ?? (url ? ownPhotoImage(url) : null);
    };
    return { obverse: image("obverse"), reverse: image("reverse") };
  };

  const visibleOwn = filterOwnPieces(own.pieces, { ...preferences, query }, issuers.find((issuer) => issuer.id === preferences.issuerId)?.name ?? null);
  const selectedPiece = selected ? pieces.find((piece) => piece.design.id === selected.pieceId) ?? null : null;
  const detailPiece = detailId ? pieces.find((piece) => piece.design.id === detailId) ?? null : null;
  if (loading) return <p className="loading-state">Cargando catálogo y colección…</p>;
  if (error && pieces.length === 0) return <div className="empty-state"><h2>No se pudo cargar el álbum</h2><p>{error}</p></div>;

  return <>
    <div className="view-heading album-heading">
      <span className="eyebrow">Colección privada</span><h1>Mi álbum</h1>
      <p>Cada ficha representa un diseño visual. Los años de emisión se conservan como información histórica, sin duplicar piezas.</p>
      {own.available ? <button type="button" className="card-action add-own-piece" onClick={() => setOwnSelected({ piece: null })}>Añadir pieza propia</button> : null}
    </div>
    <section className="progress-list" aria-label="Progreso por emisor y moneda">
      {progress.map((item) => <div className="progress-item" key={item.issuer + item.currency}>
        <div><strong>{item.issuer}</strong><span>{item.currency}</span></div>
        <b>{item.owned} / {item.total}</b>
        <div className="progress-track"><span style={{ width: `${item.total ? item.owned / item.total * 100 : 0}%` }} /></div>
      </div>)}
    </section>
    <section className="album-toolbar" aria-label="Filtros del álbum">
      <input aria-label="Buscar en el álbum" placeholder="Buscar país, moneda o denominación…" value={query} onChange={(event) => setQuery(event.target.value)} />
      <select aria-label="País o emisor" value={preferences.issuerId} onChange={(event) => void changePreferences({ ...preferences, issuerId: event.target.value })}>
        <option value="">Todos los países y emisores</option>{issuers.map((issuer) => <option key={issuer.id} value={issuer.id}>{issuer.name}</option>)}
      </select>
      <select aria-label="Moneda" value={preferences.currencyId} onChange={(event) => void changePreferences({ ...preferences, currencyId: event.target.value })}>
        <option value="">Todas las monedas</option>{currencies.map((currency) => <option key={currency.id} value={currency.id}>{currency.name}</option>)}
      </select>
      <select aria-label="Tipo de pieza" value={preferences.itemType} onChange={(event) => void changePreferences({ ...preferences, itemType: event.target.value as AlbumPreferences["itemType"] })}>
        <option value="all">Monedas y billetes</option><option value="coin">Monedas</option><option value="banknote">Billetes</option>
      </select>
      <select aria-label="Estado de posesión" value={preferences.ownership} onChange={(event) => void changePreferences({ ...preferences, ownership: event.target.value as AlbumPreferences["ownership"] })}>
        <option value="all">Todas las piezas</option><option value="owned">Conseguidas</option><option value="missing">Pendientes</option>
      </select>
      <div className="layout-switch"><button type="button" aria-pressed={preferences.layout === "grid"} onClick={() => void changePreferences({ ...preferences, layout: "grid" })}>Cuadrícula</button><button type="button" aria-pressed={preferences.layout === "list"} onClick={() => void changePreferences({ ...preferences, layout: "list" })}>Lista</button></div>
    </section>
    {error ? <p className="form-error" role="alert">{error}</p> : null}
    <div className="album-results-heading"><strong>{visible.length} diseños</strong><span>Denominación y cronología ascendente</span></div>
    {visible.length === 0 && visibleOwn.length > 0 ? null : visible.length === 0 ? <div className="empty-state"><h2>{pieces.length ? "No hay piezas que coincidan" : "Catálogo vacío"}</h2><p>{pieces.length ? "Prueba a cambiar los filtros." : "Todavía no hay registros disponibles en el catálogo."}</p></div> :
      groupAlbumPieces(visible).map((group) => <section key={group.title} aria-label={group.title}>
        <div className="album-results-heading"><h2>{group.title}</h2><span>{group.pieces.length} diseños</span></div>
        <div className={preferences.layout === "grid" ? "album-grid" : "album-list"}>
          {group.pieces.map((piece) => {
            const owned = piece.entries.length > 0;
            const values = getPieceFaceValues(piece);
            const period = getIssuePeriod(piece);
            return <article className={`coin-card ${owned ? "is-owned" : "is-missing"}`} key={piece.design.id}>
              <ItemArtwork itemType={piece.design.item_type} denomination={values[0] ?? "—"} owned={owned} images={cardImages(piece)} />
              <div className="piece-content">
                <div className="coin-card-top"><span>{piece.design.item_type === "coin" ? "Moneda" : "Billete"}</span><span>{piece.issuer.name}</span></div>
                <h2>{values[0] ?? piece.currency.name}</h2>
                <p className="piece-description">{piece.design.description || piece.currency.name}</p>
                <div className="piece-facts">
                  <span>{piece.currency.name}{piece.currency.iso4217_code ? ` · ${piece.currency.iso4217_code}` : ""}</span>
                  {period ? <span>Emisiones: {period}</span> : null}
                </div>
                <div className="piece-actions">
                  {owned
                    ? piece.entries.map((entry) => <div className="entry-row" key={entry.id}><span>{entry.quantity === 1 ? "1 ejemplar" : `${entry.quantity} ejemplares`}</span><button type="button" className="text-button" onClick={() => setSelected({ pieceId: piece.design.id, entry })}>Editar</button></div>)
                    : <button type="button" className="card-action" onClick={() => setSelected({ pieceId: piece.design.id, entry: null })}>La tengo</button>}
                  <button type="button" className="card-action is-secondary" aria-label={`Ver ficha: ${values[0] ?? piece.currency.name}${period ? `, ${period}` : ""}`} onClick={() => setDetailId(piece.design.id)}>Ver ficha</button>
                </div>
              </div>
            </article>;
          })}
        </div>
      </section>)}
    {visibleOwn.length ? <section aria-label="Piezas propias">
      <div className="album-results-heading"><h2>Piezas propias</h2><span>Fuera del catálogo · no cuentan en el progreso</span></div>
      <div className={preferences.layout === "grid" ? "album-grid" : "album-list"}>
        {visibleOwn.map((piece) => {
          const photos = ownPhotos(piece.id);
          const image = (side: AlbumSide) => { const url = photos.find((photo) => photo.side === side)?.url; return url ? ownPhotoImage(url) : null; };
          return <article className="coin-card is-owned" key={piece.id}>
            <ItemArtwork itemType={piece.item_type} denomination={piece.denomination} owned images={{ obverse: image("obverse"), reverse: image("reverse") }} />
            <div className="piece-content">
              <div className="coin-card-top"><span>{piece.item_type === "coin" ? "Moneda" : "Billete"}</span><span>{piece.country_name}</span></div>
              <h2>{piece.denomination}</h2>
              <p className="piece-description">{piece.notes}</p>
              <div className="piece-facts">{piece.year ? <span>Año: {piece.year}</span> : null}<span>Pieza propia</span></div>
              <div className="piece-actions">
                <div className="entry-row"><span>{piece.quantity === 1 ? "1 ejemplar" : `${piece.quantity} ejemplares`}</span><button type="button" className="text-button" onClick={() => setOwnSelected({ piece })}>Editar</button></div>
              </div>
            </div>
          </article>;
        })}
      </div>
    </section> : null}
    {ownSelected ? <div className="editor-overlay"><OwnPieceEditor piece={ownSelected.piece} photos={ownSelected.piece ? ownPhotos(ownSelected.piece.id) : []} countries={issuers.map((issuer) => issuer.name)} onSave={saveOwn} onDelete={ownSelected.piece ? () => removeOwn(ownSelected.piece as OwnPiece) : undefined} onCancel={() => setOwnSelected(null)} /></div> : null}
    {detailPiece ? <PieceDetail piece={detailPiece} photos={detailPiece.entries.flatMap((entry) => entryPhotos(entry.id))} onClose={() => setDetailId(null)} /> : null}
    {selected && selectedPiece ? <div className="editor-overlay"><CollectionEntryEditor piece={selectedPiece} entry={selected.entry} photos={own.available ? (selected.entry ? entryPhotos(selected.entry.id) : []) : null} onSave={save} onDelete={selected.entry ? () => remove(selected.entry as CollectionEntry) : undefined} onCancel={() => setSelected(null)} /></div> : null}
  </>;
}
