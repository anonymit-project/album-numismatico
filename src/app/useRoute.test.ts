import { describe, expect, it } from "vitest";
import { HOME, routeFromHash } from "./useRoute";

describe("routes", () => {
  it("opens the album named in the address and ignores anything else", () => {
    expect(routeFromHash("#album=own%3Ajap%C3%B3n").album).toBe("own:japón");
    expect(routeFromHash("#access_token=abc")).toEqual(HOME);
    expect(routeFromHash("#album=%E0%A4%A")).toEqual(HOME);
  });
});
