import { deleteCollectionEntry, ensureNoError, fetchAllRows, inBatches, requireClient } from "./album";
import type { AlbumSide } from "./album";
import type { Database } from "./database.types";

export type OwnPiece = Database["public"]["Tables"]["user_own_piece"]["Row"];
export type UserPhoto = Database["public"]["Tables"]["user_photo"]["Row"] & { url?: string | null };
export type OwnPieceValues = Omit<OwnPiece, "id" | "owner_id" | "created_at">;
/** Fotos elegidas en un formulario: un fichero sustituye la foto y `null` la quita. */
export type PhotoChanges = Partial<Record<AlbumSide, File | null>>;
export type PhotoSubject = { own_piece_id: string } | { entry_id: string };

export const BUCKET = "user-photos";
const MAX_SIDE_PX = 1600;
const THUMBNAIL_SIDE_PX = 400;
const SIGNED_URL_SECONDS = 60 * 60;

export function fitWithin(width: number, height: number, max = MAX_SIDE_PX): { width: number; height: number } {
  const scale = Math.min(1, max / Math.max(width, height));
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

/** Vuelve a codificar la foto antes de subirla: así no salen del móvil ni la ubicación ni otros metadatos. */
export async function preparePhoto(file: File, maxSide = MAX_SIDE_PX): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" }).catch(() => {
    throw new Error("No se puede leer esa imagen. Usa una foto JPEG o PNG.");
  });
  const canvas = document.createElement("canvas");
  Object.assign(canvas, fitWithin(bitmap.width, bitmap.height, maxSide));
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

export async function loadOwnCollection(): Promise<{ available: boolean; currencies: boolean; pieces: OwnPiece[]; photos: UserPhoto[] }> {
  const client = requireClient();
  const probe = await client.from("user_photo").select("id").limit(1);
  if (isMissingTable(probe.error)) return { available: false, currencies: false, pieces: [], photos: [] };
  ensureNoError(probe.error);
  // Igual con la columna de la moneda: sin ella, no se pregunta ni se guarda.
  const column = await client.from("user_own_piece").select("currency_code").limit(1);
  const currencies = column.error?.code !== "42703";
  if (currencies) ensureNoError(column.error);
  const [pieces, photos] = await Promise.all([
    fetchAllRows((from, to) => client.from("user_own_piece").select("*").order("created_at").order("id").range(from, to), 1000),
    fetchAllRows((from, to) => client.from("user_photo").select("*").order("id").range(from, to), 1000),
  ]);
  return { available: true, currencies, pieces, photos };
}

export function thumbnailPath(path: string): string {
  return path.replace(/\.jpg$/, ".thumb.jpg");
}

async function sign(paths: string[]): Promise<Map<string, string>> {
  const urls = new Map<string, string>();
  if (!paths.length) return urls;
  const { data, error } = await requireClient().storage.from(BUCKET).createSignedUrls(paths, SIGNED_URL_SECONDS);
  ensureNoError(error);
  for (const item of data ?? []) if (item.path && item.signedUrl && !item.error) urls.set(item.path, item.signedUrl);
  return urls;
}

/** Enlaces solo para las fotos que se van a ver; las miniaturas evitan descargar la foto entera en cada hueco. */
export async function signPhotos(paths: string[], size: "thumbnail" | "full"): Promise<Map<string, string>> {
  if (size === "full") return sign(paths);
  const thumbnails = await sign(paths.map(thumbnailPath));
  const missing = paths.filter((path) => !thumbnails.has(thumbnailPath(path)));
  const originals = await sign(missing);
  return new Map(paths.flatMap((path) => {
    const url = thumbnails.get(thumbnailPath(path)) ?? originals.get(path);
    return url ? [[path, url] as const] : [];
  }));
}

export type CountryGroup = { key: string; name: string; pieces: OwnPiece[] };

export function groupByCountry(pieces: OwnPiece[]): CountryGroup[] {
  const groups = new Map<string, CountryGroup>();
  for (const piece of pieces) {
    const name = piece.country_name.trim();
    const key = name.toLocaleLowerCase("es");
    const group = groups.get(key) ?? { key, name, pieces: [] };
    group.pieces.push(piece);
    groups.set(key, group);
  }
  return [...groups.values()]
    .map((group) => ({ ...group, pieces: [...group.pieces].sort((a, b) => a.item_type.localeCompare(b.item_type) || a.denomination.localeCompare(b.denomination, "es", { numeric: true }) || (a.year ?? 0) - (b.year ?? 0)) }))
    .sort((a, b) => a.name.localeCompare(b.name, "es"));
}

/** Nombres de todos los países, para que dos altas del mismo país caigan en el mismo álbum. */
export function countryNames(): string[] {
  const display = new Intl.DisplayNames(["es"], { type: "region", fallback: "none" });
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const names = [...letters].flatMap((first) => first === "X" || first === "Z" ? [] : [...letters].map((second) => display.of(first + second)));
  return [...new Set(names.filter((name): name is string => Boolean(name)))].sort((a, b) => a.localeCompare(b, "es"));
}

async function removeObjects(paths: string[]): Promise<void> {
  // Cada foto va con su miniatura; borrar una que no existe no es un error.
  for (const batch of inBatches(paths.flatMap((path) => [path, thumbnailPath(path)]), 500)) {
    const { error } = await requireClient().storage.from(BUCKET).remove(batch);
    ensureNoError(error);
  }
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
    const thumbnail = await preparePhoto(change, THUMBNAIL_SIDE_PX);
    const path = `${ownerId}/${crypto.randomUUID()}.jpg`;
    ensureNoError((await client.storage.from(BUCKET).upload(path, blob, { contentType: "image/jpeg" })).error);
    ensureNoError((await client.storage.from(BUCKET).upload(thumbnailPath(path), thumbnail, { contentType: "image/jpeg" })).error);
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

export function filterOwnPieces(pieces: OwnPiece[], query: string): OwnPiece[] {
  const needle = query.trim().toLocaleLowerCase("es");
  return pieces.filter((piece) => `${piece.country_name} ${piece.denomination} ${piece.year ?? ""} ${piece.notes ?? ""}`.toLocaleLowerCase("es").includes(needle));
}
