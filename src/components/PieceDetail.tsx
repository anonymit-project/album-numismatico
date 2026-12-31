import { useEffect, useRef, useState } from "react";
import type { AlbumPiece, AlbumSide, CollectionEntry } from "../data/album";
import { getIssuePeriod, getPieceFaceValues } from "../data/album";
import { IMAGE_KIND_LABELS, SIDE_LABELS, SideArtwork, ownPhotoImage } from "./ItemArtwork";
import type { UserPhoto } from "../data/ownPieces";

const UNDOCUMENTED = "Sin documentar";
/** Por debajo de este tamaño la imagen se ve borrosa al ampliarla en la ficha. */
const LOW_RESOLUTION_PX = 400;

const numberFormat = new Intl.NumberFormat("es-ES");

function distinctValues(values: (string | null)[]): string {
  const documented = [...new Set(values.filter((value): value is string => Boolean(value)))];
  return documented.length ? documented.join(" / ") : UNDOCUMENTED;
}

function sourceName(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function DetailSide({ piece, side, denomination }: { piece: AlbumPiece; side: AlbumSide; denomination: string }) {
  const [resolution, setResolution] = useState<number | null>(null);
  const image = piece.images[side];
  return (
    <section className={`piece-detail-side ${piece.design.item_type === "banknote" ? "is-banknote" : ""}`}>
      <SideArtwork side={side} image={image} itemType={piece.design.item_type} denomination={denomination} onResolution={setResolution} />
      <h3>{SIDE_LABELS[side]}</h3>
      <p>{piece.sideDescriptions[side] ?? UNDOCUMENTED}</p>
      {image ? (
        <p className="piece-detail-credit">
          {IMAGE_KIND_LABELS[image.kind]}{image.year ? ` de la emisión de ${image.year}` : ""}.
          {image.attribution ? ` ${image.attribution}.` : ""}
          {image.referenceUrl ? <> Fuente: <a href={image.referenceUrl} target="_blank" rel="noreferrer">{sourceName(image.referenceUrl)}</a>.</> : null}
          {resolution !== null && resolution < LOW_RESOLUTION_PX ? " Resolución limitada; pendiente de una imagen mejor." : ""}
        </p>
      ) : null}
    </section>
  );
}

type PieceDetailProps = {
  piece: AlbumPiece;
  photos: UserPhoto[];
  busy: boolean;
  error: string | null;
  onClose: () => void;
  onMark: () => void;
  onRemove: (entry: CollectionEntry) => void;
  onQuantity: (entry: CollectionEntry, quantity: number) => void;
  onEdit: (entry: CollectionEntry) => void;
};

export function PieceDetail({ piece, photos, busy, error, onClose, onMark, onRemove, onQuantity, onEdit }: PieceDetailProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [confirming, setConfirming] = useState<string | null>(null);
  // Solo se pide confirmación si al quitarla se perdería algo que escribiste o fotografiaste.
  const hasDetails = (entry: CollectionEntry) => Boolean(entry.notes || entry.condition_grade || entry.specific_year || photos.some((photo) => photo.entry_id === entry.id));
  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  const denomination = getPieceFaceValues(piece)[0] ?? piece.currency.name;
  const diameters = piece.issues.map((issue) => issue.diameter_mm === null ? null : `${numberFormat.format(issue.diameter_mm)} mm`);
  const isBanknote = piece.design.item_type === "banknote";
  return (
    <dialog
      ref={dialogRef}
      className="piece-detail"
      aria-labelledby="piece-detail-title"
      onClose={onClose}
      onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }}
    >
      <header className="piece-detail-header">
        <div>
          <span className="eyebrow">{piece.issuer.name} · {piece.currency.name}</span>
          <h2 id="piece-detail-title">{denomination}</h2>
          <p>{piece.design.description}</p>
          {piece.sourceUrl && !piece.images.obverse ? <p><a href={piece.sourceUrl} target="_blank" rel="noreferrer">Ver la ficha de origen</a></p> : null}
        </div>
        <button type="button" className="piece-detail-close" onClick={() => dialogRef.current?.close()}>Cerrar</button>
      </header>
      <div className="piece-detail-actions">
        {piece.entries.length === 0 ? <button type="button" className="card-action mark-action" disabled={busy} onClick={onMark}>✓ La tengo</button> : null}
        {piece.entries.map((entry) => (
          <div className="owned-row" key={entry.id}>
            <strong>✓ En tu colección</strong>
            <div className="stepper" role="group" aria-label="Cantidad">
              <button type="button" aria-label="Una menos" disabled={entry.quantity <= 1} onClick={() => onQuantity(entry, entry.quantity - 1)}>−</button>
              <output>{entry.quantity}</output>
              <button type="button" aria-label="Una más" onClick={() => onQuantity(entry, entry.quantity + 1)}>+</button>
            </div>
            <button type="button" className="card-action is-secondary" onClick={() => onEdit(entry)}>Detalles y fotos</button>
            <button type="button" className="card-action is-secondary" onClick={() => hasDetails(entry) && confirming !== entry.id ? setConfirming(entry.id) : onRemove(entry)}>
              {confirming === entry.id ? "¿Seguro? Se borran detalles y fotos" : "Quitar"}
            </button>
          </div>
        ))}
        {error ? <p className="form-error" role="alert">{error}</p> : null}
      </div>
      <div className={`piece-detail-sides ${isBanknote ? "is-banknote" : ""}`}>
        <DetailSide piece={piece} side="obverse" denomination={denomination} />
        <DetailSide piece={piece} side="reverse" denomination={denomination} />
      </div>
      {photos.length ? (
        <section className="piece-detail-own">
          <h3>Tus fotos</h3>
          <div>
            {photos.map((photo) => (
              <figure key={photo.id}>
                <SideArtwork side={photo.side} image={photo.url ? ownPhotoImage(photo.url) : null} itemType={piece.design.item_type} denomination={denomination} />
                <figcaption>{SIDE_LABELS[photo.side]}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      ) : null}
      <dl className="piece-detail-facts">
        <div><dt>Emisiones</dt><dd>{getIssuePeriod(piece) ?? UNDOCUMENTED}</dd></div>
        <div><dt>{isBanknote ? "Material" : "Metal"}</dt><dd>{distinctValues(piece.issues.map((issue) => issue.metal))}</dd></div>
        {isBanknote ? null : <div><dt>Diámetro</dt><dd>{distinctValues(diameters)}</dd></div>}
      </dl>
      {piece.issues.length ? (
        <table className="piece-detail-issues">
          <caption>Años y tiradas</caption>
          <thead><tr><th scope="col">Año</th><th scope="col">Tirada</th></tr></thead>
          <tbody>
            {piece.issues.map((issue) => (
              <tr key={issue.id}><td>{issue.year ?? UNDOCUMENTED}</td><td>{issue.mintage === null ? UNDOCUMENTED : numberFormat.format(issue.mintage)}</td></tr>
            ))}
          </tbody>
        </table>
      ) : null}
    </dialog>
  );
}
