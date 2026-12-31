import { describe, expect, it } from "vitest";
import { calculateProgress, fetchAllRows, filterAlbumPieces, getCatalogImageKind, getCatalogImageScope, getCatalogImageSideId, getPieceFaceValues, isImageIssueCompatible, isCatalogImageDisplayable, isCommonSideGenerationCompatible, sortAlbumPieces, groupAlbumPieces, mergeSameFacePieces, listAlbums, paginateAlbum, inBatches, coverCandidates, writtenValue, pieceName, matchesMode } from "./album";
import type { AlbumPiece } from "./album";
import { getCoinFraming, getImageCrop } from "./imageFraming";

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
    sideDescriptions: { obverse: null, reverse: null },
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
  it("never reuses full-coin photos across different denominations, even when the national motif is shared", () => {
    const issue = (currency_id: string, issuer_id: string, face_value_numerator: number, face_value_denominator: number) => ({
      currency_id, issuer_id, face_value_numerator, face_value_denominator,
    });
    const oneCent = issue("eur", "es", 1, 100);
    const twoCents = issue("eur", "es", 2, 100);
    const fiveCents = issue("eur", "es", 5, 100);
    const oneEuro = issue("eur", "es", 1, 1);
    const twoEuro = issue("eur", "es", 2, 1);
    const frenchTwoEuro = issue("eur", "fr", 2, 1);
    expect(isImageIssueCompatible(oneCent, [oneCent])).toBe(true);
    expect(isImageIssueCompatible(oneCent, [twoCents])).toBe(false);
    expect(isImageIssueCompatible(oneCent, [fiveCents])).toBe(false);
    expect(isImageIssueCompatible(twoCents, [twoCents])).toBe(true);
    expect(isImageIssueCompatible(fiveCents, [fiveCents])).toBe(true);
    expect(isImageIssueCompatible(oneEuro, [twoEuro])).toBe(false);
    expect(isImageIssueCompatible(twoEuro, [twoEuro])).toBe(true);
    expect(isImageIssueCompatible(twoEuro, [frenchTwoEuro])).toBe(false);
    expect(isImageIssueCompatible(twoEuro, [frenchTwoEuro], true)).toBe(true);
    expect(isImageIssueCompatible(oneEuro, [frenchTwoEuro], true)).toBe(false);
  });
  it("rejects old/new common-side map mismatches by denomination generation", () => {
    const oldMap = "30000000-0000-4000-8000-000000000067";
    const newMap = "30000000-0000-4000-8000-000000000068";
    expect(isCommonSideGenerationCompatible("https://www.ecb.europa.eu/euro/coins/common/shared/img/common_1euro_800.jpg", newMap, 2007)).toBe(false);
    expect(isCommonSideGenerationCompatible("https://www.ecb.europa.eu/euro/coins/common/shared/img/newcommon_1euro_800.jpg", newMap, 2007)).toBe(true);
    expect(isCommonSideGenerationCompatible("https://www.ecb.europa.eu/euro/coins/common/shared/img/common_2euro_800.jpg", oldMap, 2002)).toBe(true);
    expect(isCommonSideGenerationCompatible("https://www.ecb.europa.eu/euro/coins/common/shared/img/newcommon_2euro_800.jpg", oldMap, 2002)).toBe(false);
    expect(isCommonSideGenerationCompatible("https://economy-finance.ec.europa.eu/common_side_cent10-newdesign.png", newMap, 2007)).toBe(true);
    expect(isCommonSideGenerationCompatible("https://economy-finance.ec.europa.eu/common_side_cent10.png", oldMap, 2002)).toBe(true);
    expect(isCommonSideGenerationCompatible("https://www.bundesbank.de/resource/blob/646578/euro-muenzen-10-cent-2006-data.jpg", oldMap, 2002)).toBe(true);
    expect(isCommonSideGenerationCompatible("https://www.bundesbank.de/resource/blob/756720/euro-muenzen-10-cent-2007-data.jpg", newMap, 2007)).toBe(true);
    expect(isCommonSideGenerationCompatible("https://www.bundesbank.de/resource/blob/756720/euro-muenzen-10-cent-2007-data.jpg", oldMap, 2002)).toBe(false);
    expect(isCommonSideGenerationCompatible("https://www.bundesbank.de/resource/blob/646578/euro-muenzen-10-cent-2006-data.jpg", newMap, 2007)).toBe(false);
    expect(isCommonSideGenerationCompatible("https://www.ecb.europa.eu/euro/coins/common/shared/img/common_1cent_800.jpg", "30000000-0000-4000-8000-000000000037", 2001)).toBe(true);
  });

  it("only displays catalogue images with complete provenance and exact face association", () => {
    const candidate = {
      design_side_id: "obverse", catalog_issue_id: null, storage_uri: "https://cdn.example/coin.jpg",
      author: "Photographer", reference_uri: "https://commons.wikimedia.org/wiki/File:Coin.jpg",
      license: "CC BY 4.0", attribution: "Photographer / CC BY 4.0",
      restrictions: "none", license_verified_on: "2026-12-24",
    };
    expect(isCatalogImageDisplayable(candidate, "obverse", "photograph")).toBe(false);
    expect(isCatalogImageDisplayable({ ...candidate, author: null }, "obverse", "photograph")).toBe(false);
    expect(isCatalogImageDisplayable({ ...candidate, attribution: "" }, "obverse", "photograph")).toBe(false);
    expect(isCatalogImageDisplayable({ ...candidate, restrictions: "personal use only" }, "obverse", "photograph")).toBe(false);
    expect(isCatalogImageDisplayable({ ...candidate, catalog_issue_id: "issue-2007" }, "obverse", "photograph")).toBe(false);
    expect(isCatalogImageDisplayable({ ...candidate, design_side_id: null, catalog_issue_id: "issue-2007" }, "obverse", "photograph", ["issue-2007"], "obverse")).toBe(true);
    expect(isCatalogImageDisplayable({ ...candidate, design_side_id: null, catalog_issue_id: "issue-2007" }, "obverse", "photograph", ["another-issue"], "obverse")).toBe(false);
    expect(isCatalogImageDisplayable({ ...candidate, design_side_id: null, catalog_issue_id: "issue-2007" }, "obverse", "photograph", ["another-issue"], "obverse", "shared_design_side")).toBe(true);
    expect(isCatalogImageDisplayable({ ...candidate, design_side_id: null, catalog_issue_id: "issue-2007" }, "reverse", "photograph", ["another-issue"], "obverse", "shared_design_side")).toBe(false);
    expect(isCatalogImageDisplayable({ ...candidate, design_side_id: null, catalog_issue_id: "issue-2007" }, "obverse", "photograph", ["issue-2007"])).toBe(false);
    expect(isCatalogImageDisplayable(candidate, "reverse", "photograph")).toBe(false);
    expect(isCatalogImageDisplayable(candidate, "obverse", null)).toBe(false);
  });

  it("frames the measured coin whole and centred, and leaves other images untouched", () => {
    const base = "https://www.bde.es/f/webbe/EFE/BilletesYMonedas/IMAGENES/";
    // Caja medida de cada moneda: ancho del archivo, x, y, w, h.
    const measured: [string, number, number, number, number, number][] = [
      ["moneda1e_b_n.jpg", 2054, 49, 41, 1034, 1017],
      ["moneda1c_esp_n.jpg", 862, 52, 18, 764, 764],
    ];
    for (const [file, fileWidth, x, y, w, h] of measured) {
      const framing = getCoinFraming(base + file);
      expect(framing).not.toBeNull();
      const scale = parseFloat(framing!.width) / fileWidth;
      const left = parseFloat(framing!.left) + x * scale;
      const top = parseFloat(framing!.top) + y * scale;
      expect(left).toBeGreaterThan(0);
      expect(top).toBeGreaterThan(0);
      expect(left + (left + w * scale)).toBeCloseTo(100, 0);
      expect(top + (top + h * scale)).toBeCloseTo(100, 0);
      expect(Math.max(w, h) * scale).toBeGreaterThan(95);
    }
    expect(getCoinFraming("https://www.ecb.europa.eu/euro/coins/common/shared/img/common_1euro_800.jpg")).toBeNull();
  });

  it("loads every catalogue row beyond the server page limit and surfaces page errors", async () => {
    const source = Array.from({ length: 7 }, (_, index) => index);
    const read = (from: number, to: number) => Promise.resolve({ data: source.slice(from, to + 1), error: null });
    expect(await fetchAllRows(read, 3)).toEqual(source);
    expect(await fetchAllRows(read, 7)).toEqual(source);
    await expect(fetchAllRows(() => Promise.resolve({ data: null, error: { message: "sin acceso" } }), 3)).rejects.toThrow("sin acceso");
  });

  it("uses verified catalogue evidence to classify image types", () => {
    const evidence = [
      { subject_type: "catalog_image", subject_id: "image-1", field_name: "image_type", excerpt: "ai_recreation", verification_status: "verified" as const },
      { subject_type: "catalog_image", subject_id: "image-2", field_name: "image_type", excerpt: "official_image", verification_status: "unverified" as const },
      { subject_type: "catalog_image", subject_id: "image-4", field_name: "image_type", excerpt: "photograph", verification_status: "partially_verified" as const },
    ];
    expect(getCatalogImageKind("image-1", evidence)).toBe("ai_recreation");
    expect(getCatalogImageKind("image-2", evidence)).toBeNull();
    expect(getCatalogImageKind("image-3", evidence)).toBeNull();
    expect(getCatalogImageKind("image-4", evidence)).toBeNull();
    const sharedScopeEvidence = [{ subject_type: "catalog_image", subject_id: "image-1", field_name: "image_scope", excerpt: "shared_design_side", verification_status: "verified" as const }];
    expect(getCatalogImageScope("image-1", sharedScopeEvidence)).toBe("shared_design_side");
    expect(getCatalogImageScope("image-2", sharedScopeEvidence)).toBe("issue_specific");
    const sideEvidence = [{ subject_type: "catalog_image", subject_id: "image-1", field_name: "design_side_id", excerpt: "obverse", verification_status: "verified" as const }];
    expect(getCatalogImageSideId("image-1", sideEvidence)).toBe("obverse");
    expect(getCatalogImageSideId("image-2", sideEvidence)).toBeNull();
  });

});

