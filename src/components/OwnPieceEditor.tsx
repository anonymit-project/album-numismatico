import { useState } from "react";
import type { FormEvent } from "react";
import type { OwnPiece, OwnPieceValues, PhotoChanges, UserPhoto } from "../data/ownPieces";
import { PhotoFields } from "./PhotoFields";
import { identifyPiece, matchCountry } from "../data/identify";
import type { Identification } from "../data/identify";

type Props = {
  piece: OwnPiece | null;
  photos: UserPhoto[];
  countries: string[];
  /** País y tipo de partida al añadir varias seguidas. */
  initial?: { country: string; itemType: OwnPieceValues["item_type"] };
  onSave: (values: OwnPieceValues, changes: PhotoChanges, another: boolean) => Promise<void>;
  onDelete?: () => Promise<void>;
  onCancel: () => void;
};

export function OwnPieceEditor({ piece, photos, countries, initial, onSave, onDelete, onCancel }: Props) {
  const [itemType, setItemType] = useState<OwnPieceValues["item_type"]>(piece?.item_type ?? initial?.itemType ?? "banknote");
  const [country, setCountry] = useState(piece?.country_name ?? initial?.country ?? "");
  const [denomination, setDenomination] = useState(piece?.denomination ?? "");
  const [year, setYear] = useState(piece?.year?.toString() ?? "");
  const [quantity, setQuantity] = useState(String(piece?.quantity ?? 1));
  const [grade, setGrade] = useState(piece?.condition_grade?.toString() ?? "");
  const [notes, setNotes] = useState(piece?.notes ?? "");
  const [changes, setChanges] = useState<PhotoChanges>({});
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [identifying, setIdentifying] = useState(false);
  const [proposal, setProposal] = useState<Identification | null>(null);
  // Las fotos que se verían ahora: la recién elegida o, si no se ha tocado, la guardada.
  const identifiable = (["obverse", "reverse"] as const).flatMap((side) => {
    const change = changes[side];
    const source = change === undefined ? photos.find((photo) => photo.side === side)?.url : change;
    return source ? [source] : [];
  });

  async function identify() {
    setIdentifying(true);
    setError(null);
    setProposal(null);
    try {
      const blobs = await Promise.all(identifiable.map(async (source) => typeof source === "string" ? (await fetch(source)).blob() : source));
      const result = await identifyPiece(blobs);
      setProposal(result);
      if (result.is_money) {
        setItemType(result.item_type);
        if (result.country_name) setCountry(matchCountry(result.country_name, countries).slice(0, 120));
        if (result.denomination) setDenomination(result.denomination.slice(0, 120));
        if (result.year !== null) setYear(String(result.year));
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "No se pudo identificar la pieza.");
    }
    setIdentifying(false);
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
    }, changes, another), "No se pudo guardar la pieza.");
  }

  return (
    <form className="collection-editor" onSubmit={submit} noValidate>
      <h3>{piece ? "Editar pieza propia" : "Añadir pieza propia"}</h3>
      <p>Para monedas y billetes que no están en el catálogo. Solo tú la ves.</p>
      <PhotoFields photos={photos} changes={changes} onChange={(next) => { setChanges(next); setProposal(null); }} />
      {identifiable.length ? <button type="button" className="identify-button" disabled={busy || identifying} onClick={() => void identify()}>{identifying ? "Identificando…" : "Identificar con la foto"}</button> : null}
      {proposal ? <div className="identify-result" role="status">{proposal.is_money ? <>
        <strong>Propuesta (confianza {proposal.confidence}). Compruébala antes de guardar.</strong>
        <p>{proposal.reason}</p>
        {proposal.visible_text ? <p>Se lee: <span dir="auto">{proposal.visible_text}</span></p> : null}
        {proposal.alternatives.length ? <p>También podría ser: {proposal.alternatives.join("; ")}.</p> : null}
      </> : <p>No parece una moneda ni un billete. Prueba con otra foto.</p>}</div> : null}
      <div className="editor-grid">
        <label>Tipo<select value={itemType} onChange={(event) => setItemType(event.target.value as OwnPieceValues["item_type"])}><option value="coin">Moneda</option><option value="banknote">Billete</option></select></label>
        <label>País<input list="own-piece-countries" maxLength={120} value={country} onChange={(event) => setCountry(event.target.value)} /></label>
        <label>Valor<input maxLength={120} placeholder="100 yenes" value={denomination} onChange={(event) => setDenomination(event.target.value)} /></label>
        <label>Año (opcional)<input type="number" value={year} onChange={(event) => setYear(event.target.value)} /></label>
        <label>Cantidad<input type="number" min="1" value={quantity} onChange={(event) => setQuantity(event.target.value)} /></label>
        <label>Conservación<select value={grade} onChange={(event) => setGrade(event.target.value)}><option value="">Sin evaluar</option>{[1,2,3,4,5].map((value) => <option key={value} value={value}>{value}</option>)}</select></label>
      </div>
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
