import { useState } from "react";
import { albumKey } from "../data/album";
import type { AlbumPiece } from "../data/album";
import { UNIONS, countryList, countryStatus, currencyName, currencyPeriod, usesNow } from "../data/world";
import type { Country, CountryCurrency, Holdings } from "../data/world";

type Filter = "all" | "mine" | "noOwn" | "shared";
const FILTERS: [Filter, string][] = [["all", "Todos"], ["mine", "Con piezas mías"], ["noOwn", "Sin moneda propia"], ["shared", "Monedas compartidas"]];
const KIND_LABEL: Record<CountryCurrency["kind"], string> = { own: "propia", union: "compartida", foreign: "de otro país", account: "solo de cuenta" };
const STATUS_LABEL = { direct: "Tienes piezas", covered: "Cubierto por una moneda común", none: "" };

type Props = {
  pieces: AlbumPiece[];
  held: Holdings;
  query: string;
  /** País que se abre ya desplegado (al venir del globo). */
  focus: string | null;
  onOpenAlbum: (key: string) => void;
};

export function CountriesView({ pieces, held, query, focus, onOpenAlbum }: Props) {
  const [filter, setFilter] = useState<Filter>("all");
  const countries = countryList();
  const needle = query.trim().toLocaleLowerCase("es");
  const matches = (country: Country) => !needle
    || `${country.name} ${country.currencies.map((currency) => `${currency.name} ${currency.code}`).join(" ")}`.toLocaleLowerCase("es").includes(needle);
  const shown = countries.filter((country) => matches(country)
    && (filter !== "mine" || countryStatus(country, held) !== "none")
    && (filter !== "noOwn" || !country.hasOwn));

  const albumsOf = (country: Country) => {
    const albums = new Map<string, { currency: string; total: number; owned: number }>();
    for (const piece of pieces) {
      if (piece.issuer.iso3166_1_alpha2 !== country.code) continue;
      const album = albums.get(albumKey(piece)) ?? { currency: piece.currency.name, total: 0, owned: 0 };
      album.total += 1;
      if (piece.entries.length) album.owned += 1;
      albums.set(albumKey(piece), album);
    }
    return [...albums];
  };

  return <>
    <div className="chip-row" role="group" aria-label="Qué países ver">
      {FILTERS.map(([value, label]) => <button key={value} type="button" className="chip" aria-pressed={filter === value} onClick={() => setFilter(value)}>{label}</button>)}
    </div>
    {filter === "shared" ? <ul className="country-list">
      {UNIONS.map((code) => ({ code, name: currencyName(code), members: countries.filter((country) => usesNow(country, code)) }))
        .filter((union) => union.members.length > 1 && (!needle || `${union.name} ${union.code} ${union.members.map((member) => member.name).join(" ")}`.toLocaleLowerCase("es").includes(needle)))
        .map((union) => <li key={union.code} className={held.unions.has(union.code) ? "is-covered" : ""}>
          <details open={union.code === "EUR"}>
            <summary><strong>{union.name}</strong><span>{union.members.length} países y territorios</span>{held.unions.has(union.code) ? <b>Tienes piezas</b> : null}</summary>
            <p>{union.members.map((member) => member.name).join(" · ")}</p>
          </details>
        </li>)}
    </ul> : <>
      <p className="country-count">{shown.length} países y territorios</p>
      <ul className="country-list">
        {shown.map((country) => {
          const status = countryStatus(country, held);
          const current = country.currencies.filter((currency) => currency.to === null);
          return <li key={country.code} className={status === "none" ? "" : `is-${status}`}>
            <details open={country.code === focus} ref={country.code === focus ? (node) => node?.scrollIntoView({ block: "center" }) : undefined}>
              <summary>
                <strong>{country.name}</strong>
                <span>{current.length ? current.map((currency) => currency.name).join(" · ") : "Sin moneda actual"}{country.hasOwn ? "" : " · sin moneda propia"}</span>
                {status === "none" ? null : <b>{STATUS_LABEL[status]}</b>}
              </summary>
              <ul className="currency-history">
                {country.currencies.map((currency) => <li key={`${currency.code}-${currency.from}`}>
                  <span>{currency.name} <small>{currency.code}</small></span>
                  <span>{currencyPeriod(currency)} · {KIND_LABEL[currency.kind]}</span>
                </li>)}
              </ul>
              {country.note ? <p>{country.note}</p> : null}
              {albumsOf(country).map(([key, album]) => <button type="button" className="chip" key={key} onClick={() => onOpenAlbum(key)}>Ver álbum: {album.currency} ({album.owned} de {album.total}) ›</button>)}
              {held.direct.has(country.code) ? <p>Piezas tuyas de este país: {held.direct.get(country.code)}</p> : null}
            </details>
          </li>;
        })}
      </ul>
      {shown.length === 0 ? <div className="empty-state"><h2>Sin resultados</h2><p>Prueba con otro país o moneda.</p></div> : null}
      <p className="country-source">Monedas y fechas según Unicode CLDR. Las monedas muy antiguas y algunos estados desaparecidos pueden no figurar.</p>
    </>}
  </>;
}
