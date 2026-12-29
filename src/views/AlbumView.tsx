import { Suspense, lazy, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { CSSProperties, ReactNode } from "react";
import { useRoute } from "../app/useRoute";
import { CollectionValue } from "../components/CollectionValue";
import type { View } from "../app/useRoute";
import { holdings } from "../data/world";
import { CountriesView } from "./CountriesView";
import { CollectionEntryEditor } from "../components/CollectionEntryEditor";
import { SideArtwork, ownPhotoImage } from "../components/ItemArtwork";
import type { DisplayImage } from "../components/ItemArtwork";
import { OwnPieceEditor } from "../components/OwnPieceEditor";
import { PieceDetail } from "../components/PieceDetail";
import { useAuth } from "../auth/AuthProvider";
import {
  albumKey, createCollectionEntry, filterAlbumPieces, getIssuePeriod, getPieceFaceValues, coverCandidates, pieceName, writtenValue, listAlbums,
  paginateAlbum, updateCollectionEntry,
} from "../data/album";
import type { AlbumMode, AlbumPiece, CollectionEntry } from "../data/album";
import {
  countryNames, createOwnPiece, deleteEntryWithPhotos, deleteOwnPiece, filterOwnPieces, groupByCountry, savePhotos, updateOwnPiece,
} from "../data/ownPieces";
import type { OwnPiece, OwnPieceValues, PhotoChanges, PhotoSubject, UserPhoto } from "../data/ownPieces";
import { useAlbumData, usePhotoUrls } from "../data/useAlbumData";

const SHEET_SIZE = 12;
const SEARCH_LIMIT = 60;
const OWN_PREFIX = "own:";
const MODES: [AlbumMode, string][] = [["owned", "Tengo"], ["all", "Todas"], ["missing", "Me faltan"], ["repeated", "Repetidas"]];
type Kind = "all" | "coin" | "banknote";
const KINDS: [Kind, string][] = [["all", "Todo"], ["banknote", "Billetes"], ["coin", "Monedas"]];
const VIEWS: [View, string][] = [["albums", "Álbumes"], ["countries", "Países"], ["globe", "Globo"]];
// El mapa del mundo pesa: solo se descarga al abrir el globo.
const GlobeView = lazy(() => import("./GlobeView"));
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
  /** Se escribe dentro del hueco cuando no hay foto. */
  name?: string | null;
  caption: string;
  owned: boolean;
  quantity: number;
  itemType: "coin" | "banknote";
  image: DisplayImage | null;
  onOpen: () => void;
  /** Marca la pieza sin abrir nada; solo en los huecos que faltan. */
  onMark?: () => void;
  marking?: boolean;
};

function Slot({ number, label, caption, name, owned, quantity, itemType, image, onOpen, onMark, marking }: SlotProps) {
  const tilt = [-2, 1.5, -1, 2, 0, -1.5][number % 6];
  return (
    <div className={`slot-cell is-${itemType}`}>
    <button type="button" className={`slot ${owned ? "is-owned" : "is-missing"} is-${itemType}`} style={{ "--tilt": `${tilt}deg` } as CSSProperties} onClick={onOpen} aria-label={`${label}${name && !image ? ` ${name}` : ""}, ${caption}: ${owned ? "la tienes" : "te falta"}`}>
      <span className="slot-hole">
        {image ? <SideArtwork side="obverse" image={image} itemType={itemType} denomination={label} /> : null}
        {image ? null : <b>{name ? <span className="slot-name">{name}</span> : "Sin foto"}</b>}
        {owned ? <i aria-hidden="true">✓</i> : null}
        {quantity > 1 ? <em>×{quantity}</em> : null}
      </span>
      <span className="slot-label">{label}</span>
      <small>{caption}</small>
    </button>
    {onMark ? <button type="button" className="slot-mark" disabled={marking} aria-label={`La tengo: ${label}${name ? ` ${name}` : ""}, ${caption}`} onClick={onMark}>✓ La tengo</button> : null}
    </div>
  );
}

type Sheet = { id: string; title: string; slots: ReactNode[] };

