import { describe, expect, it } from "vitest";
import { matchCountry, parseAnswer } from "./identify";

describe("identificación con una IA externa", () => {
  it("lee la respuesta aunque venga con formato", () => {
    expect(parseAnswer("**Tipo:** Moneda\n- **País:** Tailandia.\nValor: 10 bahts\nAño: 2008 (era budista 2551)\nSe basa en la escritura."))
      .toEqual({ itemType: "coin", country: "Tailandia", denomination: "10 bahts", year: "2008" });
  });

  it("no inventa lo que no viene", () => {
    expect(parseAnswer("Tipo: billete\nPaís: desconocido\nValor:\nAño: no se ve"))
      .toEqual({ itemType: "banknote", country: undefined, denomination: undefined, year: undefined });
    expect(parseAnswer("Creo que es de Japón.").country).toBeUndefined();
  });

  it("reutiliza el nombre del país de la lista", () => {
    expect(matchCountry("japon", ["Japón"])).toBe("Japón");
    expect(matchCountry(" Yugoslavia ", ["Japón"])).toBe("Yugoslavia");
  });
});
