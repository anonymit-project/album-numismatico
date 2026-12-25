import { supabase } from "../auth/supabase";
import type { Database } from "./database.types";

type DesignRow = Database["public"]["Tables"]["catalog_design"]["Row"];
type IssueRow = Database["public"]["Tables"]["catalog_issue"]["Row"];
type IssuerRow = Database["public"]["Tables"]["issuer"]["Row"];
type CurrencyRow = Database["public"]["Tables"]["currency"]["Row"];
type EvidenceRow = Database["public"]["Tables"]["catalog_evidence"]["Row"];
export type CatalogImageKind = "photograph" | "official_image" | "digital_reproduction" | "ai_recreation";
export type CollectionEntry = Database["public"]["Tables"]["user_collection_entry"]["Row"];

export type AlbumPiece = {
  design: DesignRow;
  issuer: Pick<IssuerRow, "id" | "name">;
  currency: Pick<CurrencyRow, "id" | "name" | "symbol" | "iso4217_code">;
  issues: IssueRow[];
  entries: CollectionEntry[];
  images: { obverse: string | null; reverse: string | null };
  imageKinds: { obverse: CatalogImageKind | null; reverse: CatalogImageKind | null };
  imageYears: { obverse: number | null; reverse: number | null };
};

export type AlbumFilters = {
  issuerId: string;
  currencyId: string;
  itemType: "all" | "coin" | "banknote";
  ownership: "all" | "owned" | "missing";
  query: string;
};

export type AlbumPreferences = {
  issuerId: string;
  currencyId: string;
  itemType: "all" | "coin" | "banknote";
  ownership: "all" | "owned" | "missing";
  layout: "grid" | "list";
};

// Shared scope is explicit, verified evidence; issue-linked national photographs remain issue-specific by default.
export type CatalogImageScope = "issue_specific" | "shared_design_side";

export function getCatalogImageScope(imageId: string, evidenceRows: Pick<EvidenceRow, "subject_type" | "subject_id" | "field_name" | "excerpt" | "verification_status">[]): CatalogImageScope {
  const evidence = evidenceRows.find((row) =>
    row.subject_type === "catalog_image"
    && row.subject_id === imageId
    && row.field_name === "image_scope"
    && row.verification_status === "verified"
  );
  return evidence?.excerpt === "shared_design_side" ? "shared_design_side" : "issue_specific";
}

export function isCatalogImageDisplayable(image: {
  design_side_id: string | null;
  catalog_issue_id: string | null;
  storage_uri: string | null;
  author: string | null;
  reference_uri: string | null;
  license: string | null;
  attribution: string | null;
  restrictions: string | null;
  license_verified_on: string | null;
}, sideId: string, imageKind: CatalogImageKind | null, allowedIssueIds: string[] = [], evidenceSideId: string | null = null, imageScope: CatalogImageScope = "issue_specific"): boolean {
  return imageKind !== null
    && (image.design_side_id ?? evidenceSideId) === sideId
    && (imageScope === "shared_design_side" || image.catalog_issue_id === null || allowedIssueIds.includes(image.catalog_issue_id))
    && Boolean(image.storage_uri?.startsWith("https://"))
    && Boolean(image.author?.trim())
    && Boolean(image.reference_uri?.startsWith("https://"))
    && Boolean(image.license?.trim())
    && Boolean(image.attribution?.trim())
    && image.license_verified_on !== null;
}

export function getCatalogImageSideId(imageId: string, evidenceRows: Pick<EvidenceRow, "subject_type" | "subject_id" | "field_name" | "excerpt" | "verification_status">[]): string | null {
  const evidence = evidenceRows.find((row) =>
    row.subject_type === "catalog_image"
    && row.subject_id === imageId
    && row.field_name === "design_side_id"
    && row.verification_status === "verified"
  );
  return evidence?.excerpt ?? null;
}

