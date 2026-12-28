// Identificación gratuita: la pregunta se hace en la IA que la persona ya use y la respuesta se pega aquí.
export const PROMPT = `Identifica la moneda o el billete de la foto. Responde en español, empezando por estas cuatro líneas:
Tipo: moneda o billete
País: nombre habitual del país o emisor
Valor: cifra y unidad
Año: solo si se lee en la pieza, en calendario gregoriano; si no, "no se ve"
Después explica en una frase en qué te basas y di si tienes dudas. No inventes.`;

export type Answer = { itemType?: "coin" | "banknote"; country?: string; denomination?: string; year?: string };

const UNKNOWN = /^(no |desconocid|sin |n\/a|-|—|\?)/i;

/** Lee las cuatro líneas de la respuesta, aunque lleven negritas o viñetas. */
export function parseAnswer(text: string): Answer {
  const field = (label: string) => {
    const match = text.replace(/[*_#`]/g, "").match(new RegExp(`^[\\s>•-]*${label}[ \\t]*:[ \\t]*(.+)$`, "imu"));
    const value = match?.[1]?.trim().replace(/\.$/, "");
    return value && !UNKNOWN.test(value) ? value : undefined;
  };
  const type = field("tipo")?.toLocaleLowerCase("es");
  return {
    itemType: type?.startsWith("moneda") ? "coin" : type?.startsWith("billete") ? "banknote" : undefined,
    country: field("pa[ií]s")?.slice(0, 120),
    denomination: field("valor")?.slice(0, 120),
    year: field("año")?.match(/\b\d{4}\b/)?.[0],
  };
}

/** El nombre de la lista de países si coincide, para que la pieza caiga en el álbum que ya existe. */
export function matchCountry(name: string, countries: string[]): string {
  const plain = (value: string) => value.normalize("NFD").replace(/\p{Diacritic}/gu, "").trim().toLocaleLowerCase("es");
  return countries.find((country) => plain(country) === plain(name)) ?? name.trim();
}
