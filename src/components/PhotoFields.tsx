import { useEffect, useMemo } from "react";
import type { AlbumSide } from "../data/album";
import type { PhotoChanges, UserPhoto } from "../data/ownPieces";
import { SIDE_LABELS } from "./ItemArtwork";

type Props = { photos: UserPhoto[]; changes: PhotoChanges; onChange: (changes: PhotoChanges) => void };

function PhotoField({ side, photo, change, onChange }: { side: AlbumSide; photo: UserPhoto | undefined; change: File | null | undefined; onChange: (value: File | null | undefined) => void }) {
  const preview = useMemo(() => change ? URL.createObjectURL(change) : null, [change]);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);
  const shown = change === undefined ? photo?.url : preview;
  const label = SIDE_LABELS[side];
  return (
    <div className="photo-field">
      <span>{label}</span>
      {shown ? <img src={shown} alt={`Tu foto del ${label.toLowerCase()}`} /> : <div className="photo-field-empty">Sin foto</div>}
      <label className="photo-field-pick">
        {shown ? "Cambiar foto" : "Elegir foto"}
        <input type="file" accept="image/*" aria-label={`Foto del ${label.toLowerCase()}`} onChange={(event) => { const file = event.target.files?.[0]; if (file) onChange(file); event.target.value = ""; }} />
      </label>
      {shown ? <button type="button" className="text-button" onClick={() => onChange(photo ? null : undefined)}>Quitar</button> : null}
    </div>
  );
}

export function PhotoFields({ photos, changes, onChange }: Props) {
  return (
    <fieldset className="photo-fields">
      <legend>Tus fotos (privadas)</legend>
      {(["obverse", "reverse"] as const).map((side) => (
        <PhotoField
          key={side}
          side={side}
          photo={photos.find((photo) => photo.side === side)}
          change={changes[side]}
          onChange={(value) => {
            const next = { ...changes, [side]: value };
            if (value === undefined) delete next[side];
            onChange(next);
          }}
        />
      ))}
    </fieldset>
  );
}