export function isImageIssueCompatible(
  imageIssue: Pick<IssueRow, "currency_id" | "issuer_id" | "face_value_numerator" | "face_value_denominator">,
  targetIssues: Pick<IssueRow, "currency_id" | "issuer_id" | "face_value_numerator" | "face_value_denominator">[],
  sideType: "obverse" | "reverse",
): boolean {
  const sameIssuerAndCurrency = (issue: typeof imageIssue) =>
    issue.currency_id === imageIssue.currency_id && issue.issuer_id === imageIssue.issuer_id;
  if (sideType === "obverse") return targetIssues.some(sameIssuerAndCurrency);
  if (imageIssue.face_value_numerator === null || !imageIssue.face_value_denominator || imageIssue.face_value_denominator <= 0) return false;
  return targetIssues.some((issue) =>
    sameIssuerAndCurrency(issue)
    && issue.face_value_numerator !== null
    && Boolean(issue.face_value_denominator)
    && (imageIssue.face_value_numerator as number) * (issue.face_value_denominator as number)
      === (issue.face_value_numerator as number) * (imageIssue.face_value_denominator as number)
  );
}

export function getCatalogImageKind(imageId: string, evidenceRows: Pick<EvidenceRow, "subject_type" | "subject_id" | "field_name" | "excerpt" | "verification_status">[]): CatalogImageKind | null {
  const evidence = evidenceRows.find((row) =>
    row.subject_type === "catalog_image"
    && row.subject_id === imageId
    && row.field_name === "image_type"
    && row.verification_status === "verified"
  );
  const kind = evidence?.excerpt;
  return kind === "photograph" || kind === "official_image" || kind === "digital_reproduction" || kind === "ai_recreation"
    ? kind
    : null;
}

function requireClient() {
  if (!supabase) throw new Error("Supabase no está configurado.");
  return supabase;
}

function ensureNoError(error: { message: string; code?: string } | null): void {
  if (error?.code === "23505") {
    throw new Error("Ya tienes registrada esta variante visual. Edita la posesión existente.");
  }
  if (error) throw new Error(error.message);
}

