import { describe, expect, it } from "vitest";
import type { AlbumPiece } from "./album";
import { matchCatalog, valueKey } from "./match";

const piece = (id: string, issuer: string, itemType: string, face: string, year: number | null) =>
  ({ design: { id, item_type: itemType }, issuer: { name: issuer }, issues: [{ face_value_original: face, year }] }) as unknown as AlbumPiece;

const pieces = [
  piece("a", "España", "coin", "2 euros", 2005),
  piece("b", "España", "coin", "2 euros", 2010),
  piece("c", "Zona euro", "banknote", "20 euros", null),
  piece("d", "España", "coin", "2.000 pesetas", 1994),
];
const ids = (query: Parameters<typeof matchCatalog>[1]) => matchCatalog(pieces, query).map((item) => item.design.id);

describe("cotejo con el catálogo", () => {
  it("iguala formas distintas de escribir el valor", () => {
    expect(valueKey("2.000 ptas")).toBe(valueKey("2000 pesetas"));
    expect(valueKey("5 céntimos de euro")).toBe(valueKey("5 cents"));
  });

  it("acota por año y, si no cuadra, enseña todas", () => {
    expect(ids({ itemType: "coin", country: "espana", denomination: "2 €", year: 2010 })).toEqual(["b"]);
    expect(ids({ itemType: "coin", country: "España", denomination: "2 euros", year: 1999 })).toEqual(["a", "b"]);
    expect(ids({ itemType: "coin", country: "España", denomination: "2000 pesetas", year: null })).toEqual(["d"]);
  });

  it("encuentra los billetes en euros y no inventa coincidencias", () => {
    expect(ids({ itemType: "banknote", country: "Francia", denomination: "20 euros", year: null })).toEqual(["c"]);
    expect(ids({ itemType: "coin", country: "Japón", denomination: "100 yenes", year: null })).toEqual([]);
    expect(ids({ itemType: "coin", country: "España", denomination: "", year: null })).toEqual([]);
  });
});
