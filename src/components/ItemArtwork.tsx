type ItemArtworkProps = {
  itemType: "coin" | "banknote";
  denomination: string;
  owned: boolean;
  images: { obverse: string | null; reverse: string | null };
};

export function ItemArtwork({ itemType, denomination, owned, images }: ItemArtworkProps) {
  const available = [images.obverse, images.reverse].filter((url): url is string => Boolean(url));
  return (
    <div className={`piece-artwork ${itemType === "banknote" ? "is-banknote" : ""} ${owned ? "artwork-owned-state" : "artwork-missing-state"}`}>
      {available.length ? (
        <div className={`catalog-artwork-images ${itemType === "banknote" ? "is-banknote" : "is-coin"}`}>
          {images.obverse ? <img src={images.obverse} alt={`Anverso del diseño de ${denomination}`} loading="lazy" /> : null}
          {images.reverse ? <img src={images.reverse} alt={`Reverso del diseño de ${denomination}`} loading="lazy" /> : null}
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
