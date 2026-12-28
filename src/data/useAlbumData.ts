import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { EMPTY_MEDIA, buildAlbumPieces, loadCatalogIndex, loadCatalogMedia } from "./album";
import type { CatalogIndex, CatalogMedia, CollectionEntry } from "./album";
import { loadOwnCollection, signPhotos } from "./ownPieces";
import type { OwnPiece, UserPhoto } from "./ownPieces";

type Own = { available: boolean; currencies: boolean; pieces: OwnPiece[]; photos: UserPhoto[] };

const NO_IMAGES: ReadonlySet<string> = new Set();

function mergeById<Row>(current: Row[], next: Row[], key: (row: Row) => string): Row[] {
  const rows = new Map(current.map((row) => [key(row), row]));
  for (const row of next) rows.set(key(row), row);
  return [...rows.values()];
}

/** El índice se carga al entrar; las imágenes, según se van abriendo álbumes. */
export function useAlbumData(userId: string | undefined, onError: (message: string) => void) {
  const [index, setIndex] = useState<CatalogIndex | null>(null);
  const [media, setMedia] = useState<CatalogMedia>(EMPTY_MEDIA);
  const [own, setOwn] = useState<Own>({ available: false, currencies: false, pieces: [], photos: [] });
  const [loading, setLoading] = useState(true);
  const requested = useRef(new Set<string>());
  const report = useRef(onError);
  report.current = onError;

  const refresh = useCallback(async () => {
    const [nextIndex, nextOwn] = await Promise.all([loadCatalogIndex(), loadOwnCollection()]);
    setIndex(nextIndex);
    setOwn(nextOwn);
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([loadCatalogIndex(), loadOwnCollection()])
      .then(([nextIndex, nextOwn]) => { if (active) { setIndex(nextIndex); setOwn(nextOwn); } })
      .catch((cause: unknown) => { if (active) report.current(cause instanceof Error ? cause.message : "No se pudo cargar el álbum."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [userId]);

  const requestMedia = useCallback((designIds: string[]) => {
    if (!index) return;
    const missing = [...new Set(designIds)].filter((id) => !requested.current.has(id));
    if (!missing.length) return;
    missing.forEach((id) => requested.current.add(id));
    loadCatalogMedia(index, missing)
      .then((next) => setMedia((current) => ({
        images: mergeById(current.images, next.images, (row) => row.id).sort((a, b) => a.id.localeCompare(b.id)),
        evidence: mergeById(current.evidence, next.evidence, (row) => `${row.subject_id}:${row.field_name}:${row.excerpt}:${row.verification_status}`),
        sides: mergeById(current.sides, next.sides, (row) => row.id),
        dates: mergeById(current.dates, next.dates, (row) => `${row.catalog_issue_id}:${row.year_from}:${row.year_to}`),
        links: mergeById(current.links, next.links, (row) => row.subject_id),
      })))
      .catch((cause: unknown) => {
        missing.forEach((id) => requested.current.delete(id));
        report.current(cause instanceof Error ? cause.message : "No se pudieron cargar las imágenes.");
      });
  }, [index]);

  const pieces = useMemo(() => index ? buildAlbumPieces(index, media) : [], [index, media]);
  // Marcar o quitar una pieza cambia solo las posesiones: no hace falta volver a descargar el índice.
  const patchEntry = useCallback((id: string, entry: CollectionEntry | null) => {
    setIndex((current) => current && { ...current, entries: [...current.entries.filter((row) => row.id !== id), ...(entry ? [entry] : [])] });
  }, []);

  return { pieces, own, loading, refresh, requestMedia, patchEntry, imageIssueIds: index?.imageIssueIds ?? NO_IMAGES };
}

/** Enlaces temporales de las fotos propias visibles; se piden una vez y se reutilizan. */
export function usePhotoUrls(photos: UserPhoto[], size: "thumbnail" | "full"): (photo: UserPhoto | undefined) => string | null {
  const [urls, setUrls] = useState<ReadonlyMap<string, string>>(new Map());
  const requested = useRef(new Set<string>());
  const wanted = photos.map((photo) => photo.storage_path).join("|");

  useEffect(() => {
    const missing = wanted.split("|").filter((path) => path && !requested.current.has(path));
    if (!missing.length) return;
    missing.forEach((path) => requested.current.add(path));
    signPhotos(missing, size)
      .then((next) => setUrls((current) => new Map([...current, ...next])))
      .catch(() => missing.forEach((path) => requested.current.delete(path)));
  }, [wanted, size]);

  return (photo) => photo ? urls.get(photo.storage_path) ?? null : null;
}