describe("groupAlbumPieces", () => {
  it("separa las series ordinarias de las conmemorativas", () => {
    const withSeries = (id: string, series: string | null) => ({ design: { id }, issues: [{ series }] }) as unknown as AlbumPiece;
    const groups = groupAlbumPieces([withSeries("a", "Acuñación con fecha de cuño 2007"), withSeries("b", "Alhambra"), withSeries("c", "Emisión ordinaria 2000"), withSeries("d", null)]);
    expect(groups.map((group) => [group.title, group.pieces.map((p) => p.design.id)])).toEqual([["Circulación ordinaria", ["a", "c", "d"]], ["Conmemorativas", ["b"]]]);
  });
});

describe("mergeSameFacePieces", () => {
  const side = (n: string) => `30000000-0000-4000-8000-000000000${n}`;
  const coin = (id: string, obverse: string, reverse: string, year: number, owned = false) => ({
    design: { id, item_type: "coin", primary_issuer_id: "es", currency_id: "eur", obverse_side_id: side(obverse), reverse_side_id: side(reverse), description: "Moneda de 10 céntimos, diseño." },
    issues: [{ year, face_value_numerator: 1, face_value_denominator: 10 }],
    entries: owned ? [{ id: `entry-${id}` }] : [],
    images: { obverse: null, reverse: null },
  }) as unknown as AlbumPiece;

  it("deja una casilla por cara nacional y conserva las posesiones", () => {
    const merged = mergeSameFacePieces([coin("a", "034", "067", 2001, true), coin("b", "034", "068", 2007), coin("c", "034", "068", 2008, true)]);
    expect(merged).toHaveLength(1);
    expect(merged[0]!.design.id).toBe("c");
    expect(merged[0]!.issues.map((issue) => issue.year)).toEqual([2001, 2007, 2008]);
    expect(merged[0]!.entries.map((entry) => entry.id)).toEqual(["entry-a", "entry-c"]);
  });

  it("no agrupa caras distintas aunque compartan la otra", () => {
    expect(mergeSameFacePieces([coin("a", "035", "068", 2007), coin("b", "071", "068", 2010), coin("c", "035", "099", 2007), coin("d", "069", "068", 2010), coin("e", "033", "068", 2009)])).toHaveLength(5);
  });
});

