import { useState } from "react";
import type { ReactNode } from "react";
import { getCoinFraming, getImageCrop } from "../data/imageFraming";
import type { ImageCrop } from "../data/imageFraming";
import type { AlbumSide, CatalogImageKind, CatalogSideImage } from "../data/album";

export type DisplayImage = Omit<CatalogSideImage, "kind"> & { kind: CatalogImageKind | "own_photo" };

export function ownPhotoImage(url: string): DisplayImage {
  return { url, kind: "own_photo", year: null, author: null, referenceUrl: null, license: null, attribution: null, restrictions: null };
}

export const IMAGE_KIND_LABELS: Record<DisplayImage["kind"], string> = {
  own_photo: "Tu foto",
  photograph: "Fotografía",
  official_image: "Imagen oficial",
  digital_reproduction: "Reproducción digital",
  ai_recreation: "Recreación IA",
};

export const SIDE_LABELS: Record<AlbumSide, string> = { obverse: "Anverso", reverse: "Reverso" };

type SideArtworkProps = {
  side: AlbumSide;
  image: DisplayImage | null;
  itemType: "coin" | "banknote";
  denomination: string;
  onResolution?: (shortestSidePx: number) => void;
};

export function SideArtwork({ side, image, itemType, denomination, onResolution }: SideArtworkProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const label = SIDE_LABELS[side];
  // Cada billete se enmarca con sus proporciones: los hay verticales (Suiza) y recortarlos los desfigura.
  const [shape, setShape] = useState<{ url: string; ratio: number } | null>(null);
  if (!image || failedUrl === image.url) {
    return (
      <div className={`artwork-side-pending-art ${itemType === "banknote" ? "is-banknote" : "is-coin"}`}>
        <span>{image ? `${label}: la imagen no se ha podido cargar` : `${label} pendiente`}</span>
      </div>
    );
  }
  const crop = getImageCrop(image.url);
  const framing = !crop && itemType === "coin" ? getCoinFraming(image.url) : null;
  // Proporción de lo que se enseña: la del fichero entero o la del recorte.
  const shown = shape?.url === image.url ? shape.ratio : null;
  const ratio = itemType === "banknote" ? shown : null;
  return (
    <div
      className={`artwork-image-frame ${image.kind === "own_photo" ? "is-own-photo" : ""} ${ratio === null ? "" : ratio < 1 ? "is-portrait" : ratio < 1.85 ? "is-tall" : "is-wide"}`}
      style={ratio === null ? undefined : { aspectRatio: ratio }}
    >
      <Crop crop={crop} ratio={shown} slot={itemType === "banknote" ? 1.85 : 1}>
      <img
        src={image.url}
        style={crop ? { width: `${100 / crop.w}%`, height: `${100 / crop.h}%`, left: `${-100 * crop.x / crop.w}%`, top: `${-100 * crop.y / crop.h}%`, objectFit: "fill", visibility: shown === null ? "hidden" : undefined } : framing ?? undefined}
        alt={`${label} de ${denomination}`}
        loading="lazy"
        decoding="async"
        onError={() => setFailedUrl(image.url)}
        onLoad={(event) => {
          const { naturalWidth: width, naturalHeight: height } = event.currentTarget;
          if (width && height) setShape({ url: image.url, ratio: width * (crop?.w ?? 1) / (height * (crop?.h ?? 1)) });
          onResolution?.(Math.min(width, height));
        }}
      />
      </Crop>
    </div>
  );
}

/** Ventana sobre la cara recortada: los billetes caben enteros en el hueco; las monedas lo llenan. */
function Crop({ crop, ratio, slot, children }: { crop: ImageCrop | null; ratio: number | null; slot: number; children: ReactNode }) {
  if (!crop) return children;
  const wide = ratio !== null && ratio >= slot;
  const fill = ratio === null || (slot > 1 ? wide : ratio >= 1 && ratio < slot) ? "is-by-width" : "is-by-height";
  return <div className={`artwork-crop ${fill}`} style={{ aspectRatio: ratio ?? slot }}>{children}</div>;
}

type ItemArtworkProps = {
  itemType: "coin" | "banknote";
  denomination: string;
  owned: boolean;
  images: Record<AlbumSide, DisplayImage | null>;
};

export function ItemArtwork({ itemType, denomination, owned, images }: ItemArtworkProps) {
  const missingSides = (["obverse", "reverse"] as const).filter((side) => !images[side]).length;
  const coverage = missingSides === 0 ? "" : missingSides === 1 ? " · falta la imagen de una cara" : " · sin imágenes todavía";
  const typeClass = itemType === "banknote" ? "is-banknote" : "is-coin";
  return (
    <div className={`piece-artwork ${typeClass} ${owned ? "artwork-owned-state" : "artwork-missing-state"}`}>
      <div className={`catalog-artwork-images ${typeClass}`}>
        {(["obverse", "reverse"] as const).map((side) => {
          const image = images[side];
          return (
            <div className="catalog-artwork-side" key={side}>
              <SideArtwork side={side} image={image} itemType={itemType} denomination={denomination} />
              {image ? <span className="artwork-image-kind">{IMAGE_KIND_LABELS[image.kind]}{image.year ? ` · ${image.year}` : ""}</span> : null}
            </div>
          );
        })}
      </div>
      <span className="artwork-caption">{owned ? "En tu colección" : "Te falta"}{coverage}</span>
    </div>
  );
}
