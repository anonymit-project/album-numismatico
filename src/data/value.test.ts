import { describe, expect, it } from "vitest";
import type { AlbumPiece } from "./album";
import type { OwnPiece } from "./ownPieces";
import { collectionValue, parseRates } from "./value";

const piece = (code: string, value: number, quantities: number[]) => ({
  currency: { id: code, name: code, symbol: null, iso4217_code: code },
  issues: [{ face_value_numerator: value * 100, face_value_denominator: 100, face_value_original: String(value) }],
  entries: quantities.map((quantity) => ({ quantity })),
}) as unknown as AlbumPiece;
const own = (denomination: string, quantity = 1) => ({ denomination, quantity }) as OwnPiece;
const rates = { date: "2026-12-28", perEuro: { USD: 1.25 } };

describe("collectionValue", () => {
  it("cuenta cada unidad y convierte al cambio", () => {
    const value = collectionValue([piece("EUR", 0.5, [2, 1]), piece("USD", 100, [1]), piece("USD", 5, [])], [], rates);
    expect(value.total).toBeCloseTo(81.5);
    expect(value.lines.map((line) => [line.code, line.units])).toEqual([["USD", 1], ["EUR", 3]]);
    expect(value.outsideUnits).toBe(0);
  });

  it("deja fuera, y a la vista, lo que no circula o no tiene cambio", () => {
    const value = collectionValue([piece("ESP", 2000, [1]), piece("JPY", 1000, [2]), piece("DEM", 10, [1])], [], rates);
    expect(value.total).toBe(0);
    expect(value.outsideUnits).toBe(4);
    expect(value.outside[0]!.detail).toContain("12,02");
  });

  it("sin cambios disponibles sigue sumando los euros", () => {
    const value = collectionValue([piece("EUR", 20, [1]), piece("USD", 1, [1])], [], null);
    expect(value.total).toBe(20);
    expect(value.outsideUnits).toBe(1);
  });

  it("de las añadidas a mano solo suma las que dicen ser euros", () => {
    const value = collectionValue([], [own("2 euros", 2), own("50 céntimos de euro"), own("5 €"), own("€10"), own("100 yenes", 3), own("50 céntimos"), own("1 peseta")], rates);
    expect(value.total).toBeCloseTo(19.5);
    expect(value.outsideUnits).toBe(5);
  });

  it("suma las añadidas a mano con la moneda elegida", () => {
    const usd = (denomination: string) => ({ ...own(denomination), currency_code: "USD" }) as OwnPiece;
    const value = collectionValue([], [usd("100 dólares"), usd("50 cents"), usd("1 000 dólares"), usd("cinco dólares"), usd("500 fils"), { ...own("25 pesetas"), currency_code: "ESP" } as OwnPiece], rates);
    expect(value.total).toBeCloseTo(1100.5 / 1.25);
    expect(value.outside.map((line) => line.units)).toEqual([2, 1]);
  });
});

describe("parseRates", () => {
  it("descarta filas no válidas o demasiado antiguas", () => {
    const parsed = parseRates([
      { date: "2026-12-28", quote: "USD", rate: 1.2 },
      { date: "2002-01-01", quote: "ESP", rate: 166 },
      { date: "2026-12-28", quote: "XXX", rate: 0 },
    ], new Date("2026-12-28T12:00:00Z"));
    expect(parsed).toEqual({ date: "2026-12-28", perEuro: { USD: 1.2 } });
    expect(parseRates({ message: "error" })).toBeNull();
  });
});
