import { getPieceFaceValues, writtenValue } from "./album";
import type { AlbumPiece } from "./album";
import type { OwnPiece } from "./ownPieces";

/** Unidades de cada moneda que compra 1 €, y la fecha del dato más antiguo usado. */
export type Rates = { date: string; perEuro: Record<string, number> };

export type ValueLine = { code: string; name: string; amount: number; units: number; euros: number };
export type OutsideLine = { label: string; units: number; detail: string | null };
export type CollectionValue = { total: number; lines: ValueLine[]; outside: OutsideLine[]; outsideUnits: number };

export const PESETAS_PER_EURO = 166.386;
/** Monedas que el euro sustituyó: ya no circulan, así que no suman. */
const REPLACED_BY_EURO = new Set(["ADP", "ATS", "BEF", "CYP", "DEM", "EEK", "ESP", "FIM", "FRF", "GRD", "HRK", "IEP", "ITL", "LTL", "LUF", "LVL", "MTL", "NLG", "PTE", "SIT", "SKK", "BGN"]);
const RATE_URL = "https://api.frankfurter.dev/v2/rates?base=EUR";
const CACHE_KEY = "album:rates";
const MAX_RATE_AGE_DAYS = 31;

/** Una moneda sin cambio reciente no tiene cambio: mejor dejarla fuera que sumar un dato antiguo. */
export function parseRates(payload: unknown, today = new Date()): Rates | null {
  if (!Array.isArray(payload)) return null;
  const oldest = new Date(today.getTime() - MAX_RATE_AGE_DAYS * 86_400_000).toISOString().slice(0, 10);
  const perEuro: Record<string, number> = {};
  let date = "";
  for (const row of payload as { date?: unknown; quote?: unknown; rate?: unknown }[]) {
    if (typeof row?.quote !== "string" || typeof row.date !== "string" || typeof row.rate !== "number" || !(row.rate > 0) || row.date < oldest) continue;
    perEuro[row.quote] = row.rate;
    if (row.date > date) date = row.date;
  }
  return date ? { date, perEuro } : null;
}

/** Cambios del día; sin conexión, los últimos que se guardaron en este dispositivo. */
export async function loadRates(): Promise<Rates | null> {
  try {
    const response = await fetch(RATE_URL, { signal: AbortSignal.timeout(10_000) });
    const rates = response.ok ? parseRates(await response.json()) : null;
    if (rates) {
      try { localStorage.setItem(CACHE_KEY, JSON.stringify(rates)); } catch { /* sin almacenamiento: no pasa nada */ }
      return rates;
    }
  } catch { /* se intenta con lo guardado */ }
  try {
    const cached = JSON.parse(localStorage.getItem(CACHE_KEY) ?? "null") as Rates | null;
    return cached?.date && cached.perEuro ? cached : null;
  } catch {
    return null;
  }
}

const HUNDREDTHS = /c[eé]nt|centavo|\bcents?\b|pence|penny|peniques?|rappen|kop[eé]|paisa|öre|øre|satang|\bsen\b/i;
/** Milésimas y otras fracciones: no se adivinan. */
const OTHER_FRACTIONS = /fils|mill?[ií]m|baisa/i;
const EURO_TEXT = /^(€\s*\d[\d.,]*|\d[\d.,]*\s*(€|euros?\b|c[eé]ntimos? de euro|cents? de euro))/i;

/** La moneda elegida; sin ella, solo se reconoce lo que dice claramente que son euros. */
function ownValue({ denomination, currency_code }: OwnPiece): { code: string; amount: number } | null {
  const text = denomination.trim().replace(/(\d) (?=\d{3}(\D|$))/g, "$1");
  const code = currency_code || (EURO_TEXT.test(text) ? "EUR" : null);
  const number = /\d[\d.,]*/.exec(text)?.[0];
  if (!code || !number || OTHER_FRACTIONS.test(text)) return null;
  const amount = writtenValue(number) / (HUNDREDTHS.test(text) ? 100 : 1);
  return Number.isFinite(amount) ? { code, amount } : null;
}

const names = new Intl.DisplayNames(["es"], { type: "currency" });
export function currencyName(code: string): string {
  const name = names.of(code) ?? code;
  return name.charAt(0).toLocaleUpperCase("es") + name.slice(1);
}

const format = (value: number) => value.toLocaleString("es-ES", { maximumFractionDigits: 2 });
export const formatEuros = (value: number) => value.toLocaleString("es-ES", { style: "currency", currency: "EUR" });

/** Valor facial de todo lo que se tiene (cada unidad cuenta), al cambio de `rates`. */
export function collectionValue(pieces: AlbumPiece[], ownPieces: OwnPiece[], rates: Rates | null): CollectionValue {
  const lines = new Map<string, ValueLine>();
  const outside = new Map<string, { label: string; units: number; amount: number; detail: (amount: number) => string | null }>();

  const add = (code: string, name: string, amount: number, units: number) => {
    const rate = code === "EUR" ? 1 : rates?.perEuro[code];
    const line = lines.get(code) ?? { code, name, amount: 0, units: 0, euros: 0 };
    line.amount += amount;
    line.units += units;
    line.euros = line.amount / rate!;
    lines.set(code, line);
  };
  const leaveOut = (label: string, units: number, amount = 0, detail: (amount: number) => string | null = () => null) => {
    const line = outside.get(label) ?? { label, units: 0, amount: 0, detail };
    line.units += units;
    line.amount += amount;
    outside.set(label, line);
  };

  const count = (code: string | null, name: string, amount: number, units: number) => {
    if (code === "ESP") leaveOut("Pesetas (ya no se canjean)", units, amount, (total) => `${format(total)} ptas = ${formatEuros(total / PESETAS_PER_EURO)} al cambio fijo`);
    else if (code && REPLACED_BY_EURO.has(code)) leaveOut(`${name} (ya no circula)`, units, amount, (total) => `${format(total)} ${code}`);
    else if (code && (code === "EUR" || rates?.perEuro[code])) add(code, name, amount, units);
    else leaveOut(`${name} (sin cambio disponible)`, units, amount, (total) => `${format(total)} ${code ?? ""}`.trim());
  };

  for (const piece of pieces) {
    const units = piece.entries.reduce((sum, entry) => sum + entry.quantity, 0);
    if (!units) continue;
    const issue = piece.issues.find((item) => item.face_value_numerator !== null && item.face_value_denominator);
    if (!issue) leaveOut(`${piece.currency.name}: ${getPieceFaceValues(piece)[0] ?? "sin valor"} (sin valor facial)`, units);
    else count(piece.currency.iso4217_code, piece.currency.name, (issue.face_value_numerator! / issue.face_value_denominator!) * units, units);
  }

  for (const piece of ownPieces) {
    const value = ownValue(piece);
    if (!value) leaveOut("Añadidas a mano sin moneda o valor reconocido", piece.quantity);
    else count(value.code, value.code === "EUR" ? "Euro" : currencyName(value.code), value.amount * piece.quantity, piece.quantity);
  }

  const sorted = [...lines.values()].sort((a, b) => b.euros - a.euros);
  const left = [...outside.values()].map(({ label, units, amount, detail }) => ({ label, units, detail: detail(amount) }));
  return {
    total: sorted.reduce((sum, line) => sum + line.euros, 0),
    lines: sorted,
    outside: left,
    outsideUnits: left.reduce((sum, line) => sum + line.units, 0),
  };
}