export async function loadAlbumSnapshot(): Promise<{ pieces: AlbumPiece[]; issuers: Pick<IssuerRow, "id" | "name">[]; currencies: Pick<CurrencyRow, "id" | "name">[] }> {
  const client = requireClient();
  const [designs, issues, issuers, currencies, entries, images, imageEvidence] = await Promise.all([
    client.from("catalog_design").select("*"),
    client.from("catalog_issue").select("*"),
    client.from("issuer").select("id,name"),
    client.from("currency").select("id,name,symbol,iso4217_code"),
    client.from("user_collection_entry").select("*"),
    client.from("catalog_image").select("id,design_side_id,catalog_issue_id,storage_uri,author,reference_uri,license,attribution,restrictions,license_verified_on"),
    client.from("catalog_evidence").select("subject_type,subject_id,field_name,excerpt,verification_status").eq("subject_type", "catalog_image"),
  ]);
  ensureNoError(designs.error);
  ensureNoError(issues.error);
  ensureNoError(issuers.error);
  ensureNoError(currencies.error);
  ensureNoError(entries.error);
  ensureNoError(images.error);
  ensureNoError(imageEvidence.error);

  const designRows = designs.data ?? [];
  const issueRows = issues.data ?? [];
  const issuerRows = issuers.data ?? [];
  const currencyRows = currencies.data ?? [];
  const entryRows = entries.data ?? [];
  const imageRows = images.data ?? [];
  const imageEvidenceRows = imageEvidence.data ?? [];
  const issuerById = new Map(issuerRows.map((issuer) => [issuer.id, issuer]));
  const currencyById = new Map(currencyRows.map((currency) => [currency.id, currency]));
  const issueByIdGlobal = new Map(issueRows.map((issue) => [issue.id, issue]));
  const issuesByDesign = new Map<string, IssueRow[]>();
  for (const issue of issueRows) {
    const current = issuesByDesign.get(issue.design_id) ?? [];
    current.push(issue);
    issuesByDesign.set(issue.design_id, current);
  }
  const entriesByDesign = new Map<string, CollectionEntry[]>();
  for (const entry of entryRows) {
    const current = entriesByDesign.get(entry.catalog_design_id) ?? [];
    current.push(entry);
    entriesByDesign.set(entry.catalog_design_id, current);
  }

  const pieces = designRows.flatMap((design): AlbumPiece[] => {
    const issuer = issuerById.get(design.primary_issuer_id);
    const currency = currencyById.get(design.currency_id);
    if (!issuer || !currency) return [];
    const pieceIssues = (issuesByDesign.get(design.id) ?? []).sort((a, b) => (a.year ?? 0) - (b.year ?? 0));
    const allowedIssueIds = pieceIssues.map((issue) => issue.id);
    const issueById = new Map(pieceIssues.map((issue) => [issue.id, issue]));
    const verifiedImage = (sideId: string, sideType: "obverse" | "reverse"): { url: string; kind: CatalogImageKind; year: number | null } | null => {
      const image = imageRows.find((candidate) => {
        const kind = getCatalogImageKind(candidate.id, imageEvidenceRows);
        const evidenceSideId = getCatalogImageSideId(candidate.id, imageEvidenceRows);
        const scope = getCatalogImageScope(candidate.id, imageEvidenceRows);
        const imageIssue = candidate.catalog_issue_id ? issueByIdGlobal.get(candidate.catalog_issue_id) : undefined;
        const sameDesignSideObverse = sideType === "obverse"
          && (candidate.design_side_id ?? evidenceSideId) === sideId
          && Boolean(imageIssue && isImageIssueCompatible(imageIssue, pieceIssues, "obverse"));
        if (scope === "shared_design_side") {
          if (!imageIssue || !isImageIssueCompatible(imageIssue, pieceIssues, sideType)) return false;
        }
        const effectiveIssueIds = sameDesignSideObverse && candidate.catalog_issue_id
          ? [...allowedIssueIds, candidate.catalog_issue_id]
          : allowedIssueIds;
        return isCatalogImageDisplayable(candidate, sideId, kind, effectiveIssueIds, evidenceSideId, scope);
      });
      if (!image?.storage_uri) return null;
      const kind = getCatalogImageKind(image.id, imageEvidenceRows);
      const scope = getCatalogImageScope(image.id, imageEvidenceRows);
      const year = scope === "shared_design_side" ? null : image.catalog_issue_id ? issueById.get(image.catalog_issue_id)?.year ?? null : null;
      return kind ? { url: image.storage_uri, kind, year } : null;
    };
    const obverseImage = verifiedImage(design.obverse_side_id, "obverse");
    const reverseImage = verifiedImage(design.reverse_side_id, "reverse");
    return [{
      design,
      issuer,
      currency,
      issues: pieceIssues,
      entries: entriesByDesign.get(design.id) ?? [],
      images: {
        obverse: obverseImage?.url ?? null,
        reverse: reverseImage?.url ?? null,
      },
      imageKinds: {
        obverse: obverseImage?.kind ?? null,
        reverse: reverseImage?.kind ?? null,
      },
      imageYears: {
        obverse: obverseImage?.year ?? null,
        reverse: reverseImage?.year ?? null,
      },
    }];
  });
  return { pieces: sortAlbumPieces(pieces), issuers: [...issuerRows].sort((a, b) => a.name.localeCompare(b.name, "es")), currencies: [...currencyRows].sort((a, b) => a.name.localeCompare(b.name, "es")) };
}

function faceValue(piece: AlbumPiece): number {
  const values = piece.issues
    .filter((issue) => issue.face_value_numerator !== null && issue.face_value_denominator)
    .map((issue) => (issue.face_value_numerator as number) / (issue.face_value_denominator as number));
  return values.length ? Math.min(...values) : Number.POSITIVE_INFINITY;
}

