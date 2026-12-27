import { describe, expect, it } from "vitest";
import type { AlbumFilters } from "./album";
import { filterOwnPieces, fitWithin, isMissingTable } from "./ownPieces";
import type { OwnPiece } from "./ownPieces";

const piece: OwnPiece = { id: "1", owner_id: "u", item_type: "coin", country_name: "Japón", denomination: "100 yenes", year: 1990, quantity: 1, condition_grade: null, notes: null, created_at: "" };
const all: AlbumFilters = { issuerId: "", currencyId: "", itemType: "all", ownership: "all", query: "" };

describe("own pieces", () => {
  it("follows the album filters", () => {
    const matches = (filters: Partial<AlbumFilters>, issuer: string | null = null) => filterOwnPieces([piece], { ...all, ...filters }, issuer).length;
    expect(matches({})).toBe(1);
    expect(matches({ query: "YENES" })).toBe(1);
    expect(matches({ issuerId: "jp" }, "japón")).toBe(1);
    expect(matches({ issuerId: "es" }, "España")).toBe(0);
    expect(matches({ itemType: "banknote" })).toBe(0);
    expect(matches({ ownership: "missing" })).toBe(0);
    expect(matches({ currencyId: "eur" })).toBe(0);
  });

  it("shrinks large photos without enlarging small ones", () => {
    expect(fitWithin(4000, 3000)).toEqual({ width: 1600, height: 1200 });
    expect(fitWithin(800, 600)).toEqual({ width: 800, height: 600 });
  });

  it("recognises a database without the migration", () => {
    expect(isMissingTable({ code: "PGRST205" })).toBe(true);
    expect(isMissingTable({ code: "42501" })).toBe(false);
  });
});
