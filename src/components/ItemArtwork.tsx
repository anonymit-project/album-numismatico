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

export function getCatalogImageFrameClass(url: string): string {
  if (url.endsWith("/moneda1e_b_n.jpg") || url.endsWith("/moneda2e2_esp_n.jpg")) return "is-bde-wide-left";
  if (["/moneda1c_esp_n.jpg", "/moneda2c_esp_n.jpg", "/moneda5c_esp_n.jpg", "/moneda10c_esp_n.jpg", "/moneda20c_esp_n.jpg", "/moneda50c_esp_n.jpg"].some((suffix) => url.endsWith(suffix))) return "is-bde-tall-top";
  return "is-contained";
}

export function ItemArtwork({ itemType, denomination, owned, images, imageKinds, imageYears }: ItemArtworkProps) {
  const renderSide = (side: "obverse" | "reverse", label: "Anverso" | "Reverso") => {
    const url = images[side];
    const kind = imageKinds[side];
    const year = imageYears[side];
    return (
      <div className={`catalog-artwork-side ${url ? "" : "catalog-artwork-side-pending"}`}>
        {url ? (
          <>
            <div className={`artwork-image-frame ${getCatalogImageFrameClass(url)}`}>
              <img src={url} alt={`${label} de ${denomination}`} loading="lazy" />
            </div>
            <span className="artwork-image-kind">
              {kind ? IMAGE_KIND_LABELS[kind] : "Tipo sin verificar"}{year ? ` · emisión ${year}` : ""}
            </span>
          </>
        ) : (
          <div className={`artwork-side-pending-art ${itemType === "banknote" ? "is-banknote" : "is-coin"}`}>
            <span>{label} pendiente</span>
          </div>
        )}
      </div>
    );
  };

  const hasBothSides = Boolean(images.obverse && images.reverse);
  const hasAnySide = Boolean(images.obverse || images.reverse);
  return (
    <div className={`piece-artwork ${itemType === "banknote" ? "is-banknote" : ""} ${owned ? "artwork-owned-state" : "artwork-missing-state"}`}>
      <div className={`catalog-artwork-images ${itemType === "banknote" ? "is-banknote" : "is-coin"}`}>
        {renderSide("obverse", "Anverso")}
        {renderSide("reverse", "Reverso")}
      </div>
      <span className="artwork-caption">
        {hasBothSides
          ? (owned ? "En tu colección · imágenes de catálogo" : "Pendiente · ambas caras documentadas")
          : hasAnySide
            ? (owned ? "En tu colección · falta documentar una cara" : "Pendiente · falta documentar una cara")
            : (owned ? "En tu colección · imágenes pendientes" : "Pendiente · imágenes no localizadas")}
      </span>
    </div>
  );
}
