import { useEffect } from "react";
import { getIssuePeriod, getPieceFaceValues } from "../data/album";
import type { AlbumPiece } from "../data/album";
import { SideArtwork } from "./ItemArtwork";

const LIMIT = 12;

type Props = { matches: AlbumPiece[]; disabled: boolean; onShown: (designIds: string[]) => void; onPick: (piece: AlbumPiece) => void };

export function CatalogMatches({ matches, disabled, onShown, onPick }: Props) {
  const shown = matches.slice(0, LIMIT);
  const wanted = shown.flatMap((piece) => piece.issues.map((issue) => issue.design_id)).join("|");
  useEffect(() => { if (wanted) onShown(wanted.split("|")); }, [wanted, onShown]);
  if (!shown.length) return null;

  return (
    <section className="catalog-matches" aria-label="Coincidencias en el catálogo">
      <strong>Está en el catálogo. ¿Es alguna de estas?</strong>
      {matches.length > LIMIT ? <p>Hay {matches.length}; se ven {LIMIT}. Escribe el año para acotar.</p> : null}
      <ul>
        {shown.map((piece) => (
          <li key={piece.design.id}>
            <button type="button" disabled={disabled} onClick={() => onPick(piece)}>
              {piece.images.obverse ? <SideArtwork side="obverse" image={piece.images.obverse} itemType={piece.design.item_type === "banknote" ? "banknote" : "coin"} denomination={getPieceFaceValues(piece)[0] ?? ""} /> : null}
              <span>{piece.design.description ?? getPieceFaceValues(piece)[0]} {getIssuePeriod(piece) ?? ""}</span>
              <em>{piece.entries.length ? "Ya la tienes: ver ficha" : "Es esta: la tengo"}</em>
            </button>
          </li>
        ))}
      </ul>
      <p>Si no es ninguna, pulsa «Guardar» y se crea como pieza tuya.</p>
    </section>
  );
}
