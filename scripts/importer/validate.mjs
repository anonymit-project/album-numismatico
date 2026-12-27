// Quality gates. 'blocking' means the record cannot enter the catalogue as it is.
const RANGES = {
  coin: { weightG: [0.1, 1100], diameterMm: [5, 120], thicknessMm: [0.1, 15] },
  banknote: { widthMm: [30, 400], heightMm: [20, 300] },
}

export function validate(item, { today = new Date() } = {}) {
  const missing = []
  const doubts = []
  if (!item.itemType) missing.push('tipo de pieza sin determinar')
  if (!item.issuer) missing.push('emisor sin identificar')
  if (!item.currency) missing.push('divisa sin indicar')
  if (!item.face?.numerator) missing.push('valor facial ausente o no exacto')
  if (!item.title) missing.push('sin nombre')

  const maxYear = today.getUTCFullYear() + 1
  for (const value of [item.yearFrom, item.yearTo]) if (value !== null && (value < 1 || value > maxYear)) doubts.push(`año imposible: ${value}`)
  if (item.yearFrom !== null && item.yearTo !== null && item.yearTo < item.yearFrom) doubts.push('el periodo termina antes de empezar')
  const inception = Number(item.currency?.inception?.slice(0, 4))
  if (inception && item.yearFrom !== null && item.yearFrom < inception - 1) doubts.push(`anterior a la divisa (${inception})`)

  for (const [field, [min, max]] of Object.entries(RANGES[item.itemType] ?? {})) {
    if (item[field] !== null && (item[field] < min || item[field] > max)) doubts.push(`${field} fuera de rango: ${item[field]}`)
  }
  for (const property of item.conflicts) doubts.push(`valores contradictorios en ${property}`)
  return { missing, doubts }
}
