import { describe, expect, it } from "vitest";
import { countryNames, filterOwnPieces, fitWithin, groupByCountry, isMissingTable, thumbnailPath } from "./ownPieces";
import type { OwnPiece } from "./ownPieces";

const piece: OwnPiece = { id: "1", owner_id: "u", item_type: "coin", country_name: "Japón", denomination: "100 yenes", year: 1990, quantity: 1, condition_grade: null, notes: null, created_at: "" };

describe("own pieces", () => {
  it("is found by the album search", () => {
    expect(filterOwnPieces([piece], "YENES")).toHaveLength(1);
    expect(filterOwnPieces([piece], "")).toHaveLength(1);
    expect(filterOwnPieces([piece], "peseta")).toHaveLength(0);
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

describe("own albums", () => {
  it("groups pieces by country regardless of spelling case", () => {
    const pieces = [{ ...piece, id: "a" }, { ...piece, id: "b", country_name: "japón " }, { ...piece, id: "c", country_name: "Chile" }];
    expect(groupByCountry(pieces).map((group) => [group.name, group.pieces.length])).toEqual([["Chile", 1], ["Japón", 2]]);
  });

  it("derives the thumbnail next to the photo and knows the world's countries", () => {
    expect(thumbnailPath("u/abc.jpg")).toBe("u/abc.thumb.jpg");
    expect(countryNames()).toEqual(expect.arrayContaining(["Japón", "Chile", "España"]));
  });
});
