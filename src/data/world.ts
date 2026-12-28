import type { AlbumPiece } from "./album";
import type { OwnPiece } from "./ownPieces";
import data from "./countries.json";

/** Monedas que comparten varios países. */
export const UNIONS = ["EUR", "XOF", "XAF", "XCD", "XPF", "XCG", "ANG"];

// Códigos históricos que el navegador nombraría como el país actual.
const HISTORIC_NAMES: Record<string, string> = {
  SU: "Unión Soviética", YU: "Yugoslavia", DD: "Alemania Oriental (RDA)", CS: "Serbia y Montenegro", YD: "Yemen del Sur",
};

/** Matices que las fechas de CLDR no cuentan. */
const NOTES: Record<string, string> = {
  AD: "La peseta andorrana fue solo una unidad de cuenta: circulaban pesetas españolas y francos franceses. Hoy emite euros con cara propia.",
};
const ACCOUNT_ONLY = new Set(["ADP"]);

export type CurrencyKind = "own" | "union" | "foreign" | "account";
export type CountryCurrency = { code: string; name: string; from: string | null; to: string | null; kind: CurrencyKind };
export type Country = { code: string; numeric: string | null; name: string; currencies: CountryCurrency[]; hasOwn: boolean; note: string | null };

// El navegador aún no tiene nombre para el florín de Curazao y San Martín.
const CURRENCY_NAMES: Record<string, string> = { XCG: "Florín caribeño" };

export function currencyName(code: string): string {
  const name = CURRENCY_NAMES[code] ?? new Intl.DisplayNames(["es"], { type: "currency" }).of(code) ?? code;
  return name.charAt(0).toLocaleUpperCase("es") + name.slice(1);
}

let cache: Country[] | null = null;

export function countryList(): Country[] {
  if (cache) return cache;
  const regions = new Intl.DisplayNames(["es"], { type: "region", fallback: "none" });
  const users = new Map<string, number>();
  for (const country of data.countries) {
    for (const code of new Set(country.currencies.map((currency) => currency[0]))) users.set(code!, (users.get(code!) ?? 0) + 1);
  }
  cache = data.countries.flatMap((country): Country[] => {
    const name = HISTORIC_NAMES[country.code] ?? regions.of(country.code);
    if (!name) return [];
    const currencies = country.currencies.map(([code, from, to]): CountryCurrency => ({
      code: code!,
      name: currencyName(code!),
      from: from ?? null,
      to: to ?? null,
      // El código ISO 4217 empieza por el del país que emite la moneda (CUP, de CU; USD, de US).
      kind: ACCOUNT_ONLY.has(code!) ? "account" : UNIONS.includes(code!) ? "union" : code!.startsWith(country.code) || users.get(code!) === 1 ? "own" : "foreign",
    })).sort((a, b) => Number(a.to !== null) - Number(b.to !== null) || Number(b.from ?? 0) - Number(a.from ?? 0));
    return [{ code: country.code, numeric: country.numeric, name, currencies, hasOwn: currencies.some((currency) => currency.kind === "own"), note: NOTES[country.code] ?? null }];
  }).sort((a, b) => a.name.localeCompare(b.name, "es"));
  return cache;
}

export const usesNow = (country: Country, currency: string) => country.currencies.some((item) => item.code === currency && item.to === null);

export type Holdings = {
  /** Piezas tuyas emitidas por cada país. */
  direct: Map<string, number>;
  /** Monedas compartidas de las que tienes alguna pieza. */
  unions: Set<string>;
};

export function holdings(pieces: AlbumPiece[], own: OwnPiece[]): Holdings {
  const direct = new Map<string, number>();
  const unions = new Set<string>();
  const add = (code: string) => direct.set(code, (direct.get(code) ?? 0) + 1);
  for (const piece of pieces) {
    if (!piece.entries.length) continue;
    if (piece.issuer.iso3166_1_alpha2) add(piece.issuer.iso3166_1_alpha2);
    const currency = piece.currency.iso4217_code;
    if (currency && UNIONS.includes(currency)) unions.add(currency);
  }
  const byName = new Map(countryList().map((country) => [country.name.toLocaleLowerCase("es"), country.code]));
  for (const piece of own) {
    const code = byName.get(piece.country_name.trim().toLocaleLowerCase("es"));
    if (code) add(code);
    if (/€|\beuros?\b/i.test(piece.denomination)) unions.add("EUR");
  }
  return { direct, unions };
}

export type CountryStatus = "direct" | "covered" | "none";

export function countryStatus(country: Country, held: Holdings): CountryStatus {
  if (held.direct.has(country.code)) return "direct";
  return [...held.unions].some((currency) => usesNow(country, currency)) ? "covered" : "none";
}

export function currencyPeriod(currency: CountryCurrency): string {
  return `${currency.from ?? "?"}–${currency.to ?? "hoy"}`;
}
