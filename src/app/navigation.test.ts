import { describe, expect, it } from "vitest";
import { navigationItems } from "./navigation";

describe("navigation", () => {
  it("contains the five V1 destinations in the agreed order", () => {
    expect(navigationItems.map(({ id }) => id)).toEqual([
      "home",
      "album",
      "map",
      "search",
      "settings",
    ]);
  });

  it("uses unique ids and non-empty Spanish labels", () => {
    const ids = navigationItems.map(({ id }) => id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(navigationItems.every(({ label }) => label.trim().length > 0)).toBe(true);
  });
});
