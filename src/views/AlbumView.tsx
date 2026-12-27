import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { CSSProperties } from "react";
import { CollectionEntryEditor } from "../components/CollectionEntryEditor";
import { SideArtwork, ownPhotoImage } from "../components/ItemArtwork";
import type { DisplayImage } from "../components/ItemArtwork";
import { OwnPieceEditor } from "../components/OwnPieceEditor";
import { PieceDetail } from "../components/PieceDetail";
import { useAuth } from "../auth/AuthProvider";
import {
  albumKey, createCollectionEntry, filterAlbumPieces, getPieceFaceValues, listAlbums, loadAlbumSnapshot,
  paginateAlbum, updateCollectionEntry,
} from "../data/album";
import type { AlbumMode, AlbumPiece, AlbumSide, CollectionEntry } from "../data/album";
import { createOwnPiece, deleteEntryWithPhotos, deleteOwnPiece, filterOwnPieces, loadOwnCollection, savePhotos, updateOwnPiece } from "../data/ownPieces";
import type { OwnPiece, OwnPieceValues, PhotoChanges, PhotoSubject, UserPhoto } from "../data/ownPieces";

const SHEET_SIZE = 12;
const OWN_ALBUM = "own";
const MODES: [AlbumMode, string][] = [["all", "Todas"], ["missing", "Me faltan"], ["repeated", "Repetidas"]];
const WIDE = "(min-width: 900px)";

function useWideScreen(): boolean {
  return useSyncExternalStore(
    (notify) => { const media = window.matchMedia(WIDE); media.addEventListener("change", notify); return () => media.removeEventListener("change", notify); },
    () => window.matchMedia(WIDE).matches,
  );
}

type SlotProps = {
  number: number;
  label: string;
  caption: string;
  owned: boolean;
  quantity: number;
  itemType: "coin" | "banknote";
  image: DisplayImage | null;
  onOpen: () => void;
};

function Slot({ number, label, caption, owned, quantity, itemType, image, onOpen }: SlotProps) {
  const tilt = [-2, 1.5, -1, 2, 0, -1.5][number % 6];
  return (
    <button type="button" className={`slot ${owned ? "is-owned" : "is-missing"} is-${itemType}`} style={{ "--tilt": `${tilt}deg` } as CSSProperties} onClick={onOpen} aria-label={`${label}, ${caption}: ${owned ? "la tienes" : "te falta"}`}>
      <span className="slot-hole">
        {image ? <SideArtwork side="obverse" image={image} itemType={itemType} denomination={label} /> : null}
        {owned && image ? null : <b>{number}</b>}
        {quantity > 1 ? <em>×{quantity}</em> : null}
      </span>
      <span className="slot-label">{label}</span>
      <small>{caption}</small>
    </button>
  );
}

