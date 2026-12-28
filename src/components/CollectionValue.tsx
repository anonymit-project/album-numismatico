import { useEffect, useId, useState } from "react";
import { createPortal } from "react-dom";
import type { AlbumPiece } from "../data/album";
import type { OwnPiece } from "../data/ownPieces";
import { collectionValue, formatEuros, loadRates } from "../data/value";
import type { Rates } from "../data/value";

/** El total de la colección, como el importe de un carrito, en la cabecera; al tocarlo, el desglose. */
export function CollectionValue({ pieces, ownPieces }: { pieces: AlbumPiece[]; ownPieces: OwnPiece[] }) {
  // `undefined` mientras llegan: no se enseña un total a medias.
  const [rates, setRates] = useState<Rates | null | undefined>(undefined);
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  const panel = useId();
  useEffect(() => {
    setSlot(document.getElementById("header-value"));
    let active = true;
    void loadRates().then((next) => { if (active) setRates(next); });
    return () => { active = false; };
  }, []);
  if (!slot || rates === undefined) return null;
  const value = collectionValue(pieces, ownPieces, rates);
  const units = (count: number) => `${count} ${count === 1 ? "pieza" : "piezas"}`;

  return createPortal(<>
    <button type="button" className="value-button" popoverTarget={panel} aria-label={`Valor de tu colección: ${formatEuros(value.total)}${value.outsideUnits ? `, ${units(value.outsideUnits)} sin sumar` : ""}. Ver desglose`}>
      <strong>{formatEuros(value.total)}</strong>
      {value.outsideUnits ? <small>{value.outsideUnits} sin sumar</small> : null}
    </button>
    <div id={panel} popover="auto" className="value-panel">
      <h2>Tu colección</h2>
      <p className="value-total">{formatEuros(value.total)}</p>
      {value.lines.length ? <ul>{value.lines.map((line) => <li key={line.code}>
        <span>{line.name}<small>{units(line.units)}{line.code === "EUR" ? "" : ` · ${line.amount.toLocaleString("es-ES")} ${line.code}`}</small></span>
        <b>{formatEuros(line.euros)}</b>
      </li>)}</ul> : <p>Todavía no hay nada que sumar.</p>}
      {value.outside.length ? <>
        <h3>No suman</h3>
        <ul className="value-outside">{value.outside.map((line) => <li key={line.label}>
          <span>{line.label}<small>{units(line.units)}{line.detail ? ` · ${line.detail}` : ""}</small></span>
        </li>)}</ul>
      </> : null}
      <p className="value-note">
        Valor facial, no de coleccionista.{" "}
        {rates ? <>Cambio del {new Date(`${rates.date}T12:00:00Z`).toLocaleDateString("es-ES")}, de <a href="https://frankfurter.dev" target="_blank" rel="noreferrer">Frankfurter</a>.</> : "No se ha podido consultar el cambio: solo suman los euros."}
      </p>
    </div>
  </>, slot);
}
