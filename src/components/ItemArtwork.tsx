import { useState } from "react";
import type { AlbumSide, CatalogImageKind, CatalogSideImage } from "../data/album";

export const IMAGE_KIND_LABELS: Record<CatalogImageKind, string> = {
  photograph: "Fotografía",
  official_image: "Imagen oficial",
  digital_reproduction: "Reproducción digital",
  ai_recreation: "Recreación IA",
};

export const SIDE_LABELS: Record<AlbumSide, string> = { obverse: "Anverso", reverse: "Reverso" };

export function getCatalogImageFrameClass(url: string): string {
  if (url.endsWith("/moneda1e_b_n.jpg") || url.endsWith("/moneda2e2_esp_n.jpg")) return "is-bde-wide-left";
  if (["/moneda1c_esp_n.jpg", "/moneda2c_esp_n.jpg", "/moneda5c_esp_n.jpg", "/moneda10c_esp_n.jpg", "/moneda20c_esp_n.jpg", "/moneda50c_esp_n.jpg"].some((suffix) => url.endsWith(suffix))) return "is-bde-tall-top";
  return "is-contained";
}

type SideArtworkProps = {
  side: AlbumSide;
  image: CatalogSideImage | null;
  itemType: "coin" | "banknote";
  denomination: string;
  onResolution?: (shortestSidePx: number) => void;
};

export function SideArtwork({ side, image, itemType, denomination, onResolution }: SideArtworkProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const label = SIDE_LABELS[side];
  if (!image || failedUrl === image.url) {
    return (
      <div className={`artwork-side-pending-art ${itemType === "banknote" ? "is-banknote" : "is-coin"}`}>
        <span>{image ? `${label}: la imagen no se ha podido cargar` : `${label} pendiente`}</span>
      </div>
    );
  }
  return (
    <div className={`artwork-image-frame ${getCatalogImageFrameClass(image.url)}`}>
      <img
        src={image.url}
        alt={`${label} de ${denomination}`}
        loading="lazy"
        decoding="async"
        onError={() => setFailedUrl(image.url)}
        onLoad={(event) => onResolution?.(Math.min(event.currentTarget.naturalWidth, event.currentTarget.naturalHeight))}
      />
    </div>
  );
}

type ItemArtworkProps = {
  itemType: "coin" | "banknote";
  denomination: string;
  owned: boolean;
  images: Record<AlbumSide, CatalogSideImage | null>;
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