export function AlbumView() {
  const { session } = useAuth();
  const wide = useWideScreen();
  const [pieces, setPieces] = useState<AlbumPiece[]>([]);
  const [own, setOwn] = useState<{ available: boolean; pieces: OwnPiece[]; photos: UserPhoto[] }>({ available: false, pieces: [], photos: [] });
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [sheet, setSheet] = useState(0);
  const [mode, setMode] = useState<AlbumMode>("all");
  const [query, setQuery] = useState("");
  const [detailId, setDetailId] = useState<string | null>(null);
  const [selected, setSelected] = useState<{ pieceId: string; entry: CollectionEntry | null } | null>(null);
  const [ownSelected, setOwnSelected] = useState<{ piece: OwnPiece | null } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const touchStart = useRef<number | null>(null);

  async function refresh() {
    const [snapshot, collection] = await Promise.all([loadAlbumSnapshot(), loadOwnCollection()]);
    setPieces(snapshot.pieces);
    setOwn(collection);
  }

  useEffect(() => {
    let active = true;
    Promise.all([loadAlbumSnapshot(), loadOwnCollection()])
      .then(([snapshot, collection]) => {
        if (!active) return;
        setPieces(snapshot.pieces);
        setOwn(collection);
      })
      .catch((cause: unknown) => { if (active) setError(cause instanceof Error ? cause.message : "No se pudo cargar el álbum."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [session?.user.id]);

  const albums = useMemo(() => listAlbums(pieces), [pieces]);
  const album = albums.find((item) => item.key === openKey) ?? null;
  const albumPieces = useMemo(() => pieces.filter((piece) => albumKey(piece) === openKey), [pieces, openKey]);
  const sheets = useMemo(() => paginateAlbum(albumPieces, mode, SHEET_SIZE), [albumPieces, mode]);
  const perSpread = wide ? 2 : 1;
  const lastSpread = Math.max(0, Math.ceil(sheets.length / perSpread) - 1);
  const spread = Math.min(Math.floor(sheet / perSpread), lastSpread);
  const turn = (step: number) => setSheet(Math.min(Math.max(spread + step, 0), lastSpread) * perSpread);

  const entryPhotos = (entryId: string) => own.photos.filter((photo) => photo.entry_id === entryId);
  const piecePhotos = (piece: AlbumPiece) => piece.entries.flatMap((entry) => entryPhotos(entry.id));
  const ownPhotos = (pieceId: string) => own.photos.filter((photo) => photo.own_piece_id === pieceId);
  const photoImage = (photos: UserPhoto[], side: AlbumSide) => { const url = photos.find((photo) => photo.side === side)?.url; return url ? ownPhotoImage(url) : null; };
  // La casilla enseña el anverso del catálogo; una foto propia solo cubre el hueco si falta.
  const slotImage = (piece: AlbumPiece) => piece.images.obverse ?? photoImage(piecePhotos(piece), "obverse") ?? piece.images.reverse;

  function open(key: string | null) {
    setOpenKey(key);
    setSheet(0);
    setMode("all");
    setQuery("");
    window.scrollTo(0, 0);
  }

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

  if (loading) return <p className="loading-state">Abriendo tu álbum…</p>;
  if (error && pieces.length === 0) return <div className="empty-state"><h2>No se pudo cargar el álbum</h2><p>{error}</p></div>;

  const catalogSlot = (piece: AlbumPiece, number: number, caption: string) => (
    <Slot
      key={piece.design.id}
      number={number}
      label={getPieceFaceValues(piece)[0] ?? piece.currency.name}
      caption={caption}
      owned={piece.entries.length > 0}
      quantity={piece.entries.reduce((sum, entry) => sum + entry.quantity, 0)}
      itemType={piece.design.item_type}
      image={slotImage(piece)}
      onOpen={() => setDetailId(piece.design.id)}
    />
  );
  const ownSlot = (piece: OwnPiece, number: number) => (
    <Slot
      key={piece.id}
      number={number}
      label={piece.denomination}
      caption={[piece.country_name, piece.year].filter(Boolean).join(" · ")}
      owned
      quantity={piece.quantity}
      itemType={piece.item_type}
      image={photoImage(ownPhotos(piece.id), "obverse") ?? photoImage(ownPhotos(piece.id), "reverse")}
      onOpen={() => setOwnSelected({ piece })}
    />
  );
  const periodOf = (piece: AlbumPiece) => {
    const year = piece.issues.find((issue) => issue.year !== null)?.year;
    return year ? String(year) : "";
  };

  const searching = query.trim().length > 0;
  const found = searching ? filterAlbumPieces(pieces, { issuerId: "", currencyId: "", itemType: "all", ownership: "all", query }) : [];
  const foundOwn = searching ? filterOwnPieces(own.pieces, query) : [];
  const detailPiece = detailId ? pieces.find((piece) => piece.design.id === detailId) ?? null : null;
  const selectedPiece = selected ? pieces.find((piece) => piece.design.id === selected.pieceId) ?? null : null;
  const addButton = own.available ? <button type="button" className="chip" onClick={() => setOwnSelected({ piece: null })}>+ Añadir pieza propia</button> : null;

  return <>
    <div className="album-bar">
      {openKey || searching ? <button type="button" className="album-back" onClick={() => open(null)}>‹ Álbumes</button> : null}
      <h1>{searching ? "Búsqueda" : openKey === OWN_ALBUM ? "Piezas propias" : album ? `${album.issuer} · ${album.currency}` : "Mis álbumes"}</h1>
      <input type="search" aria-label="Buscar monedas y billetes" placeholder="Buscar…" value={query} onChange={(event) => setQuery(event.target.value)} />
    </div>
    {error ? <p className="form-error" role="alert">{error}</p> : null}

    {searching ? (
      <div className="album-book is-single">
        <section className="album-sheet">
          <h2>{found.length + foundOwn.length === 1 ? "1 resultado" : `${found.length + foundOwn.length} resultados`}</h2>
          <div className="slot-grid">
            {found.slice(0, 60).map((piece, index) => catalogSlot(piece, index + 1, piece.issuer.name))}
            {foundOwn.map((piece, index) => ownSlot(piece, index + 1))}
          </div>
          {found.length > 60 ? <p className="sheet-note">Se muestran las 60 primeras. Escribe algo más para acotar.</p> : null}
        </section>
      </div>
    ) : openKey === OWN_ALBUM ? <>
      <div className="chip-row">{addButton}</div>
      <div className="album-book is-single">
        <section className="album-sheet">
          <h2>Fuera del catálogo</h2>
          {own.pieces.length ? <div className="slot-grid">{own.pieces.map((piece, index) => ownSlot(piece, index + 1))}</div> : <p className="sheet-note">Todavía no has añadido ninguna.</p>}
        </section>
      </div>
    </> : album ? <>
      <div className="chip-row" role="group" aria-label="Qué huecos ver">
        {MODES.map(([value, label]) => <button key={value} type="button" className="chip" aria-pressed={mode === value} onClick={() => { setMode(value); setSheet(0); }}>{label}</button>)}
      </div>
      <div
        className={`album-book ${wide ? "" : "is-single"}`}
        onTouchStart={(event) => { touchStart.current = event.touches[0]?.clientX ?? null; }}
        onTouchEnd={(event) => {
          const moved = (event.changedTouches[0]?.clientX ?? 0) - (touchStart.current ?? 0);
          if (touchStart.current !== null && Math.abs(moved) > 60) turn(moved < 0 ? 1 : -1);
          touchStart.current = null;
        }}
      >
        {sheets.length === 0 ? <section className="album-sheet"><p className="sheet-note">{mode === "missing" ? "No te falta ninguna. ¡Álbum completo!" : "No tienes ninguna repetida."}</p></section>
          : sheets.slice(spread * perSpread, (spread + 1) * perSpread).map((page) => (
            <section className="album-sheet" key={`${page.title}-${page.slots[0]!.number}`}>
              <h2>{page.title}</h2>
              <div className="slot-grid">{page.slots.map(({ piece, number }) => catalogSlot(piece, number, periodOf(piece)))}</div>
            </section>
          ))}
        {wide && sheets.length > 0 && (spread + 1) * 2 > sheets.length ? <section className="album-sheet" aria-hidden="true" /> : null}
      </div>
      <nav className="page-turner" aria-label="Hojas del álbum">
        <button type="button" disabled={spread === 0} onClick={() => turn(-1)}>‹ Anterior</button>
        <span>{lastSpread > 0 ? `${spread + 1} de ${lastSpread + 1} · ` : ""}Tienes {album.owned} de {album.total}</span>
        <button type="button" disabled={spread >= lastSpread} onClick={() => turn(1)}>Siguiente ›</button>
      </nav>
    </> : <>
      <div className="chip-row">{addButton}</div>
      {albums.length === 0 && !own.pieces.length ? <div className="empty-state"><h2>Catálogo vacío</h2><p>Todavía no hay registros disponibles en el catálogo.</p></div> : null}
      <div className="cover-grid">
        {own.available && own.pieces.length ? <button type="button" className="cover" onClick={() => open(OWN_ALBUM)}>
          <span className="cover-coin">★</span>
          <strong>Piezas propias</strong><span>Fuera del catálogo</span><b>{own.pieces.length}</b>
        </button> : null}
        {albums.map((item) => <button type="button" className="cover" key={item.key} onClick={() => open(item.key)}>
          <span className="cover-coin">{item.image ? <SideArtwork side="obverse" image={item.image} itemType="coin" denomination={item.issuer} /> : null}</span>
          <strong>{item.issuer}</strong><span>{item.currency}</span>
          <b>{item.owned} / {item.total}</b>
          <span className="progress-track"><span style={{ width: `${item.owned / item.total * 100}%` }} /></span>
        </button>)}
      </div>
    </>}

    {detailPiece && !selected ? <PieceDetail key={detailPiece.design.id} piece={detailPiece} photos={piecePhotos(detailPiece)} onClose={() => setDetailId(null)} onEdit={(entry) => setSelected({ pieceId: detailPiece.design.id, entry })} /> : null}
    {ownSelected ? <div className="editor-overlay"><OwnPieceEditor piece={ownSelected.piece} photos={ownSelected.piece ? ownPhotos(ownSelected.piece.id) : []} countries={[...new Set(albums.map((item) => item.issuer))]} onSave={saveOwn} onDelete={ownSelected.piece ? () => removeOwn(ownSelected.piece as OwnPiece) : undefined} onCancel={() => setOwnSelected(null)} /></div> : null}
    {selected && selectedPiece ? <div className="editor-overlay"><CollectionEntryEditor piece={selectedPiece} entry={selected.entry} photos={own.available ? (selected.entry ? entryPhotos(selected.entry.id) : []) : null} onSave={save} onDelete={selected.entry ? () => remove(selected.entry as CollectionEntry) : undefined} onCancel={() => setSelected(null)} /></div> : null}
  </>;
}