describe("album pages", () => {
  const piece = (id: string, quantities: number[], series: string | null = null) => ({
    design: { id }, issuer: { id: "es", name: "España" }, currency: { id: "eur", name: "Euro" },
    issues: [{ series }], entries: quantities.map((quantity) => ({ quantity })), images: { obverse: null, reverse: null },
  }) as unknown as AlbumPiece;
  const pieces = [piece("a", [1]), piece("b", []), piece("c", [2]), piece("d", [], "Catedral de Burgos")];

  it("numbers slots across sheets and keeps groups apart", () => {
    expect(paginateAlbum(pieces, "all", 2).map((page) => page.slots.map((slot) => slot.number))).toEqual([[1, 2], [3], [4]]);
  });

  it("keeps slot numbers when filtering", () => {
    expect(paginateAlbum(pieces, "missing", 12).flatMap((page) => page.slots.map((slot) => slot.number))).toEqual([2, 4]);
    expect(paginateAlbum(pieces, "repeated", 12).flatMap((page) => page.slots.map((slot) => slot.piece.design.id))).toEqual(["c"]);
  });

  it("builds one cover per issuer and currency", () => {
    expect(listAlbums(pieces)).toMatchObject([{ key: "es:eur", total: 4, owned: 2 }]);
  });
});

