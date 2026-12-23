import { supabase } from "../auth/supabase";
import type { Database } from "./database.types";

type DesignRow = Database["public"]["Tables"]["catalog_design"]["Row"];
type IssueRow = Database["public"]["Tables"]["catalog_issue"]["Row"];
type IssuerRow = Database["public"]["Tables"]["issuer"]["Row"];
type CurrencyRow = Database["public"]["Tables"]["currency"]["Row"];
export type CollectionEntry = Database["public"]["Tables"]["user_collection_entry"]["Row"];

export type AlbumPiece = {
  design: DesignRow;
  issuer: Pick<IssuerRow, "id" | "name">;
  currency: Pick<CurrencyRow, "id" | "name" | "symbol" | "iso4217_code">;
  issues: IssueRow[];
  entries: CollectionEntry[];
};

export type AlbumFilters = {
  issuerId: string;
  itemType: "all" | "coin" | "banknote";
  ownership: "all" | "owned" | "missing";
  query: string;
};

export type AlbumPreferences = {
  issuerId: string;
  itemType: "all" | "coin" | "banknote";
  ownership: "all" | "owned" | "missing";
  layout: "grid" | "list";
};

function requireClient() {
  if (!supabase) throw new Error("Supabase no está configurado.");
  return supabase;
}

function ensureNoError(error: { message: string; code?: string } | null): void {
  if (error?.code === "23505") {
    throw new Error("Ya existe una posesión para ese diseño y emisión. Edítala desde el álbum.");
  }
  if (error) throw new Error(error.message);
}

export async function loadAlbumSnapshot(): Promise<{ pieces: AlbumPiece[]; issuers: Pick<IssuerRow, "id" | "name">[] }> {
  const client = requireClient();
  const [designs, issues, issuers, currencies, entries] = await Promise.all([
    client.from("catalog_design").select("*"),
    client.from("catalog_issue").select("*"),
    client.from("issuer").select("id,name"),
    client.from("currency").select("id,name,symbol,iso4217_code"),
    client.from("user_collection_entry").select("*"),
  ]);
  ensureNoError(designs.error);
  ensureNoError(issues.error);
  ensureNoError(issuers.error);
  ensureNoError(currencies.error);
  ensureNoError(entries.error);

  const designRows = designs.data ?? [];
  const issueRows = issues.data ?? [];
  const issuerRows = issuers.data ?? [];
  const currencyRows = currencies.data ?? [];
  const entryRows = entries.data ?? [];
  const issuerById = new Map(issuerRows.map((issuer) => [issuer.id, issuer]));
  const currencyById = new Map(currencyRows.map((currency) => [currency.id, currency]));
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
    return [{
      design,
      issuer,
      currency,
      issues: (issuesByDesign.get(design.id) ?? []).sort((a, b) => (a.year ?? 0) - (b.year ?? 0)),
      entries: entriesByDesign.get(design.id) ?? [],
    }];
  });
  pieces.sort(comparePieces);
  return { pieces, issuers: [...issuerRows].sort((a, b) => a.name.localeCompare(b.name, "es")) };
}

function faceValue(piece: AlbumPiece): number {
  const values = piece.issues
    .filter((issue) => issue.face_value_numerator !== null && issue.face_value_denominator)
    .map((issue) => (issue.face_value_numerator as number) / (issue.face_value_denominator as number));
  return values.length ? Math.min(...values) : Number.POSITIVE_INFINITY;
}

function comparePieces(a: AlbumPiece, b: AlbumPiece): number {
  return a.currency.name.localeCompare(b.currency.name, "es")
    || faceValue(a) - faceValue(b)
    || a.issuer.name.localeCompare(b.issuer.name, "es")
    || (a.design.description ?? "").localeCompare(b.design.description ?? "", "es");
}

export function filterAlbumPieces(pieces: AlbumPiece[], filters: AlbumFilters): AlbumPiece[] {
  const query = filters.query.trim().toLocaleLowerCase("es");
  return pieces.filter((piece) => {
    if (filters.issuerId && piece.issuer.id !== filters.issuerId) return false;
    if (filters.itemType !== "all" && piece.design.item_type !== filters.itemType) return false;
    if (filters.ownership === "owned" && piece.entries.length === 0) return false;
    if (filters.ownership === "missing" && piece.entries.length > 0) return false;
    if (!query) return true;
    const searchable = [
      piece.issuer.name,
      piece.currency.name,
      piece.currency.iso4217_code ?? "",
      piece.design.description ?? "",
      ...piece.issues.flatMap((issue) => [issue.face_value_original, issue.year?.toString() ?? "", issue.series ?? ""]),
    ].join(" ").toLocaleLowerCase("es");
    return searchable.includes(query);
  });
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
  issueId: string | null;
  quantity: number;
  specificYear: number | null;
  conditionGrade: number | null;
  notes: string | null;
}): Promise<void> {
  const client = requireClient();
  const { data: issue, error: issueError } = input.issueId
    ? await client.from("catalog_issue").select("id,design_id").eq("id", input.issueId).maybeSingle()
    : { data: null, error: null };
  ensureNoError(issueError);
  if (input.issueId && issue?.design_id !== input.designId) throw new Error("La emisión seleccionada no pertenece a este diseño.");
  const { error } = await client.from("user_collection_entry").insert({
    catalog_design_id: input.designId,
    catalog_issue_id: input.issueId,
    quantity: input.quantity,
    specific_year: input.specificYear,
    condition_grade: input.conditionGrade,
    notes: input.notes,
  });
  ensureNoError(error);
}

export async function updateCollectionEntry(id: string, input: {
  issueId: string | null;
  quantity: number;
  specificYear: number | null;
  conditionGrade: number | null;
  notes: string | null;
}): Promise<void> {
  const client = requireClient();
  const { data: current, error: currentError } = await client.from("user_collection_entry").select("catalog_design_id").eq("id", id).single();
  ensureNoError(currentError);
  if (!current) throw new Error("No se encontró la posesión que quieres editar.");
  if (input.issueId) {
    const { data: issue, error } = await client.from("catalog_issue").select("design_id").eq("id", input.issueId).single();
    ensureNoError(error);
    if (!issue) throw new Error("No se encontró la emisión seleccionada.");
    if (issue.design_id !== current.catalog_design_id) throw new Error("La emisión seleccionada no pertenece a este diseño.");
  }
  const { error } = await client.from("user_collection_entry").update({
    catalog_issue_id: input.issueId,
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
