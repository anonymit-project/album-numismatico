import { describe, expect, it } from "vitest";
import { MAX_IMAGE_CHARS, isAllowed, parseImages } from "../../supabase/functions/identify-piece/core";
import { matchCountry } from "./identify";

describe("identificación por foto", () => {
  it("acepta una o dos fotos en base64 y rechaza el resto", () => {
    expect(parseImages({ images: ["aGk="] })).toEqual(["aGk="]);
    for (const images of [[], ["a", "b", "c"], [1], ["data:image/jpeg;base64,aGk="], ["a".repeat(MAX_IMAGE_CHARS + 1)]]) {
      expect(parseImages({ images })).toBeNull();
    }
    expect(parseImages(null)).toBeNull();
  });

  it("solo deja gastar a las cuentas de la lista", () => {
    expect(isAllowed("A@x.es", "a@x.es, b@x.es")).toBe(true);
    expect(isAllowed("c@x.es", "a@x.es")).toBe(false);
    expect(isAllowed("a@x.es", undefined)).toBe(false);
    expect(isAllowed(undefined, "")).toBe(false);
  });

  it("reutiliza el nombre del país de la lista", () => {
    expect(matchCountry("japon", ["Japón"])).toBe("Japón");
    expect(matchCountry(" Yugoslavia ", ["Japón"])).toBe("Yugoslavia");
  });
});
