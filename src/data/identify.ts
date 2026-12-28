import type { Identification } from "../../supabase/functions/identify-piece/core";
import { requireClient } from "./album";
import { preparePhoto } from "./ownPieces";

export type { Identification };

async function toBase64(blob: Blob): Promise<string> {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let binary = "";
  for (let start = 0; start < bytes.length; start += 0x8000) binary += String.fromCharCode(...bytes.subarray(start, start + 0x8000));
  return btoa(binary);
}

/** El nombre de la lista de países si coincide, para que la pieza caiga en el álbum que ya existe. */
export function matchCountry(name: string, countries: string[]): string {
  const plain = (value: string) => value.normalize("NFD").replace(/\p{Diacritic}/gu, "").trim().toLocaleLowerCase("es");
  return countries.find((country) => plain(country) === plain(name)) ?? name.trim();
}

/** Las fotos se vuelven a codificar antes de enviarlas: no salen la ubicación ni otros metadatos. */
export async function identifyPiece(photos: Blob[]): Promise<Identification> {
  const images = await Promise.all(photos.map(async (photo) => toBase64(await preparePhoto(photo))));
  const { data, error } = await requireClient().functions.invoke<Identification>("identify-piece", { body: { images } });
  if (error || !data) {
    const response = (error as { context?: unknown } | null)?.context;
    if (response instanceof Response) {
      if (response.status === 404) throw new Error("La identificación por foto todavía no está activada.");
      const body = await response.json().catch(() => null) as { error?: string } | null;
      if (body?.error) throw new Error(body.error);
    }
    throw new Error("No se pudo conectar con la identificación por foto.");
  }
  return data;
}
