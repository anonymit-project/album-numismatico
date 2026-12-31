import { useState } from "react";
import { PROMPT, parseAnswer } from "../data/identify";
import type { Answer } from "../data/identify";

type Props = { photo: string | File | undefined; disabled: boolean; onAnswer: (answer: Answer) => void };

export function IdentifyHelper({ photo, disabled, onAnswer }: Props) {
  const [message, setMessage] = useState("");

  async function ask() {
    // Copiar antes de compartir: hay aplicaciones que reciben la foto y descartan el texto.
    const copied = await navigator.clipboard?.writeText(PROMPT).then(() => true, () => false);
    const fallback = copied ? "Pregunta copiada. Pégala junto a la foto en tu IA y trae aquí la respuesta." : "No se pudo copiar la pregunta. Cópiala de abajo.";
    setMessage(fallback);
    // Solo se puede compartir sin esperas intermedias, así que la foto guardada se comparte a mano.
    if (photo instanceof File && navigator.canShare?.({ files: [photo] })) {
      await navigator.share({ files: [photo], text: PROMPT }).catch(() => undefined);
    }
  }

  function paste(text: string) {
    const answer = parseAnswer(text);
    if (!Object.values(answer).some(Boolean)) return setMessage(text.trim() ? "No encuentro los datos en ese texto. Escríbelos a mano." : "");
    setMessage("Campos rellenados. Compruébalos antes de guardar.");
    onAnswer(answer);
  }

  return (
    <details className="identify-helper">
      <summary>¿No sabes qué pieza es?</summary>
      <p>Gratis, con la IA que ya uses (Claude, ChatGPT, Gemini…) o con Google Lens.</p>
      <button type="button" className="identify-button" disabled={disabled} onClick={() => void ask()}>{photo instanceof File ? "Preguntar a mi IA" : "Copiar la pregunta"}</button>
      {message ? <p role="status">{message}</p> : null}
      <label>Pega aquí la respuesta<textarea rows={3} onChange={(event) => paste(event.target.value)} /></label>
      <p className="identify-prompt">{PROMPT}</p>
    </details>
  );
}
