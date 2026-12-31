import { useState } from "react";
import { CatalogMatches } from "./CatalogMatches";
import type { AlbumPiece } from "../data/album";
import { matchCatalog, matchOwn } from "../data/match";
import type { FormEvent } from "react";
import type { OwnPiece, OwnPieceValues, PhotoChanges, UserPhoto } from "../data/ownPieces";
import { PhotoFields } from "./PhotoFields";
import { IdentifyHelper } from "./IdentifyHelper";
import { matchCountry } from "../data/identify";
import { currencyName } from "../data/value";
import type { Answer } from "../data/identify";

const CURRENCIES = Intl.supportedValuesOf("currency")
  .map((code) => [code, currencyName(code)] as const)
  .sort((a, b) => a[1].localeCompare(b[1], "es"));

type Props = {
  piece: OwnPiece | null;
  photos: UserPhoto[];
  countries: string[];
  /** Falso mientras la base no tenga la columna: no se pregunta lo que no se puede guardar. */
  askCurrency: boolean;
  catalog: AlbumPiece[];
  ownPieces: OwnPiece[];
  onShowCatalog: (designIds: string[]) => void;
  onPickCatalog: (piece: AlbumPiece, changes: PhotoChanges, details: { quantity: number; conditionGrade: number | null; notes: string | null }) => Promise<void>;
  /** País y tipo de partida al añadir varias seguidas. */
  initial?: { country: string; itemType: OwnPieceValues["item_type"] };
  onSave: (values: OwnPieceValues, changes: PhotoChanges, another: boolean) => Promise<void>;
  onDelete?: () => Promise<void>;
  onCancel: () => void;
};

