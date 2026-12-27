import { deleteCollectionEntry, ensureNoError, fetchAllRows, requireClient } from "./album";
import type { AlbumFilters, AlbumSide } from "./album";
import type { Database } from "./database.types";

export type OwnPiece = Database["public"]["Tables"]["user_own_piece"]["Row"];
export type UserPhoto = Database["public"]["Tables"]["user_photo"]["Row"] & { url: string | null };
export type OwnPieceValues = Omit<OwnPiece, "id" | "owner_id" | "created_at">;
/** Fotos elegidas en un formulario: un fichero sustituye la foto y `null` la quita. */
export type PhotoChanges = Partial<Record<AlbumSide, File | null>>;
export type PhotoSubject = { own_piece_id: string } | { entry_id: string };

export const BUCKET = "user-photos";
const MAX_SIDE_PX = 1600;
const SIGNED_URL_SECONDS = 60 * 60;

export function fitWithin(width: number, height: number, max = MAX_SIDE_PX): { width: number; height: number } {
  const scale = Math.min(1, max / Math.max(width, height));
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

/** Vuelve a codificar la foto antes de subirla: así no salen del móvil ni la ubicación ni otros metadatos. */
export async function preparePhoto(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" }).catch(() => {
    throw new Error("No se puede leer esa imagen. Usa una foto JPEG o PNG.");
  });
  const canvas = document.createElement("canvas");
  Object.assign(canvas, fitWithin(bitmap.width, bitmap.height));
  const context = canvas.getContext("2d")!;
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) => canvas.toBlob(
    (blob) => blob ? resolve(blob) : reject(new Error("No se pudo preparar la foto.")),
    "image/jpeg",
    0.88,
  ));
}

// La app puede publicarse antes de aplicar la migración: sin las tablas, la función queda oculta.
export function isMissingTable(error: { code?: string } | null): boolean {
  return error?.code === "PGRST205" || error?.code === "42P01";
}

export async function loadOwnCollection(): Promise<{ available: boolean; pieces: OwnPiece[]; photos: UserPhoto[] }> {
  const client = requireClient();
  const probe = await client.from("user_photo").select("id").limit(1);
  if (isMissingTable(probe.error)) return { available: false, pieces: [], photos: [] };
  ensureNoError(probe.error);
  const [pieces, rows] = await Promise.all([
    fetchAllRows((from, to) => client.from("user_own_piece").select("*").order("created_at").order("id").range(from, to)),
    fetchAllRows((from, to) => client.from("user_photo").select("*").order("id").range(from, to)),
  ]);
  const urls = new Map<string, string>();
  for (let start = 0; start < rows.length; start += 500) {
    const { data, error } = await client.storage.from(BUCKET).createSignedUrls(rows.slice(start, start + 500).map((row) => row.storage_path), SIGNED_URL_SECONDS);
    ensureNoError(error);
    for (const item of data ?? []) if (item.path && item.signedUrl) urls.set(item.path, item.signedUrl);
  }
  return { available: true, pieces, photos: rows.map((row) => ({ ...row, url: urls.get(row.storage_path) ?? null })) };
}

async function removeObjects(paths: string[]): Promise<void> {
  if (!paths.length) return;
  const { error } = await requireClient().storage.from(BUCKET).remove(paths);
  ensureNoError(error);
}

export async function savePhotos(ownerId: string, subject: PhotoSubject, changes: PhotoChanges, current: UserPhoto[]): Promise<void> {
  const client = requireClient();
  for (const side of ["obverse", "reverse"] as const) {
    const change = changes[side];
    if (change === undefined) continue;
    const previous = current.find((photo) => photo.side === side);
    if (change === null) {
      if (!previous) continue;
      await removeObjects([previous.storage_path]);
      ensureNoError((await client.from("user_photo").delete().eq("id", previous.id)).error);
      continue;
    }
    const blob = await preparePhoto(change);
    const path = `${ownerId}/${crypto.randomUUID()}.jpg`;
    ensureNoError((await client.storage.from(BUCKET).upload(path, blob, { contentType: "image/jpeg" })).error);
    const { error } = await client.from("user_photo").upsert(
      { ...subject, side, storage_path: path },
      { onConflict: "own_piece_id" in subject ? "own_piece_id,side" : "entry_id,side" },
    );
    if (error) {
      await removeObjects([path]);
      ensureNoError(error);
    }
    if (previous) await removeObjects([previous.storage_path]);
  }
}

/** Borra los ficheros antes que la posesión: las filas caen en cascada, los ficheros no. */
export async function deleteEntryWithPhotos(entryId: string): Promise<void> {
  const { data, error } = await requireClient().from("user_photo").select("storage_path").eq("entry_id", entryId);
  if (!isMissingTable(error)) ensureNoError(error);
  await removeObjects((data ?? []).map((photo) => photo.storage_path));
  await deleteCollectionEntry(entryId);
}

export async function createOwnPiece(values: OwnPieceValues): Promise<string> {
  const { data, error } = await requireClient().from("user_own_piece").insert(values).select("id").single();
  ensureNoError(error);
  return data!.id;
}

export async function updateOwnPiece(id: string, values: OwnPieceValues): Promise<void> {
  ensureNoError((await requireClient().from("user_own_piece").update(values).eq("id", id)).error);
}

export async function deleteOwnPiece(id: string, photos: UserPhoto[]): Promise<void> {
  await removeObjects(photos.map((photo) => photo.storage_path));
  ensureNoError((await requireClient().from("user_own_piece").delete().eq("id", id)).error);
}

export function filterOwnPieces(pieces: OwnPiece[], filters: AlbumFilters, issuerName: string | null): OwnPiece[] {
  // Una pieza propia ya se tiene y no está asociada a ninguna moneda del catálogo.
  if (filters.ownership === "missing" || filters.currencyId) return [];
  const query = filters.query.trim().toLocaleLowerCase("es");
  return pieces.filter((piece) =>
    (!filters.issuerId || piece.country_name.trim().toLocaleLowerCase("es") === issuerName?.toLocaleLowerCase("es"))
    && (filters.itemType === "all" || piece.item_type === filters.itemType)
    && (!query || `${piece.country_name} ${piece.denomination} ${piece.year ?? ""} ${piece.notes ?? ""}`.toLocaleLowerCase("es").includes(query)));
}
