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

// Las piezas añadidas a mano no guardan la moneda: solo suman las que dicen claramente que son euros.
function ownEuros(denomination: string): number | null {
  const text = denomination.trim().replace(/^€\s*/, "").replace(/^(.*?)\s*€$/, "$1 euros");
  if (!/^\d[\d.,]*\s*(euros?|c[eé]ntimos? de euro|cents? de euro)\b/i.test(text) && !/^€\s*\d/.test(denomination.trim())) return null;
  const value = writtenValue(text);
  return Number.isFinite(value) ? value : null;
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

  for (const piece of pieces) {
    const units = piece.entries.reduce((sum, entry) => sum + entry.quantity, 0);
    if (!units) continue;
    const { iso4217_code: code, name } = piece.currency;
    const issue = piece.issues.find((item) => item.face_value_numerator !== null && item.face_value_denominator);
    const amount = issue ? (issue.face_value_numerator! / issue.face_value_denominator!) * units : null;
    if (amount === null) leaveOut(`${name}: ${getPieceFaceValues(piece)[0] ?? "sin valor"} (sin valor facial)`, units);
    else if (code === "ESP") leaveOut("Pesetas (ya no se canjean)", units, amount, (total) => `${format(total)} ptas = ${formatEuros(total / PESETAS_PER_EURO)} al cambio fijo`);
    else if (code && REPLACED_BY_EURO.has(code)) leaveOut(`${name} (ya no circula)`, units, amount, (total) => `${format(total)} ${code}`);
    else if (code && (code === "EUR" || rates?.perEuro[code])) add(code, name, amount, units);
    else leaveOut(`${name} (sin cambio disponible)`, units, amount, (total) => `${format(total)} ${code ?? ""}`.trim());
  }

  for (const piece of ownPieces) {
    const each = ownEuros(piece.denomination);
    if (each === null) leaveOut("Añadidas a mano sin moneda reconocida", piece.quantity);
    else add("EUR", "Euro", each * piece.quantity, piece.quantity);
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
