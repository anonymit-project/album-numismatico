import type { CatalogImageKind } from "../data/album";

type ItemArtworkProps = {
  itemType: "coin" | "banknote";
  denomination: string;
  owned: boolean;
  images: { obverse: string | null; reverse: string | null };
  imageKinds: { obverse: CatalogImageKind | null; reverse: CatalogImageKind | null };
  imageYears: { obverse: number | null; reverse: number | null };
};

const IMAGE_KIND_LABELS: Record<CatalogImageKind, string> = {
  photograph: "Fotografía",
  official_image: "Imagen oficial",
  digital_reproduction: "Reproducción digital",
  ai_recreation: "Recreación IA",
};

export function ItemArtwork({ itemType, denomination, owned, images, imageKinds, imageYears }: ItemArtworkProps) {
  const available = [images.obverse, images.reverse].filter((url): url is string => Boolean(url));
  return (
    <div className={`piece-artwork ${itemType === "banknote" ? "is-banknote" : ""} ${owned ? "artwork-owned-state" : "artwork-missing-state"}`}>
      {available.length ? (
        <div className={`catalog-artwork-images ${itemType === "banknote" ? "is-banknote" : "is-coin"}`}>
          {images.obverse ? <div className="catalog-artwork-side"><img src={images.obverse} alt={`Anverso del diseño de ${denomination}`} loading="lazy" /><span className="artwork-image-kind">{imageKinds.obverse ? IMAGE_KIND_LABELS[imageKinds.obverse] : "Tipo sin verificar"}{imageYears.obverse ? ` · emisión ${imageYears.obverse}` : ""}</span></div> : null}
          {images.reverse ? <div className="catalog-artwork-side"><img src={images.reverse} alt={`Reverso del diseño de ${denomination}`} loading="lazy" /><span className="artwork-image-kind">{imageKinds.reverse ? IMAGE_KIND_LABELS[imageKinds.reverse] : "Tipo sin verificar"}{imageYears.reverse ? ` · emisión ${imageYears.reverse}` : ""}</span></div> : null}
        </div>
      ) : (
        <div className="artwork-image-pending" role="img" aria-label={`Imagen real del diseño de ${denomination} pendiente de catalogar`}>
          <span>Imagen real del diseño pendiente</span>
        </div>
      )}
      <span className="artwork-caption">
        {available.length ? (owned ? "En tu colección · imagen de catálogo" : "Pendiente · imagen de referencia") : (owned ? "En tu colección · imagen pendiente" : "Pendiente · imagen no localizada")}
      </span>
    </div>
  );
}