describe("album cover", () => {
  it("shows the piece of value 1, or the closest one", () => {
    const pieces = ([["cent", 0.01], ["two", 2], ["one", 1]] as const).map(([id, faceValueAmount]) => piece({ id, faceValueAmount, issueYears: [2000] }));
    expect(coverCandidates(pieces).map((item) => item.design.id)).toEqual(["one", "two", "cent"]);
  });

  it("prefers what you own: the unit, else the highest value", () => {
    const make = (id: string, faceValueAmount: number, owned: boolean) => piece({ id, faceValueAmount, owned, issueYears: [2000] });
    expect(coverCandidates([make("one", 1, false), make("cent", 0.1, true), make("two", 2, true)])[0]!.design.id).toBe("two");
    expect(coverCandidates([make("two", 2, true), make("one", 1, true)])[0]!.design.id).toBe("one");
  });

  it("reads hand written values", () => {
    expect([writtenValue("1 dólar"), writtenValue("50 céntimos"), writtenValue("1.000 pesos")]).toEqual([1, 0.5, 1000]);
  });
});

describe("pieces without a picture", () => {
  it("shows the design name without the value or the unconfirmed mark", () => {
    expect(pieceName('1 Mon "Engi Tsūhō" - Daigo (sin confirmar)')).toBe("Engi Tsūhō · Daigo");
    expect(pieceName("1 Paisa - Shah Alam II (sin confirmar)")).toBe("Shah Alam II");
    expect(pieceName("Tinoquitos (sin confirmar)")).toBe("Tinoquitos");
    expect(pieceName("25 Pesos Oro (sin confirmar)")).toBeNull();
  });
});

describe("owned mode", () => {
  it("keeps only the pieces in the collection", () => {
    const pieces = [piece({ id: "have", owned: true }), piece({ id: "lack" })];
    expect(pieces.filter((item) => matchesMode(item, "owned")).map((item) => item.design.id)).toEqual(["have"]);
  });
});

describe("album order", () => {
  it("puts every coin before the banknotes, on separate sheets", () => {
    const note = piece({ id: "note" });
    note.design = { ...note.design, item_type: "banknote" };
    const pages = paginateAlbum([note, piece({ id: "coin" })], "all", 12);
    expect(pages.map((page) => [page.title, page.slots.map((slot) => slot.piece.design.id)])).toEqual([["Monedas", ["coin"]], ["Billetes", ["note"]]]);
  });
});

describe("one face of a two-face photograph", () => {
  it("reads the box from the address", () => {
    expect(getImageCrop("https://x.test/a.jpg#box=0,0.5,1,0.5")).toEqual({ x: 0, y: 0.5, w: 1, h: 0.5 });
    expect(getImageCrop("https://x.test/a.jpg#anverso")).toBeNull();
    expect(getImageCrop("https://x.test/a.jpg#box=0.6,0,0.5,1")).toBeNull();
  });
});

describe("loading in batches", () => {
  it("splits identifiers so the query address stays short", () => {
    expect(inBatches([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
    expect(inBatches([])).toEqual([]);
  });
});
