// Publica dist/ como un Worker de Cloudflare protegido con clave.
// Uso: npm run build && npm run deploy
// Variables: CLOUDFLARE_API_TOKEN, CLOUDFLARE_ACCOUNT_ID y, la primera vez o para cambiarla, ACCESS_KEY.
import { readFile, readdir } from "node:fs/promises";
import { extname, join, relative } from "node:path";

const NAME = "album-numismatico";
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".webmanifest": "application/manifest+json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
};

const { CLOUDFLARE_API_TOKEN: token, CLOUDFLARE_ACCOUNT_ID: account, ACCESS_KEY } = process.env;
if (!token || !account) throw new Error("Faltan CLOUDFLARE_API_TOKEN o CLOUDFLARE_ACCOUNT_ID.");

const files = {};
for (const entry of await readdir("dist", { recursive: true, withFileTypes: true })) {
  if (!entry.isFile()) continue;
  const path = join(entry.parentPath, entry.name);
  const type = TYPES[extname(path)];
  if (!type) throw new Error(`Tipo de fichero sin definir: ${path}`);
  files[`/${relative("dist", path)}`] = { type, body: (await readFile(path)).toString("base64") };
}
const script = `const FILES = ${JSON.stringify(files)};\n${await readFile("deploy/worker.js", "utf8")}`;

async function api(path, init) {
  const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${account}${path}`, {
    ...init,
    headers: { authorization: `Bearer ${token}`, ...init.headers },
  });
  const result = await response.json();
  if (!result.success) throw new Error(`${path}: ${JSON.stringify(result.errors)}`);
  return result.result;
}

const form = new FormData();
form.set(
  "metadata",
  JSON.stringify({
    main_module: "worker.js",
    compatibility_date: "2026-12-01",
    keep_bindings: ["secret_text"],
    bindings: ACCESS_KEY ? [{ type: "secret_text", name: "ACCESS_KEY", text: ACCESS_KEY }] : [],
  }),
);
form.set("worker.js", new Blob([script], { type: "application/javascript+module" }), "worker.js");
await api(`/workers/scripts/${NAME}`, { method: "PUT", headers: {}, body: form });
await api(`/workers/scripts/${NAME}/subdomain`, {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ enabled: true, previews_enabled: false }),
});
const { subdomain } = await api("/workers/subdomain", { method: "GET", headers: {} });
console.log(`Publicado: https://${NAME}.${subdomain}.workers.dev`);