/** Las hojas de un álbum: dos a la vista en pantallas anchas; se pasan con los botones o deslizando. */
function AlbumBook({ sheets, summary, empty }: { sheets: Sheet[]; summary: string; empty: string }) {
  const wide = useWideScreen();
  const [sheet, setSheet] = useState(0);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const perSpread = wide ? 2 : 1;
  const last = Math.max(0, Math.ceil(sheets.length / perSpread) - 1);
  const spread = Math.min(Math.floor(sheet / perSpread), last);
  const turn = (step: number) => {
    setSheet(Math.min(Math.max(spread + step, 0), last) * perSpread);
    window.scrollTo({ top: 0 });
  };
  return <>
    <div
      className={`album-book ${wide ? "" : "is-single"}`}
      onTouchStart={(event) => { const touch = event.touches[0]; touchStart.current = touch ? { x: touch.clientX, y: touch.clientY } : null; }}
      onTouchEnd={(event) => {
        const start = touchStart.current;
        const touch = event.changedTouches[0];
        touchStart.current = null;
        if (!start || !touch) return;
        const x = touch.clientX - start.x;
        if (Math.abs(x) > 60 && Math.abs(x) > 1.5 * Math.abs(touch.clientY - start.y)) turn(x < 0 ? 1 : -1);
      }}
    >
      {sheets.length === 0 ? <section className="album-sheet"><p className="sheet-note">{empty}</p></section>
        : sheets.slice(spread * perSpread, (spread + 1) * perSpread).map((page) => (
          <section className="album-sheet" key={page.id}>
            <h2>{page.title}</h2>
            <div className="slot-grid">{page.slots}</div>
          </section>
        ))}
      {wide && sheets.length > 0 && (spread + 1) * 2 > sheets.length ? <section className="album-sheet" aria-hidden="true" /> : null}
    </div>
    <nav className="page-turner" aria-label="Hojas del álbum">
      <button type="button" disabled={spread === 0} onClick={() => turn(-1)}>‹ Anterior</button>
      <span>{last > 0 ? <>Hoja {spread + 1} de {last + 1}<br /></> : null}{summary}</span>
      <button type="button" disabled={spread >= last} onClick={() => turn(1)}>Siguiente ›</button>
    </nav>
  </>;
}

const kindName = (itemType: "coin" | "banknote") => itemType === "coin" ? "Monedas" : "Billetes";

