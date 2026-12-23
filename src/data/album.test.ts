import { describe, expect, it } from "vitest";
import { calculateProgress, filterAlbumPieces } from "./album";
import type { AlbumPiece } from "./album";

function piece({
  id,
  issuerId = "issuer-a",
  issuer = "España",
  currencyId = "eur",
  currency = "Euro",
  owned = false,
  quantity = 1,
}: {
  id: string;
  issuerId?: string;
  issuer?: string;
  currencyId?: string;
  currency?: string;
  owned?: boolean;
  quantity?: number;
}): AlbumPiece {
  return {
    design: {
      id, item_type: "coin", currency_id: currencyId, primary_issuer_id: issuerId,
      obverse_side_id: "obverse", reverse_side_id: "reverse", description: `${currency} ${id}`,
    },
    issuer: { id: issuerId, name: issuer },
    currency: { id: currencyId, name: currency, symbol: "€", iso4217_code: "EUR" },
    issues: [],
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
    expect(filterAlbumPieces(pieces, { issuerId: "", itemType: "all", ownership: "owned", query: "" })).toHaveLength(1);
    expect(filterAlbumPieces(pieces, { issuerId: "", itemType: "all", ownership: "missing", query: "" })).toHaveLength(2);
    expect(calculateProgress(pieces)[0]).toMatchObject({ total: 2, owned: 1 });
  });

  it("filters by issuer, type and global text query", () => {
    expect(filterAlbumPieces(pieces, { issuerId: "issuer-b", itemType: "coin", ownership: "all", query: "" })).toHaveLength(1);
    expect(filterAlbumPieces(pieces, { issuerId: "", itemType: "banknote", ownership: "all", query: "" })).toHaveLength(0);
    expect(filterAlbumPieces(pieces, { issuerId: "", itemType: "all", ownership: "all", query: "francia" })).toHaveLength(1);
  });

  it("counts designs once even when the quantity is greater than one", () => {
    expect(calculateProgress(pieces).find((item) => item.issuer === "España")).toMatchObject({ total: 2, owned: 1 });
  });
});