export function OwnPieceEditor({ piece, photos, countries, askCurrency, catalog, ownPieces, onShowCatalog, onPickCatalog, initial, onSave, onDelete, onCancel }: Props) {
  const [itemType, setItemType] = useState<OwnPieceValues["item_type"]>(piece?.item_type ?? initial?.itemType ?? "banknote");
  const [country, setCountry] = useState(piece?.country_name ?? initial?.country ?? "");
  const [denomination, setDenomination] = useState(piece?.denomination ?? "");
  const [currency, setCurrency] = useState(piece?.currency_code ?? "");
  const [year, setYear] = useState(piece?.year?.toString() ?? "");
  const [quantity, setQuantity] = useState(String(piece?.quantity ?? 1));
  const [grade, setGrade] = useState(piece?.condition_grade?.toString() ?? "");
  const [notes, setNotes] = useState(piece?.notes ?? "");
  const [changes, setChanges] = useState<PhotoChanges>({});
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const firstPhoto = changes.obverse ?? changes.reverse ?? photos[0]?.url ?? undefined;

  // Solo al dar de alta: mientras se escribe o al pegar la respuesta, se coteja con lo que ya hay.
  const query = { itemType, country, denomination, year: year ? Number(year) : null };
  const matches = piece ? [] : matchCatalog(catalog, query);
  const repeated = piece ? [] : matchOwn(ownPieces, query);

  function fill(answer: Answer) {
    if (answer.itemType) setItemType(answer.itemType);
    if (answer.country) setCountry(matchCountry(answer.country, countries));
    if (answer.denomination) setDenomination(answer.denomination);
    // Un año de una consulta anterior no vale para otra pieza.
    if (answer.country || answer.denomination) setYear(answer.year ?? "");
  }

  async function run(action: () => Promise<void>, fallback: string) {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : fallback);
      setBusy(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const another = (event.nativeEvent as SubmitEvent).submitter?.getAttribute("data-another") === "true";
    const parsedYear = year ? Number(year) : null;
    const parsedQuantity = Number(quantity);
    if (!country.trim() || !denomination.trim()) return setError("Indica el país y el valor.");
    if (!Number.isInteger(parsedQuantity) || parsedQuantity < 1) return setError("La cantidad debe ser un entero mayor que cero.");
    if (parsedYear !== null && (!Number.isInteger(parsedYear) || parsedYear < 1 || parsedYear > 9999)) return setError("El año debe estar entre 1 y 9999.");
    void run(() => onSave({
      item_type: itemType,
      country_name: country.trim(),
      denomination: denomination.trim(),
      year: parsedYear,
      quantity: parsedQuantity,
      condition_grade: grade ? Number(grade) : null,
      notes: notes.trim() || null,
      ...(askCurrency ? { currency_code: currency || null } : {}),
    }, changes, another), "No se pudo guardar la pieza.");
  }

  return (
    <form className="collection-editor" onSubmit={submit} noValidate>
      <h3>{piece ? "Editar pieza propia" : "Añadir pieza propia"}</h3>
      <p>{piece ? "Solo tú la ves." : "Si está en el catálogo, te lo propongo; si no, se crea como pieza tuya."}</p>
      <PhotoFields photos={photos} changes={changes} onChange={setChanges} />
      <IdentifyHelper photo={firstPhoto} disabled={busy} onAnswer={fill} />
      <div className="editor-grid">
        <label>Tipo<select value={itemType} onChange={(event) => setItemType(event.target.value as OwnPieceValues["item_type"])}><option value="coin">Moneda</option><option value="banknote">Billete</option></select></label>
        <label>País<input list="own-piece-countries" maxLength={120} value={country} onChange={(event) => setCountry(event.target.value)} /></label>
        <label>Valor<input maxLength={120} placeholder="100 yenes" value={denomination} onChange={(event) => setDenomination(event.target.value)} /></label>
        {askCurrency ? <label>Moneda (para el valor)<select value={currency} onChange={(event) => setCurrency(event.target.value)}><option value="">No lo sé</option>{CURRENCIES.map(([code, name]) => <option key={code} value={code}>{name} ({code})</option>)}</select></label> : null}
        <label>Año (opcional)<input type="number" value={year} onChange={(event) => setYear(event.target.value)} /></label>
        <label>Cantidad<input type="number" min="1" value={quantity} onChange={(event) => setQuantity(event.target.value)} /></label>
        <label>Conservación<select value={grade} onChange={(event) => setGrade(event.target.value)}><option value="">Sin evaluar</option>{[1,2,3,4,5].map((value) => <option key={value} value={value}>{value}</option>)}</select></label>
      </div>
      <CatalogMatches matches={matches} disabled={busy} onShown={onShowCatalog} onPick={(found) => void run(() => onPickCatalog(found, changes, { quantity: Math.max(1, Math.trunc(Number(quantity)) || 1), conditionGrade: grade ? Number(grade) : null, notes: notes.trim() || null }), "No se pudo guardar la pieza.")} />
      {repeated.length ? <p className="form-error">Ya tienes una pieza propia igual ({repeated[0]!.denomination}, {repeated[0]!.country_name}). Si es la misma, sube su cantidad en vez de crear otra.</p> : null}
      <datalist id="own-piece-countries">{countries.map((name) => <option key={name} value={name} />)}</datalist>
      <label>Notas privadas<textarea rows={3} value={notes} onChange={(event) => setNotes(event.target.value)} /></label>
      {error ? <p className="form-error" role="alert">{error}</p> : null}
      <div className="editor-actions">
        <button type="submit" disabled={busy}>{busy ? "Guardando…" : "Guardar"}</button>
        {piece ? null : <button type="submit" className="secondary-button" data-another="true" disabled={busy}>Guardar y añadir otra</button>}
        {piece && onDelete ? <button className="secondary-button danger-button" type="button" disabled={busy} onClick={() => confirmDelete ? void run(onDelete, "No se pudo eliminar.") : setConfirmDelete(true)}>{confirmDelete ? "Confirmar: se borran también las fotos" : "Eliminar"}</button> : null}
        <button className="secondary-button" type="button" disabled={busy} onClick={onCancel}>Cancelar</button>
      </div>
    </form>
  );
}
