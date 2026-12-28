// Genera src/data/countries.json: monedas de curso legal de cada país, con sus fechas.
// Fuente: Unicode CLDR (licencia Unicode), supplemental/currencyData.json y codeMappings.json.
// Uso: npm pack cldr-core, descomprimir en una carpeta vacía y
//      node scripts/build_countries.mjs <carpeta>/package
import fs from "node:fs";

const root = process.argv[2];
const read = (file) => JSON.parse(fs.readFileSync(`${root}/supplemental/${file}`, "utf8")).supplemental;
const regions = read("currencyData.json").currencyData.region;
const mappings = read("codeMappings.json").codeMappings;
const version = JSON.parse(fs.readFileSync(`${root}/package.json`, "utf8")).version;

// Sin población o que no son países (Canarias y Ceuta/Melilla son España).
const SKIP = new Set(["AQ", "BV", "HM", "GS", "TF", "IC", "EA", "EU", "UN", "ZZ"]);

const countries = Object.entries(regions)
  .filter(([code]) => /^[A-Z]{2}$/.test(code) && !SKIP.has(code))
  .map(([code, entries]) => ({
    code,
    numeric: mappings[code]?._numeric ?? null,
    currencies: entries.map((entry) => Object.entries(entry)[0])
      .filter(([, dates]) => dates._tender !== "false")
      .map(([currency, dates]) => [currency, dates._from?.slice(0, 4) ?? null, dates._to?.slice(0, 4) ?? null]),
  }))
  .filter((country) => country.currencies.length);

fs.writeFileSync("src/data/countries.json", `{"source":"Unicode CLDR ${version}","countries":[\n${countries.map((country) => JSON.stringify(country)).join(",\n")}\n]}\n`);
console.log(countries.length, "países", version);
