import { describe, expect, it } from "vitest";
import type { AlbumPiece } from "./album";
import type { OwnPiece } from "./ownPieces";
import { countryList, countryStatus, holdings } from "./world";

const country = (code: string) => countryList().find((item) => item.code === code)!;
const piece = (issuer: string | null, currency: string, owned = true) => ({
  issuer: { id: "i", name: "i", iso3166_1_alpha2: issuer }, currency: { iso4217_code: currency }, entries: owned ? [{}] : [],
}) as unknown as AlbumPiece;

describe("monedas por país", () => {
  it("distingue propia, compartida y ajena", () => {
    expect(country("AD").hasOwn).toBe(false);
    expect(country("CU").currencies.filter((item) => item.kind === "own").map((item) => item.code).sort()).toEqual(["CUC", "CUP"]);
    expect(country("CU").currencies.find((item) => item.code === "USD")?.kind).toBe("foreign");
    expect(country("SN").currencies.find((item) => item.code === "XOF")?.kind).toBe("union");
    expect(country("CM").currencies.some((item) => item.code === "XAF")).toBe(true);
  });

  it("separa los países con pieza propia de los cubiertos por una moneda común", () => {
    const own = [{ country_name: "cuba", denomination: "3 pesos" }] as OwnPiece[];
    const held = holdings([piece("ES", "EUR"), piece("JP", "JPY", false), piece(null, "EUR")], own);
    expect(countryStatus(country("ES"), held)).toBe("direct");
    expect(countryStatus(country("CU"), held)).toBe("direct");
    expect(countryStatus(country("FI"), held)).toBe("covered");
    expect(countryStatus(country("JP"), held)).toBe("none");
  });
});
