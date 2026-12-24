import { describe, expect, it } from "vitest";
import { calculateProgress, filterAlbumPieces, getPieceFaceValues, sortAlbumPieces } from "./album";
import type { AlbumPiece } from "./album";

function piece({
  id,
  issuerId = "issuer-a",
  issuer = "España",
  currencyId = "eur",
  currency = "Euro",
  owned = false,
  quantity = 1,
  issueYears = [],
  faceValueAmount = 1,
}: {
  id: string;
  issuerId?: string;
  issuer?: string;
  currencyId?: string;
  currency?: string;
  owned?: boolean;
  quantity?: number;
  issueYears?: number[];
  faceValueAmount?: number;
}): AlbumPiece {
  return {
    design: {
      id, item_type: "coin", currency_id: currencyId, primary_issuer_id: issuerId,
      obverse_side_id: "obverse", reverse_side_id: "reverse", description: `${currency} ${id}`,
    },
    issuer: { id: issuerId, name: issuer },
    currency: { id: currencyId, name: currency, symbol: "€", iso4217_code: "EUR" },
    issues: issueYears.map((year) => ({
      id: `issue-${id}-${year}`, design_id: id, currency_id: currencyId, issuer_id: issuerId,
      year, series: null, mintage: null, circulation_intent: "intended_for_circulation",
      face_value_original: faceValueAmount < 1 ? `${Math.round(faceValueAmount * 100)} céntimos` : `${faceValueAmount} euro`, face_value_numerator: Math.round(faceValueAmount * 100), face_value_denominator: 100,
      metal: null, diameter_mm: null, notes: null,
    })),
    images: { obverse: null, reverse: null },
    entries: owned ? [{
      id: `entry-${id}`, owner_id: "owner", catalog_design_id: id, catalog_issue_id: null,
      quantity, specific_year: null, condition_grade: null, acquired_on: null, notes: null,
      physical_location: null, estimated_value_amount: null, estimated_value_currency_id: null,
    }] : [],
  };
}

describe("album catalogue logic", () => {
  const pieces = [
    piece({ id: "one", owned: true, quantity: 12 }),
    piece({ id: "two" }),
    piece({ id: "three", issuerId: "issuer-b", issuer: "Francia", currencyId: "frf", currency: "Franco" }),
  ];

  it("filters by ownership without counting individual quantity", () => {
    expect(filterAlbumPieces(pieces, { issuerId: "", currencyId: "", itemType: "all", ownership: "owned", query: "" })).toHaveLength(1);
    expect(filterAlbumPieces(pieces, { issuerId: "", currencyId: "", itemType: "all", ownership: "missing", query: "" })).toHaveLength(2);
    expect(calculateProgress(pieces)[0]).toMatchObject({ total: 2, owned: 1 });
  });

  it("filters by issuer, type and global text query", () => {
    expect(filterAlbumPieces(pieces, { issuerId: "issuer-b", currencyId: "", itemType: "coin", ownership: "all", query: "" })).toHaveLength(1);
    expect(filterAlbumPieces(pieces, { issuerId: "issuer-a", currencyId: "frf", itemType: "all", ownership: "all", query: "" })).toHaveLength(0);
    expect(filterAlbumPieces(pieces, { issuerId: "", currencyId: "frf", itemType: "all", ownership: "all", query: "" })).toHaveLength(1);
    expect(filterAlbumPieces(pieces, { issuerId: "", currencyId: "", itemType: "banknote", ownership: "all", query: "" })).toHaveLength(0);
    expect(filterAlbumPieces(pieces, { issuerId: "", currencyId: "", itemType: "all", ownership: "all", query: "francia" })).toHaveLength(1);
  });

  it("counts one visual design once regardless of how many annual issues exist", () => {
    const annualDesign = piece({ id: "annual", owned: true, issueYears: [2001, 2002, 2025] });
    expect(calculateProgress([annualDesign])[0]).toMatchObject({ total: 1, owned: 1 });
    expect(getPieceFaceValues(annualDesign)).toEqual(["1 euro"]);
  });

  it("sorts by denomination and then by the first year of each visual design", () => {
    const laterSmall = piece({ id: "later-small", issueYears: [2007, 2008], faceValueAmount: 0.1 });
    const earlierSmall = piece({ id: "earlier-small", issueYears: [2002, 2003], faceValueAmount: 0.1 });
    const larger = piece({ id: "larger", issueYears: [1999], faceValueAmount: 1 });
    expect(sortAlbumPieces([larger, laterSmall, earlierSmall]).map((item) => item.design.id))
      .toEqual(["earlier-small", "later-small", "larger"]);
  });

  it("does not expose annual issue years as separate album labels", () => {
    const annualDesign = piece({ id: "annual", issueYears: [2001, 2002, 2025] });
    expect(getPieceFaceValues(annualDesign)).toEqual(["1 euro"]);
  });
});
