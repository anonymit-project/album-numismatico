import { useState } from "react";
import type { FormEvent } from "react";
import type { AlbumPiece, CollectionEntry } from "../data/album";

type Props = {
  piece: AlbumPiece;
  entry: CollectionEntry | null;
  onSave: (values: { issueId: string | null; quantity: number; specificYear: number | null; conditionGrade: number | null; notes: string | null }) => Promise<void>;
  onDelete?: () => Promise<void>;
  onCancel: () => void;
};

export function CollectionEntryEditor({ piece, entry, onSave, onDelete, onCancel }: Props) {
  const [issueId, setIssueId] = useState(entry?.catalog_issue_id ?? "");
  const [quantity, setQuantity] = useState(String(entry?.quantity ?? 1));
  const [specificYear, setSpecificYear] = useState(entry?.specific_year?.toString() ?? "");
  const [conditionGrade, setConditionGrade] = useState(entry?.condition_grade?.toString() ?? "");
  const [notes, setNotes] = useState(entry?.notes ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsedQuantity = Number(quantity);
    const parsedYear = specificYear ? Number(specificYear) : null;
    const parsedGrade = conditionGrade ? Number(conditionGrade) : null;
    if (!Number.isInteger(parsedQuantity) || parsedQuantity < 1) {
      setError("La cantidad debe ser un entero mayor que cero.");
      return;
    }
    if (parsedYear !== null && (!Number.isInteger(parsedYear) || parsedYear < 1 || parsedYear > 9999)) {
      setError("El año debe estar entre 1 y 9999.");
      return;
    }
    if (parsedGrade !== null && (!Number.isInteger(parsedGrade) || parsedGrade < 1 || parsedGrade > 5)) {
      setError("La conservación debe estar entre 1 y 5.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await onSave({ issueId: issueId || null, quantity: parsedQuantity, specificYear: parsedYear, conditionGrade: parsedGrade, notes: notes.trim() || null });
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "No se pudo guardar la posesión.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="collection-editor" onSubmit={(event) => void submit(event)}>
      <h3>{entry ? "Editar posesión" : "Registrar posesión"}</h3>
      <p>{piece.issuer.name} · {piece.currency.name}</p>
      {piece.issues.length > 0 ? (
        <label>
          Emisión
          <select value={issueId} onChange={(event) => setIssueId(event.target.value)}>
            <option value="">Sin emisión concreta</option>
            {piece.issues.map((issue) => (
              <option key={issue.id} value={issue.id}>
                {[issue.face_value_original, issue.year, issue.series].filter(Boolean).join(" · ")}
              </option>
            ))}
          </select>
        </label>
      ) : null}
      <div className="editor-grid">
        <label>Cantidad<input min="1" step="1" type="number" value={quantity} onChange={(event) => setQuantity(event.target.value)} /></label>
        <label>Año específico<input min="1" max="9999" step="1" type="number" value={specificYear} onChange={(event) => setSpecificYear(event.target.value)} placeholder="Opcional" /></label>
        <label>Conservación<select value={conditionGrade} onChange={(event) => setConditionGrade(event.target.value)}><option value="">Sin evaluar</option>{[1,2,3,4,5].map((grade) => <option key={grade} value={grade}>{grade}</option>)}</select></label>
      </div>
      <label>Notas privadas<textarea rows={3} value={notes} onChange={(event) => setNotes(event.target.value)} /></label>
      {error ? <p className="form-error" role="alert">{error}</p> : null}
      <div className="editor-actions">
        <button type="submit" disabled={busy}>{busy ? "Guardando…" : "Guardar"}</button>
        {entry && onDelete ? <button className="secondary-button danger-button" type="button" disabled={busy} onClick={() => { setBusy(true); void onDelete().catch((e: unknown) => setError(e instanceof Error ? e.message : "No se pudo eliminar.")).finally(() => setBusy(false)); }}>Eliminar</button> : null}
        <button className="secondary-button" type="button" disabled={busy} onClick={onCancel}>Cancelar</button>
      </div>
    </form>
  );
}