function firstIssueYear(piece: AlbumPiece): number {
  const years = piece.issues.map((issue) => issue.year).filter((year): year is number => year !== null);
  return years.length ? Math.min(...years) : Number.POSITIVE_INFINITY;
}

function comparePieces(a: AlbumPiece, b: AlbumPiece): number {
  return a.currency.name.localeCompare(b.currency.name, "es")
    || faceValue(a) - faceValue(b)
    || firstIssueYear(a) - firstIssueYear(b)
    || a.issuer.name.localeCompare(b.issuer.name, "es")
    || (a.design.description ?? "").localeCompare(b.design.description ?? "", "es");
}

export function sortAlbumPieces(pieces: AlbumPiece[]): AlbumPiece[] {
  return [...pieces].sort(comparePieces);
}

export function filterAlbumPieces(pieces: AlbumPiece[], filters: AlbumFilters): AlbumPiece[] {
  const query = filters.query.trim().toLocaleLowerCase("es");
  return pieces.filter((piece) => {
    if (filters.issuerId && piece.issuer.id !== filters.issuerId) return false;
    if (filters.currencyId && piece.currency.id !== filters.currencyId) return false;
    if (filters.itemType !== "all" && piece.design.item_type !== filters.itemType) return false;
    if (filters.ownership === "owned" && piece.entries.length === 0) return false;
    if (filters.ownership === "missing" && piece.entries.length > 0) return false;
    if (!query) return true;
    const searchable = [
      piece.issuer.name,
      piece.currency.name,
      piece.currency.iso4217_code ?? "",
      piece.design.description ?? "",
      ...getPieceFaceValues(piece),
    ].join(" ").toLocaleLowerCase("es");
    return searchable.includes(query);
  });
}

export function getPieceFaceValues(piece: AlbumPiece): string[] {
  return [...new Set(piece.issues.map((issue) => issue.face_value_original.trim()).filter(Boolean))];
}

export function calculateProgress(pieces: AlbumPiece[]) {
  const progress = new Map<string, { issuer: string; currency: string; total: number; owned: number }>();
  for (const piece of pieces) {
    const key = `${piece.issuer.id}:${piece.currency.id}`;
    const current = progress.get(key) ?? { issuer: piece.issuer.name, currency: piece.currency.name, total: 0, owned: 0 };
    current.total += 1;
    if (piece.entries.length > 0) current.owned += 1;
    progress.set(key, current);
  }
  return [...progress.values()].sort((a, b) => a.issuer.localeCompare(b.issuer, "es") || a.currency.localeCompare(b.currency, "es"));
}

export async function createCollectionEntry(input: {
  designId: string;
  quantity: number;
  specificYear: number | null;
  conditionGrade: number | null;
  notes: string | null;
}): Promise<void> {
  const { error } = await requireClient().from("user_collection_entry").insert({
    catalog_design_id: input.designId,
    catalog_issue_id: null,
    quantity: input.quantity,
    specific_year: input.specificYear,
    condition_grade: input.conditionGrade,
    notes: input.notes,
  });
  ensureNoError(error);
}

export async function updateCollectionEntry(id: string, input: {
  quantity: number;
  specificYear: number | null;
  conditionGrade: number | null;
  notes: string | null;
}): Promise<void> {
  const { error } = await requireClient().from("user_collection_entry").update({
    catalog_issue_id: null,
    quantity: input.quantity,
    specific_year: input.specificYear,
    condition_grade: input.conditionGrade,
    notes: input.notes,
  }).eq("id", id);
  ensureNoError(error);
}

export async function deleteCollectionEntry(id: string): Promise<void> {
  const { error } = await requireClient().from("user_collection_entry").delete().eq("id", id);
  ensureNoError(error);
}
