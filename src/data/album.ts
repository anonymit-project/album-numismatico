import { supabase } from "../auth/supabase";
import type { Database } from "./database.types";

// Solo las columnas que usa la app: el índice se descarga entero al entrar.
const DESIGN_COLUMNS = "id,item_type,currency_id,primary_issuer_id,obverse_side_id,reverse_side_id,description";
const ISSUE_COLUMNS = "id,design_id,currency_id,issuer_id,year,series,mintage,face_value_original,face_value_numerator,face_value_denominator,metal,diameter_mm";
type DesignRow = Pick<Database["public"]["Tables"]["catalog_design"]["Row"], "id" | "item_type" | "currency_id" | "primary_issuer_id" | "obverse_side_id" | "reverse_side_id" | "description">;
type IssueRow = Pick<Database["public"]["Tables"]["catalog_issue"]["Row"], "id" | "design_id" | "currency_id" | "issuer_id" | "year" | "series" | "mintage" | "face_value_original" | "face_value_numerator" | "face_value_denominator" | "metal" | "diameter_mm">;
type IssuerRow = Database["public"]["Tables"]["issuer"]["Row"];
type CurrencyRow = Database["public"]["Tables"]["currency"]["Row"];
type EvidenceRow = Database["public"]["Tables"]["catalog_evidence"]["Row"];
export type CatalogImageKind = "photograph" | "official_image" | "digital_reproduction" | "ai_recreation";
export type CollectionEntry = Database["public"]["Tables"]["user_collection_entry"]["Row"];

export type CatalogSideImage = {
  url: string;
  kind: CatalogImageKind;
  /** Año de la emisión fotografiada; null cuando la imagen vale para toda la cara compartida. */
  year: number | null;
  author: string | null;
  referenceUrl: string | null;
  license: string | null;
  attribution: string | null;
  restrictions: string | null;
};

export type AlbumSide = "obverse" | "reverse";

export type AlbumPiece = {
  design: DesignRow;
  issuer: Pick<IssuerRow, "id" | "name"> & { iso3166_1_alpha2?: string | null };
  currency: Pick<CurrencyRow, "id" | "name" | "symbol" | "iso4217_code">;
  issues: IssueRow[];
  entries: CollectionEntry[];
  images: Record<AlbumSide, CatalogSideImage | null>;
  sideDescriptions: Record<AlbumSide, string | null>;
  /** Periodo según las fechas del catálogo, para emisiones sin año propio. */
  period?: string | null;
  /** Ficha externa de la que salen los datos sin confirmar. */
  sourceUrl?: string | null;
};

export type AlbumFilters = {
  issuerId: string;
  currencyId: string;
  itemType: "all" | "coin" | "banknote";
  ownership: "all" | "owned" | "missing";
  query: string;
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
    && image.catalog_issue_id !== null
    && (imageScope === "shared_design_side" || allowedIssueIds.includes(image.catalog_issue_id))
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
  // Una cara compartida (la común del euro) vale para todos los emisores que usan ese mismo diseño.
  acrossIssuers = false,
): boolean {
  if (imageIssue.face_value_numerator === null || !imageIssue.face_value_denominator || imageIssue.face_value_denominator <= 0) return false;
  return targetIssues.some((issue) =>
    issue.currency_id === imageIssue.currency_id
    && (acrossIssuers || issue.issuer_id === imageIssue.issuer_id)
    && issue.face_value_numerator !== null
    && Boolean(issue.face_value_denominator)
    && (imageIssue.face_value_numerator as number) * (issue.face_value_denominator as number)
      === (issue.face_value_numerator as number) * (imageIssue.face_value_denominator as number)
  );
}

