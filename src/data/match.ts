import { getPieceFaceValues } from "./album";
import type { AlbumPiece } from "./album";
import type { OwnPiece } from "./ownPieces";

export type PieceQuery = { itemType: "coin" | "banknote"; country: string; denomination: string; year: number | null };

const plain = (value: string) => value.normalize("NFD").replace(/\p{Diacritic}/gu, "").trim().toLocaleLowerCase("es");

/** «2.000 ptas», «2000 pesetas» → «2000 peseta»; «5 céntimos de euro» → «5 centimo». */
export function valueKey(denomination: string): string {
  return plain(denomination)
    .replace(/(\d)[.\s](?=\d{3}\b)/g, "$1")
    .replace(/€/g, " euro")
    .replace(/\bptas?\b/g, "peseta")
    .replace(/\bcents?\b/g, "centimo")
    .replace(/\bde euro\b/g, "")
    .split(/\s+/).filter(Boolean)
    .map((word) => word.length > 3 ? word.replace(/s$/, "") : word)
    .join(" ");
}

/** Mismo tipo, país y valor. El año solo acota si alguna de las candidatas lo tiene. */
export function matchCatalog(pieces: AlbumPiece[], query: PieceQuery): AlbumPiece[] {
  if (!query.country.trim() || !query.denomination.trim()) return [];
  const country = plain(query.country);
  const value = valueKey(query.denomination);
  // Los billetes en euros no son de un país: en el catálogo cuelgan de la zona euro.
  const anyEuroNote = query.itemType === "banknote" && /\b(euro|centimo)\b/.test(value);
  const found = pieces.filter((piece) => {
    const issuer = plain(piece.issuer.name);
    return piece.design.item_type === query.itemType
      && (issuer === country || (anyEuroNote && issuer === "zona euro"))
      && getPieceFaceValues(piece).some((face) => valueKey(face) === value);
  });
  const sameYear = query.year === null ? [] : found.filter((piece) => piece.issues.some((issue) => issue.year === query.year));
  return sameYear.length ? sameYear : found;
}

export function matchOwn(pieces: OwnPiece[], query: PieceQuery): OwnPiece[] {
  if (!query.country.trim() || !query.denomination.trim()) return [];
  return pieces.filter((piece) => piece.item_type === query.itemType
    && plain(piece.country_name) === plain(query.country)
    && valueKey(piece.denomination) === valueKey(query.denomination)
    && (query.year === null || piece.year === null || piece.year === query.year));
}