export function AlbumView() {
  const { session } = useAuth();
  const { route, go, back } = useRoute();
  const [error, setError] = useState<string | null>(null);
  const { pieces, own, loading, refresh, requestMedia, patchEntry, imageIssueIds } = useAlbumData(session?.user.id, setError);
  const [chosen, setChosen] = useState<{ key: string; mode: AlbumMode } | null>(null);
  const [kind, setKind] = useState<Kind>("all");
  const [query, setQuery] = useState("");
  const [another, setAnother] = useState<{ count: number; country: string; itemType: "coin" | "banknote" } | null>(null);
  const [marking, setMarking] = useState<ReadonlySet<string>>(new Set());
  const [marked, setMarked] = useState<{ entryId: string; label: string } | null>(null);
  useEffect(() => {
    if (!marked) return;
    const timer = window.setTimeout(() => setMarked(null), 6000);
    return () => window.clearTimeout(timer);
  }, [marked]);
  const countries = useMemo(countryNames, []);
  const [focusCountry, setFocusCountry] = useState<string | null>(null);
  const held = useMemo(() => holdings(pieces, own.pieces), [pieces, own.pieces]);

  const ofKind = <T extends { item_type: "coin" | "banknote" }>(items: T[]) => items.filter((item) => kind === "all" || item.item_type === kind);
  const albums = useMemo(() => listAlbums(pieces.filter((piece) => kind === "all" || piece.design.item_type === kind)), [pieces, kind]);
  const ownGroups = useMemo(() => groupByCountry(own.pieces.filter((piece) => kind === "all" || piece.item_type === kind)), [own.pieces, kind]);

  const openKey = route.album;
  const view = openKey ? "albums" : route.view;
  const ownGroup = openKey?.startsWith(OWN_PREFIX) ? ownGroups.find((group) => OWN_PREFIX + group.key === openKey) ?? null : null;
  const albumPieces = useMemo(() => pieces.filter((piece) => albumKey(piece) === openKey && (kind === "all" || piece.design.item_type === kind)), [pieces, openKey, kind]);
  const album = albums.find((item) => item.key === openKey) ?? null;
  // Un álbum se abre por lo que tienes (o entero si no tienes nada). Se fija al abrirlo,
  // para que marcar la primera pieza no esconda de golpe las demás.
  if (openKey && album && chosen?.key !== openKey) setChosen({ key: openKey, mode: album.owned > 0 ? "owned" : "all" });
  const mode: AlbumMode = chosen && chosen.key === openKey ? chosen.mode : "all";
  const setMode = (next: AlbumMode) => { if (openKey) setChosen({ key: openKey, mode: next }); };

  const needle = query.trim().toLocaleLowerCase("es");
  const searching = needle.length > 0 && !openKey && view === "albums";
  const shownAlbums = albums.filter((item) => !needle || item.issuer.toLocaleLowerCase("es").includes(needle));
  const shownGroups = ownGroups.filter((group) => !needle || group.key.includes(needle));
  const found = searching ? filterAlbumPieces(pieces, { issuerId: "", currencyId: "", itemType: kind, ownership: "all", query }).sort((a, b) => Number(a.design.item_type === "banknote") - Number(b.design.item_type === "banknote")) : [];
  const foundOwn = searching ? ofKind(filterOwnPieces(own.pieces, query)) : [];

  // Solo se piden las imágenes de lo que hay en pantalla: el álbum abierto, los resultados o las portadas.
  const designsOf = (items: AlbumPiece[]) => items.flatMap((piece) => piece.issues.map((issue) => issue.design_id));
  const coverPieces = openKey || searching || view !== "albums" ? [] : shownAlbums.flatMap((item) => {
    const group = pieces.filter((piece) => albumKey(piece) === item.key && (kind === "all" || piece.design.item_type === kind));
    // Varias candidatas, por si la preferida no tiene foto.
    // Solo las que tienen foto: pedir las demás sería descargar para nada.
    return coverCandidates(group.filter((piece) => piece.issues.some((issue) => imageIssueIds.has(issue.id)))).slice(0, 2);
  });
  const wanted = designsOf(openKey ? albumPieces : searching ? found.slice(0, SEARCH_LIMIT) : coverPieces);
  const wantedKey = wanted.join("|");
  useEffect(() => { requestMedia(wantedKey ? wantedKey.split("|") : []); }, [wantedKey, requestMedia]);

  const entryPhotos = (entryId: string) => own.photos.filter((photo) => photo.entry_id === entryId);
  const piecePhotos = (piece: AlbumPiece) => piece.entries.flatMap((entry) => entryPhotos(entry.id));
  const ownPhotos = (pieceId: string) => own.photos.filter((photo) => photo.own_piece_id === pieceId);
  const firstPhoto = (photos: UserPhoto[]) => photos.find((photo) => photo.side === "obverse") ?? photos[0];

  const detailPiece = route.detail ? pieces.find((piece) => piece.design.id === route.detail) ?? null : null;
  const editorPiece = route.editor ? pieces.find((piece) => piece.design.id === route.editor!.pieceId) ?? null : null;
  const editorEntry = editorPiece?.entries.find((entry) => entry.id === route.editor?.entryId) ?? null;
  const ownPiece = route.own?.pieceId ? own.pieces.find((piece) => piece.id === route.own!.pieceId) ?? null : null;

  // Si tu pieza de portada no tiene foto de catálogo, la portada usa la tuya.
  const coverPhotos = new Map(openKey || searching || view !== "albums" ? [] : shownAlbums.filter((item) => item.owned > 0).flatMap((item) => {
    const owned = pieces.filter((piece) => albumKey(piece) === item.key && piece.entries.length > 0 && (kind === "all" || piece.design.item_type === kind));
    const hasCatalogImage = (piece: AlbumPiece) => piece.issues.some((issue) => imageIssueIds.has(issue.id));
    const best = coverCandidates(owned).find((piece) => hasCatalogImage(piece) || piecePhotos(piece).length > 0);
    const photo = best && !hasCatalogImage(best) ? firstPhoto(piecePhotos(best)) : undefined;
    return best && photo ? [[item.key, { photo, itemType: best.design.item_type }] as const] : [];
  }));
  const slotPhotos = [
    ...[...coverPhotos.values()].map((cover) => cover.photo),
    ...(openKey ? albumPieces : found.slice(0, SEARCH_LIMIT)).filter((piece) => !piece.images.obverse).map((piece) => firstPhoto(piecePhotos(piece))),
    ...(ownGroup?.pieces ?? foundOwn).map((piece) => firstPhoto(ownPhotos(piece.id))),
    ...shownGroups.map((group) => firstPhoto(group.pieces.flatMap((piece) => ownPhotos(piece.id)))),
  ].filter((photo): photo is UserPhoto => Boolean(photo));
  const thumbnail = usePhotoUrls(slotPhotos, "thumbnail");
  const openPhotos = detailPiece ? piecePhotos(detailPiece) : editorEntry ? entryPhotos(editorEntry.id) : ownPiece ? ownPhotos(ownPiece.id) : [];
  const fullUrl = usePhotoUrls(openPhotos, "full");
  const signed = (photos: UserPhoto[]) => photos.map((photo) => ({ ...photo, url: fullUrl(photo) }));
  const thumbImage = (photo: UserPhoto | undefined) => { const url = thumbnail(photo); return url ? ownPhotoImage(url) : null; };

  // La casilla enseña el anverso del catálogo; una foto propia solo cubre el hueco si falta.
  const slotImage = (piece: AlbumPiece) => piece.images.obverse ?? thumbImage(firstPhoto(piecePhotos(piece))) ?? piece.images.reverse;

  function open(album: string | null) {
    setChosen(null);
    setQuery("");
    go({ view: route.view, album, detail: null, editor: null, own: null });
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
    await refresh();
    setError(photoError);
  }

  async function save(values: { quantity: number; specificYear: number | null; conditionGrade: number | null; notes: string | null }, changes: PhotoChanges) {
    if (!route.editor) return;
    let entryId = editorEntry?.id;
    if (entryId) await updateCollectionEntry(entryId, values);
    else entryId = (await createCollectionEntry({ designId: route.editor.pieceId, ...values })).id;
    await finishSave({ entry_id: entryId }, changes, entryPhotos(entryId));
    back();
  }

  async function remove(entry: CollectionEntry) {
    await deleteEntryWithPhotos(entry.id);
    patchEntry(entry.id, null);
    await refresh();
    back();
  }

  async function attempt(action: () => Promise<void>) {
    try {
      await action();
      setError(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "No se pudo guardar.");
    }
  }

  /** Un toque basta: una unidad y sin detalles, que se pueden añadir después. */
  async function mark(piece: AlbumPiece) {
    const designId = piece.design.id;
    if (marking.has(designId)) return;
    setMarking((current) => new Set(current).add(designId));
    await attempt(async () => {
      const entry = await createCollectionEntry({ designId, quantity: 1, specificYear: null, conditionGrade: null, notes: null });
      patchEntry(entry.id, entry);
      setMarked({ entryId: entry.id, label: getPieceFaceValues(piece)[0] ?? piece.currency.name });
    });
    setMarking((current) => new Set([...current].filter((id) => id !== designId)));
  }

  const unmark = (entryId: string) => attempt(async () => {
    await deleteEntryWithPhotos(entryId);
    patchEntry(entryId, null);
    setMarked(null);
  });

  const setQuantity = (entry: CollectionEntry, quantity: number) => attempt(async () => {
    await updateCollectionEntry(entry.id, { quantity, specificYear: entry.specific_year, conditionGrade: entry.condition_grade, notes: entry.notes });
    patchEntry(entry.id, { ...entry, quantity });
  });

  async function saveOwn(values: OwnPieceValues, changes: PhotoChanges, addAnother: boolean) {
    let id = ownPiece?.id;
    if (id) await updateOwnPiece(id, values);
    else id = await createOwnPiece(values);
    await finishSave({ own_piece_id: id }, changes, ownPhotos(id));
    if (addAnother) setAnother((current) => ({ count: (current?.count ?? 0) + 1, country: values.country_name, itemType: values.item_type }));
    else back();
  }

  /** La pieza del formulario es una del catálogo: se marca como tuya, con sus fotos, y se abre su ficha. */
  async function pickCatalog(piece: AlbumPiece, changes: PhotoChanges, details: { quantity: number; conditionGrade: number | null; notes: string | null }) {
    if (!piece.entries.length) {
      const entry = await createCollectionEntry({ designId: piece.design.id, specificYear: null, ...details });
      patchEntry(entry.id, entry);
      await finishSave({ entry_id: entry.id }, changes, []);
    }
    go({ view: route.view, album: albumKey(piece), detail: piece.design.id, editor: null, own: null }, true);
  }

  async function removeOwn(piece: OwnPiece) {
    await deleteOwnPiece(piece.id, ownPhotos(piece.id));
    await refresh();
    back();
  }

  function show(next: View, country: string | null = null) {
    setQuery("");
    setFocusCountry(country);
    go({ ...route, view: next });
    window.scrollTo(0, 0);
  }

  if (loading) return <p className="loading-state">Abriendo tu álbum…</p>;
  if (error && pieces.length === 0 && own.pieces.length === 0) return <div className="empty-state"><h2>No se pudo cargar el álbum</h2><p>{error}</p></div>;

  const catalogSlot = (piece: AlbumPiece, number: number, caption: string) => (
    <Slot
      key={piece.design.id}
      number={number}
      label={getPieceFaceValues(piece)[0] ?? piece.currency.name}
      name={pieceName(piece.design.description)}
      caption={caption}
      owned={piece.entries.length > 0}
      quantity={piece.entries.reduce((sum, entry) => sum + entry.quantity, 0)}
      itemType={piece.design.item_type}
      image={slotImage(piece)}
      onOpen={() => go({ ...route, detail: piece.design.id })}
      onMark={piece.entries.length ? undefined : () => void mark(piece)}
      marking={marking.has(piece.design.id)}
    />
  );
  const ownSlot = (piece: OwnPiece, number: number, caption: string) => (
    <Slot
      key={piece.id}
      number={number}
      label={piece.denomination}
      caption={caption}
      owned
      quantity={piece.quantity}
      itemType={piece.item_type}
      image={thumbImage(firstPhoto(ownPhotos(piece.id)))}
      onOpen={() => { setAnother(null); go({ ...route, own: { pieceId: piece.id } }); }}
    />
  );

  const catalogSheets: Sheet[] = paginateAlbum(albumPieces, mode, SHEET_SIZE).map((page) => ({
    id: `${page.title}-${page.slots[0]!.number}`,
    title: page.title,
    slots: page.slots.map(({ piece, number }) => catalogSlot(piece, number, getIssuePeriod(piece) ?? "")),
  }));
  const ownSheets: Sheet[] = (["coin", "banknote"] as const).flatMap((itemType) => {
    const items = (ownGroup?.pieces ?? []).map((piece, index) => ({ piece, number: index + 1 }))
      .filter(({ piece }) => piece.item_type === itemType && (mode !== "repeated" || piece.quantity > 1))
      .sort((a, b) => (writtenValue(a.piece.denomination) || 0) - (writtenValue(b.piece.denomination) || 0));
    return Array.from({ length: Math.ceil(items.length / SHEET_SIZE) }, (_, sheet) => ({
      id: `${itemType}-${sheet}`,
      title: kindName(itemType),
      slots: items.slice(sheet * SHEET_SIZE, (sheet + 1) * SHEET_SIZE).map(({ piece, number }) => ownSlot(piece, number, piece.year ? String(piece.year) : "")),
    }));
  });

  const addButton = own.available ? <button type="button" className="chip add-chip" onClick={() => { setAnother(null); go({ ...route, own: { pieceId: null } }); }}>+ Añadir pieza</button> : null;
  const kindChips = <div className="chip-row" role="group" aria-label="Monedas o billetes">
    {KINDS.map(([value, label]) => <button key={value} type="button" className="chip" aria-pressed={kind === value} onClick={() => setKind(value)}>{label}</button>)}
    {addButton}
  </div>;

  return <>
    <CollectionValue pieces={pieces} ownPieces={own.pieces} />
    <div className="album-bar">
      {openKey ? <button type="button" className="album-back" onClick={back}>‹ Volver</button> : null}
      <div className="album-title">
        <h1>{openKey ? ownGroup?.name ?? album?.issuer ?? "Álbum" : view === "countries" ? "Países y monedas" : view === "globe" ? "Tu colección en el mundo" : "Mis álbumes"}</h1>
        {ownGroup ? <p className="album-kicker">Añadidas por ti · {ownGroup.pieces.length}</p> : album ? <p className="album-kicker">{album.currency} · tienes {album.owned} de {album.total}</p> : null}
      </div>
      {openKey || view === "globe" ? null : <input type="search" enterKeyHint="search" aria-label="Buscar país, moneda o billete" placeholder={view === "countries" ? "Buscar país o moneda…" : "Buscar país o pieza…"} value={query} onChange={(event) => setQuery(event.target.value)} />}
      {album ? <span className="progress-track"><span style={{ width: `${album.owned / album.total * 100}%` }} /></span> : null}
    </div>
    {error ? <p className="form-error" role="alert">{error}</p> : null}

    {openKey ? <>
      <div className="chip-row" role="group" aria-label="Qué huecos ver">
        {MODES.filter(([value]) => !ownGroup || value === "all" || value === "repeated").map(([value, label]) => <button key={value} type="button" className="chip" aria-pressed={mode === value} onClick={() => setMode(value)}>{label}</button>)}
        {ownGroup ? addButton : null}
      </div>
      {ownGroup
        ? <AlbumBook key={`${openKey}-${mode}`} sheets={ownSheets} summary="Fuera del catálogo" empty="No tienes ninguna repetida." />
        : <AlbumBook key={`${openKey}-${mode}`} sheets={catalogSheets} summary="" empty={mode === "owned" ? "Aún no tienes ninguna de este álbum." : mode === "missing" ? "No te falta ninguna. ¡Álbum completo!" : mode === "repeated" ? "No tienes ninguna repetida." : "Este álbum está vacío."} />}
    </> : <>
      <nav className="view-tabs" aria-label="Formas de ver la colección">
        {VIEWS.map(([value, label]) => <button key={value} type="button" aria-current={view === value ? "page" : undefined} onClick={() => show(value)}>{label}</button>)}
      </nav>
      {view === "countries" ? <CountriesView pieces={pieces} held={held} query={query} focus={focusCountry} onOpenAlbum={open} />
        : view === "globe" ? <Suspense fallback={<p className="loading-state">Cargando el globo…</p>}><GlobeView held={held} onShowCountry={(code) => show("countries", code)} /></Suspense>
        : <>
      {kindChips}
      {[
        { title: "En tu colección", albums: shownAlbums.filter((item) => item.owned > 0), groups: shownGroups },
        { title: "Por empezar", albums: shownAlbums.filter((item) => item.owned === 0), groups: [] },
      ].filter((section) => section.albums.length + section.groups.length > 0).map((section) => <section key={section.title} aria-label={section.title}>
        <h2 className="cover-heading">{section.title}</h2>
        <div className="cover-grid">
        {section.albums.map((item) => {
          const own = coverPhotos.get(item.key);
          const image = (own ? thumbImage(own.photo) : null) ?? item.image;
          const type = own?.itemType ?? item.coverType;
          return <button type="button" className="cover" key={item.key} aria-label={`${item.issuer}, ${item.currency}: tienes ${item.owned} de ${item.total}`} onClick={() => open(item.key)}>
          <span className={`cover-coin is-${type}${item.owned ? "" : " is-missing"}`}>{image ? <SideArtwork side="obverse" image={image} itemType={type} denomination={item.issuer} /> : null}</span>
          <strong>{item.issuer}</strong><span>{item.currency}</span>
          <b>{item.owned} / {item.total}</b>
          <span className="progress-track"><span style={{ width: `${item.owned / item.total * 100}%` }} /></span>
        </button>;
        })}
        {section.groups.map((group) => {
          const ranked = [...group.pieces].sort((a, b) => Number(writtenValue(a.denomination) !== 1) - Number(writtenValue(b.denomination) !== 1) || (writtenValue(b.denomination) || 0) - (writtenValue(a.denomination) || 0) || Number(a.item_type !== "coin") - Number(b.item_type !== "coin"));
          const pictured = ranked.find((piece) => ownPhotos(piece.id).length > 0) ?? ranked[0]!;
          const image = thumbImage(firstPhoto(ownPhotos(pictured.id)));
          return <button type="button" className="cover" key={group.key} aria-label={`${group.name}: ${group.pieces.length} añadidas por ti`} onClick={() => open(OWN_PREFIX + group.key)}>
            <span className={`cover-coin is-${pictured.item_type}`}>{image ? <SideArtwork side="obverse" image={image} itemType={pictured.item_type} denomination={group.name} /> : null}</span>
            <strong>{group.name}</strong><span>Añadidas por ti</span>
            <b>{group.pieces.length}</b>
          </button>;
        })}
        </div>
      </section>)}
      {searching && found.length + foundOwn.length > 0 ? <div className="album-book is-single search-book">
        <section className="album-sheet">
          <h2>Piezas</h2>
          <div className="slot-grid">
            {found.slice(0, SEARCH_LIMIT).map((piece, index) => catalogSlot(piece, index + 1, piece.issuer.name))}
            {foundOwn.slice(0, SEARCH_LIMIT).map((piece, index) => ownSlot(piece, index + 1, piece.country_name))}
          </div>
          {found.length > SEARCH_LIMIT || foundOwn.length > SEARCH_LIMIT ? <p className="sheet-note">Hay más. Escribe algo más para acotar.</p> : null}
        </section>
      </div> : null}
      {!shownAlbums.length && !shownGroups.length && !found.length && !foundOwn.length ? <div className="empty-state"><h2>{needle ? "Sin resultados" : "Todavía no hay nada aquí"}</h2><p>{needle ? "Prueba con otro nombre." : "Cambia de Monedas a Billetes o añade tu primera pieza."}</p></div> : null}
      </>}
    </>}

    {marked && !detailPiece ? <div className="toast" role="status"><span>Marcada: {marked.label}</span><button type="button" onClick={() => void unmark(marked.entryId)}>Deshacer</button></div> : null}
    {detailPiece && !route.editor ? <PieceDetail key={detailPiece.design.id} piece={detailPiece} photos={signed(piecePhotos(detailPiece))} onClose={back} busy={marking.has(detailPiece.design.id)} error={error} onMark={() => void mark(detailPiece)} onRemove={(entry) => void unmark(entry.id)} onQuantity={(entry, quantity) => void setQuantity(entry, quantity)} onEdit={(entry) => go({ ...route, editor: { pieceId: detailPiece.design.id, entryId: entry?.id ?? null } })} /> : null}
    {route.own ? <div className="editor-overlay"><OwnPieceEditor key={another?.count ?? 0} piece={ownPiece} initial={another ?? (ownGroup ? { country: ownGroup.name, itemType: ownGroup.pieces[0]!.item_type } : undefined)} photos={ownPiece ? signed(ownPhotos(ownPiece.id)) : []} countries={countries} askCurrency={own.currencies} catalog={pieces} ownPieces={own.pieces} onShowCatalog={requestMedia} onPickCatalog={pickCatalog} onSave={saveOwn} onDelete={ownPiece ? () => removeOwn(ownPiece) : undefined} onCancel={back} /></div> : null}
    {route.editor && editorPiece ? <div className="editor-overlay"><CollectionEntryEditor piece={editorPiece} entry={editorEntry} photos={own.available ? signed(editorEntry ? entryPhotos(editorEntry.id) : []) : null} onSave={save} onDelete={editorEntry ? () => remove(editorEntry) : undefined} onCancel={back} /></div> : null}
  </>;
}