export function isCommonSideGenerationCompatible(imageUrl: string, sideId: string | null, sourceYear: number | null): boolean {
  const oldMapSideId = "30000000-0000-4000-8000-000000000067";
  const newMapSideId = "30000000-0000-4000-8000-000000000068";
  const isNewMapAsset = /newcommon_|-newdesign|euro-muenzen-\d+-cent-2007-data/i.test(imageUrl);
  if (sideId === oldMapSideId) return sourceYear !== null && sourceYear <= 2006 && !isNewMapAsset;
  if (sideId === newMapSideId) return sourceYear !== null && sourceYear >= 2007 && isNewMapAsset;
  return true;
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

export function requireClient() {
  if (!supabase) throw new Error("Supabase no está configurado.");
  return supabase;
}

export function ensureNoError(error: { message: string; code?: string } | null): void {
  if (error?.code === "23505") {
    throw new Error("Ya tienes registrada esta variante visual. Edita la posesión existente.");
  }
  if (error) throw new Error(error.message);
}

// Supabase recorta en silencio las respuestas a 1.000 filas: sin paginar, el catálogo
// perdería piezas al crecer sin mostrar ningún error.
const CATALOG_PAGE_SIZE = 500;

export async function fetchAllRows<Row>(
  fetchPage: (from: number, to: number) => PromiseLike<{ data: Row[] | null; error: { message: string; code?: string } | null }>,
  pageSize = CATALOG_PAGE_SIZE,
): Promise<Row[]> {
  const rows: Row[] = [];
  // La primera página va sola (casi todo cabe en ella); el resto, de cuatro en cuatro.
  for (let parallel = 1; ; parallel = 4) {
    const start = rows.length;
    const results = await Promise.all(Array.from({ length: parallel }, (_, i) => fetchPage(start + i * pageSize, start + (i + 1) * pageSize - 1)));
    for (const { data, error } of results) {
      ensureNoError(error);
      const page = data ?? [];
      rows.push(...page);
      if (page.length < pageSize) return rows;
    }
  }
}

// El índice (diseños, emisiones y posesiones) basta para portadas, progreso y búsqueda.
// Imágenes, evidencias y descripciones solo se piden para las piezas que se van a enseñar.
export type CatalogIndex = {
  designs: DesignRow[];
  issues: IssueRow[];
  issuers: AlbumPiece["issuer"][];
  currencies: Pick<CurrencyRow, "id" | "name" | "symbol" | "iso4217_code">[];
  entries: CollectionEntry[];
  /** Emisiones con foto propia: solo estas pueden ilustrar una portada. */
  imageIssueIds: ReadonlySet<string>;
};

type ImageRow = Pick<Database["public"]["Tables"]["catalog_image"]["Row"], "id" | "design_side_id" | "catalog_issue_id" | "storage_uri" | "author" | "reference_uri" | "license" | "attribution" | "restrictions" | "license_verified_on">;
type ImageEvidence = Pick<EvidenceRow, "subject_type" | "subject_id" | "field_name" | "excerpt" | "verification_status">;
export type CatalogMedia = {
  images: ImageRow[];
  evidence: ImageEvidence[];
  sides: { id: string; description: string }[];
  dates: { catalog_issue_id: string; year_from: number | null; year_to: number | null }[];
  links: { subject_id: string; uri: string | null }[];
};

export const EMPTY_MEDIA: CatalogMedia = { images: [], evidence: [], sides: [], dates: [], links: [] };

const DATABASE_PAGE_SIZE = 1000;
// Los identificadores viajan en la dirección de la consulta: en lotes para no pasarse de largo.
const ID_BATCH = 100;
const IMAGE_COLUMNS = "id,design_side_id,catalog_issue_id,storage_uri,author,reference_uri,license,attribution,restrictions,license_verified_on";

export async function loadCatalogIndex(): Promise<CatalogIndex> {
  const client = requireClient();
  const [designs, issues, issuers, currencies, entries, images] = await Promise.all([
    fetchAllRows((from, to) => client.from("catalog_design").select(DESIGN_COLUMNS).order("id").range(from, to), DATABASE_PAGE_SIZE),
    fetchAllRows((from, to) => client.from("catalog_issue").select(ISSUE_COLUMNS).order("id").range(from, to), DATABASE_PAGE_SIZE),
    fetchAllRows((from, to) => client.from("issuer").select("id,name,iso3166_1_alpha2").order("id").range(from, to), DATABASE_PAGE_SIZE),
    fetchAllRows((from, to) => client.from("currency").select("id,name,symbol,iso4217_code").order("id").range(from, to), DATABASE_PAGE_SIZE),
    fetchAllRows((from, to) => client.from("user_collection_entry").select("*").order("id").range(from, to), DATABASE_PAGE_SIZE),
    fetchAllRows((from, to) => client.from("catalog_image").select("catalog_issue_id").order("id").range(from, to), DATABASE_PAGE_SIZE),
  ]);
  const imageIssueIds = new Set(images.flatMap((image) => image.catalog_issue_id ? [image.catalog_issue_id] : []));
  return { designs, issues, issuers, currencies, entries, imageIssueIds };
}

export function inBatches<Item>(items: Item[], size = ID_BATCH): Item[][] {
  return Array.from({ length: Math.ceil(items.length / size) }, (_, index) => items.slice(index * size, (index + 1) * size));
}

/** Imágenes y descripciones de unos diseños concretos, más las caras compartidas (la común del euro). */
export async function loadCatalogMedia(index: CatalogIndex, designIds: string[]): Promise<CatalogMedia> {
  if (!designIds.length) return EMPTY_MEDIA;
  const client = requireClient();
  const wanted = new Set(designIds);
  const issueIds = index.issues.filter((issue) => wanted.has(issue.design_id)).map((issue) => issue.id);
  const sideIds = [...new Set(index.designs.filter((design) => wanted.has(design.id)).flatMap((design) => [design.obverse_side_id, design.reverse_side_id]))];
  const collect = async <Row,>(ids: string[], fetchPage: (batch: string[], from: number, to: number) => PromiseLike<{ data: Row[] | null; error: { message: string; code?: string } | null }>) =>
    (await Promise.all(inBatches(ids).map((batch) => fetchAllRows((from, to) => fetchPage(batch, from, to), DATABASE_PAGE_SIZE)))).flat();

  const [ownImages, sharedEvidence, sides, dates, links] = await Promise.all([
    collect(issueIds, (batch, from, to) => client.from("catalog_image").select(IMAGE_COLUMNS).in("catalog_issue_id", batch).order("id").range(from, to)),
    fetchAllRows((from, to) => client.from("catalog_evidence").select("subject_id").eq("subject_type", "catalog_image").eq("field_name", "image_scope").eq("excerpt", "shared_design_side").order("id").range(from, to), DATABASE_PAGE_SIZE),
    collect(sideIds, (batch, from, to) => client.from("design_side").select("id,description").in("id", batch).order("id").range(from, to)),
    // Fechas y ficha de origen solo hacen falta donde no hay año ni foto que distinga la pieza.
    collect(index.issues.filter((issue) => wanted.has(issue.design_id) && issue.year === null).map((issue) => issue.id), (batch, from, to) =>
      client.from("catalog_issue_date").select("catalog_issue_id,year_from,year_to").in("catalog_issue_id", batch).order("id").range(from, to)),
    collect(designIds.filter((id) => !index.issues.some((issue) => issue.design_id === id && index.imageIssueIds.has(issue.id))), (batch, from, to) =>
      client.from("external_identifier").select("subject_id,uri").eq("subject_type", "catalog_design").in("subject_id", batch).order("id").range(from, to)),
  ]);
  const have = new Set(ownImages.map((image) => image.id));
  const sharedIds = [...new Set(sharedEvidence.map((row) => row.subject_id))].filter((id) => !have.has(id));
  const sharedImages = await collect(sharedIds, (batch, from, to) => client.from("catalog_image").select(IMAGE_COLUMNS).in("id", batch).order("id").range(from, to));
  const images = [...ownImages, ...sharedImages].sort((a, b) => a.id.localeCompare(b.id));
  const evidence = await collect(images.map((image) => image.id), (batch, from, to) =>
    client.from("catalog_evidence").select("subject_type,subject_id,field_name,excerpt,verification_status").eq("subject_type", "catalog_image").in("subject_id", batch).order("id").range(from, to));
  return { images, evidence, sides, dates, links };
}

export function buildAlbumPieces(index: CatalogIndex, media: CatalogMedia = EMPTY_MEDIA): AlbumPiece[] {
  const sideDescriptionById = new Map(media.sides.map((side) => [side.id, side.description]));
  const issuerById = new Map(index.issuers.map((issuer) => [issuer.id, issuer]));
  const currencyById = new Map(index.currencies.map((currency) => [currency.id, currency]));
  const issueByIdGlobal = new Map(index.issues.map((issue) => [issue.id, issue]));
  const evidenceByImage = new Map<string, ImageEvidence[]>();
  for (const evidence of media.evidence) {
    const current = evidenceByImage.get(evidence.subject_id) ?? [];
    current.push(evidence);
    evidenceByImage.set(evidence.subject_id, current);
  }
  const imagesBySide = new Map<string, { image: ImageRow; kind: CatalogImageKind | null; scope: CatalogImageScope; evidenceSideId: string | null }[]>();
  for (const image of media.images) {
    const evidence = evidenceByImage.get(image.id) ?? [];
    const evidenceSideId = getCatalogImageSideId(image.id, evidence);
    const sideId = image.design_side_id ?? evidenceSideId;
    if (!sideId) continue;
    const current = imagesBySide.get(sideId) ?? [];
    current.push({ image, kind: getCatalogImageKind(image.id, evidence), scope: getCatalogImageScope(image.id, evidence), evidenceSideId });
    imagesBySide.set(sideId, current);
  }
  const issuesByDesign = new Map<string, IssueRow[]>();
  for (const issue of index.issues) {
    const current = issuesByDesign.get(issue.design_id) ?? [];
    current.push(issue);
    issuesByDesign.set(issue.design_id, current);
  }
  const entriesByDesign = new Map<string, CollectionEntry[]>();
  for (const entry of index.entries) {
    const current = entriesByDesign.get(entry.catalog_design_id) ?? [];
    current.push(entry);
    entriesByDesign.set(entry.catalog_design_id, current);
  }

  const datesByIssue = new Map<string, number[]>();
  for (const date of media.dates) {
    const years = [date.year_from, date.year_to].filter((year): year is number => year !== null);
    datesByIssue.set(date.catalog_issue_id, [...(datesByIssue.get(date.catalog_issue_id) ?? []), ...years]);
  }
  const linkByDesign = new Map(media.links.map((link) => [link.subject_id, link.uri]));

  const pieces = index.designs.flatMap((design): AlbumPiece[] => {
    const issuer = issuerById.get(design.primary_issuer_id);
    const currency = currencyById.get(design.currency_id);
    if (!issuer || !currency) return [];
    const pieceIssues = (issuesByDesign.get(design.id) ?? []).sort((a, b) => (a.year ?? 0) - (b.year ?? 0));
    const allowedIssueIds = pieceIssues.map((issue) => issue.id);
    const verifiedImage = (sideId: string): CatalogSideImage | null => {
      const match = (imagesBySide.get(sideId) ?? []).find(({ image, kind, scope, evidenceSideId }) => {
        const imageIssue = image.catalog_issue_id ? issueByIdGlobal.get(image.catalog_issue_id) : undefined;
        if (!imageIssue || !isImageIssueCompatible(imageIssue, pieceIssues, scope === "shared_design_side")) return false;
        if (!isCommonSideGenerationCompatible(image.storage_uri ?? "", evidenceSideId, imageIssue.year)) return false;
        return isCatalogImageDisplayable(image, sideId, kind, allowedIssueIds, evidenceSideId, scope);
      });
      if (!match?.image.storage_uri || !match.kind) return null;
      const { image, kind, scope } = match;
      const year = scope === "shared_design_side" || !image.catalog_issue_id ? null : issueByIdGlobal.get(image.catalog_issue_id)?.year ?? null;
      return {
        url: match.image.storage_uri,
        kind,
        year,
        author: image.author,
        referenceUrl: image.reference_uri,
        license: image.license,
        attribution: image.attribution,
        restrictions: image.restrictions,
      };
    };
    return [{
      design,
      issuer,
      currency,
      issues: pieceIssues,
      period: yearSpan(pieceIssues.flatMap((issue) => datesByIssue.get(issue.id) ?? [])),
      sourceUrl: linkByDesign.get(design.id) ?? null,
      entries: entriesByDesign.get(design.id) ?? [],
      images: { obverse: verifiedImage(design.obverse_side_id), reverse: verifiedImage(design.reverse_side_id) },
      sideDescriptions: {
        obverse: sideDescriptionById.get(design.obverse_side_id) ?? null,
        reverse: sideDescriptionById.get(design.reverse_side_id) ?? null,
      },
    }];
  });
  return sortAlbumPieces(mergeSameFacePieces(pieces));
}

// D-051: el álbum tiene una casilla por cara distintiva, no por emisión ni generación de diseño.
// Las caras comunes del euro (globo y mapas) no distinguen piezas.
const COMMON_SIDE_IDS = new Set(["037", "067", "068"].map((n) => `30000000-0000-4000-8000-000000000${n}`));
export function albumFaceKey(piece: AlbumPiece): string {
  const { design } = piece;
  const faces = [design.obverse_side_id, design.reverse_side_id]
    .filter((id) => !COMMON_SIDE_IDS.has(id));
  return [design.item_type, design.primary_issuer_id, design.currency_id, faceValue(piece), ...faces].join("|");
}

// Las posesiones de todos los diseños agrupados se conservan en la casilla resultante.
export function mergeSameFacePieces(pieces: AlbumPiece[]): AlbumPiece[] {
  const groups = new Map<string, AlbumPiece[]>();
  for (const piece of pieces) {
    const key = albumFaceKey(piece);
    groups.set(key, [...(groups.get(key) ?? []), piece]);
  }
  return [...groups.values()].map((group) => {
    // La generación más reciente representa la casilla; las anteriores solo rellenan imágenes que falten.
    const [latest, ...older] = [...group].sort((a, b) => firstIssueYear(b) - firstIssueYear(a)) as [AlbumPiece, ...AlbumPiece[]];
    if (older.length === 0) return latest;
    const image = (side: AlbumSide) => [latest, ...older].map((piece) => piece.images[side]).find(Boolean) ?? null;
    return {
      ...latest,
      design: { ...latest.design, description: latest.design.description ? `${latest.design.description.split(",")[0]!.replace(/\.$/, "")}.` : null },
      issues: group.flatMap((piece) => piece.issues).sort((a, b) => (a.year ?? 0) - (b.year ?? 0)),
      entries: group.flatMap((piece) => piece.entries),
      images: { obverse: image("obverse"), reverse: image("reverse") },
    };
  });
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

// El catálogo aún no rellena un tipo de emisión: las series ordinarias se nombran por su fecha de cuño
// y las conmemorativas por su motivo. Sustituir por catalog_issue.issue_type cuando tenga datos.
export function isCommemorative(piece: AlbumPiece): boolean {
  return piece.issues.some((issue) => Boolean(issue.series?.trim()) && !/^(Acuñación con fecha de cuño|Emisión ordinaria)/i.test(issue.series as string));
}

export function groupAlbumPieces(pieces: AlbumPiece[]): { title: string; pieces: AlbumPiece[] }[] {
  return [
    { title: "Circulación ordinaria", pieces: pieces.filter((piece) => !isCommemorative(piece)) },
    { title: "Conmemorativas", pieces: pieces.filter(isCommemorative) },
  ].filter((group) => group.pieces.length > 0);
}

function yearSpan(years: number[]): string | null {
  if (!years.length) return null;
  const first = Math.min(...years);
  const last = Math.max(...years);
  return first === last ? String(first) : `${first}–${last}`;
}

export function getIssuePeriod(piece: AlbumPiece): string | null {
  return yearSpan(piece.issues.map((issue) => issue.year).filter((year): year is number => year !== null)) ?? piece.period ?? null;
}

/**
 * Lo que distingue a una pieza sin foto de otras del mismo valor: el nombre del diseño sin el valor
 * ni la marca «sin confirmar». Null si el catálogo no trae más que el valor.
 */
export function pieceName(description: string | null): string | null {
  const text = (description ?? "").replace(/\s*\(sin confirmar\)\s*$/i, "").trim();
  if (!/^[\d.,/½¼¾]+\s/.test(text)) return text || null;
  const from = text.search(/["“«(]|\s[-–—]\s|,\s/);
  if (from < 0) return null;
  return text.slice(from).replace(/^[\s\-–—,]+/, "").replace(/["“”«»]/g, "").replace(/\s[-–—]\s/g, " · ").replace(/^\((.*)\)$/, "$1").trim() || null;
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

export type AlbumCover = { key: string; issuer: string; currency: string; total: number; owned: number; image: CatalogSideImage | null; itemTypes: DesignRow["item_type"][]; coverType: DesignRow["item_type"] };

export function albumKey(piece: AlbumPiece): string {
  return `${piece.issuer.id}:${piece.currency.id}`;
}

/** Cuánto se aleja un valor de la unidad que da nombre a la moneda (1 € = 0; 50 céntimos y 2 € empatan). */
export function unitDistance(value: number): number {
  return value > 0 ? Math.abs(Math.log(value)) : Number.POSITIVE_INFINITY;
}

/** Valor de una denominación escrita a mano («50 céntimos» = 0,5). */
export function writtenValue(denomination: string): number {
  const amount = Number.parseFloat(denomination.replace(/\.(?=\d{3})/g, "").replace(",", "."));
  return /c[eé]nt|centavo|\bcents?\b/i.test(denomination) ? amount / 100 : amount;
}

/**
 * Orden de preferencia para ilustrar la portada. Primero las que tienes: la de valor 1 o, si no la
 * tienes, la de mayor valor. Si no tienes ninguna, la de valor 1 o la más cercana.
 * A igualdad, moneda antes que billete y la más reciente.
 */
export function coverCandidates(group: AlbumPiece[]): AlbumPiece[] {
  const rank = (piece: AlbumPiece) => {
    const value = faceValue(piece);
    return [
      ...(piece.entries.length ? [0, value === 1 ? 0 : 1, Number.isFinite(value) ? -value : 0] : [1, unitDistance(value), 0]),
      piece.design.item_type === "coin" ? 0 : 1,
      -Math.max(0, ...piece.issues.map((issue) => issue.year ?? 0)),
    ];
  };
  return group.map((piece) => ({ piece, key: rank(piece) }))
    .sort((a, b) => { const i = a.key.findIndex((value, index) => value !== b.key[index]); return i < 0 ? 0 : a.key[i]! < b.key[i]! ? -1 : 1; })
    .map(({ piece }) => piece);
}

/** Un álbum por emisor y moneda. */
export function listAlbums(pieces: AlbumPiece[]): AlbumCover[] {
  const groups = new Map<string, AlbumPiece[]>();
  for (const piece of pieces) groups.set(albumKey(piece), [...(groups.get(albumKey(piece)) ?? []), piece]);
  return [...groups].map(([key, group]) => {
    const ranked = coverCandidates(group);
    const pictured = ranked.find((piece) => piece.images.obverse) ?? ranked.find((piece) => piece.images.reverse);
    // Sin imagen, la portada toma la forma de lo que más abunda en el álbum.
    const notes = group.filter((piece) => piece.design.item_type === "banknote").length;
    return {
    key,
    issuer: group[0]!.issuer.name,
    currency: group[0]!.currency.name,
    total: group.length,
    owned: group.filter((piece) => piece.entries.length > 0).length,
    itemTypes: [...new Set(group.map((piece) => piece.design.item_type))],
    image: pictured?.images.obverse ?? pictured?.images.reverse ?? null,
    coverType: pictured?.design.item_type ?? (notes * 2 > group.length ? "banknote" as const : "coin" as const),
  }; }).sort((a, b) => Number(b.owned > 0) - Number(a.owned > 0) || a.issuer.localeCompare(b.issuer, "es") || a.currency.localeCompare(b.currency, "es"));
}

export type AlbumMode = "all" | "owned" | "missing" | "repeated";

export function matchesMode(piece: AlbumPiece, mode: AlbumMode): boolean {
  if (mode === "owned") return piece.entries.length > 0;
  if (mode === "missing") return piece.entries.length === 0;
  if (mode === "repeated") return piece.entries.reduce((sum, entry) => sum + entry.quantity, 0) > 1;
  return true;
}

export type AlbumPage = { title: string; slots: { piece: AlbumPiece; number: number }[] };

/** Numera cada hueco dentro de su álbum y reparte los grupos en hojas, sin mezclar grupos en una hoja. */
export function paginateAlbum(pieces: AlbumPiece[], mode: AlbumMode, size: number): AlbumPage[] {
  let number = 0;
  const kinds = ([["coin", "Monedas"], ["banknote", "Billetes"]] as const)
    .map(([itemType, title]) => ({ title, pieces: pieces.filter((piece) => (piece.design.item_type === "banknote") === (itemType === "banknote")) }))
    .filter((kind) => kind.pieces.length > 0);
  // Primero todas las monedas y después los billetes: una hoja nunca los mezcla.
  return kinds.flatMap((kind) => groupAlbumPieces(kind.pieces).flatMap((group) => {
    const title = kinds.length === 1 ? group.title : group.title === "Conmemorativas" ? `${kind.title} conmemorativos`.replace("Monedas conmemorativos", "Monedas conmemorativas") : kind.title;
    const slots = group.pieces.map((piece) => ({ piece, number: ++number })).filter((slot) => matchesMode(slot.piece, mode));
    return Array.from({ length: Math.ceil(slots.length / size) }, (_, index) => ({ title, slots: slots.slice(index * size, (index + 1) * size) }));
  }));
}

export async function createCollectionEntry(input: {
  designId: string;
  quantity: number;
  specificYear: number | null;
  conditionGrade: number | null;
  notes: string | null;
}): Promise<CollectionEntry> {
  const { data, error } = await requireClient().from("user_collection_entry").insert({
    catalog_design_id: input.designId,
    catalog_issue_id: null,
    quantity: input.quantity,
    specific_year: input.specificYear,
    condition_grade: input.conditionGrade,
    notes: input.notes,
  }).select("*").single();
  ensureNoError(error);
  return data!;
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
