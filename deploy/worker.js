/* global FILES */
// Puerta con clave de acceso delante de la app. FILES lo añade scripts/deploy-cloudflare.mjs.
const COOKIE = "album_acceso";
const YEAR = 60 * 60 * 24 * 365;

async function digest(text) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("");
}

function gate(wrong) {
  return new Response(
    `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Álbum</title><body style="font-family:system-ui;display:grid;place-items:center;min-height:90vh;margin:0">
<form method="post" action="/acceso" style="display:grid;gap:12px;width:min(280px,80vw)">
<h1 style="font-size:1.3rem;margin:0">Álbum numismático</h1>
<input name="clave" type="password" placeholder="Clave de acceso" autocomplete="current-password" required style="font-size:1rem;padding:10px">
<button style="font-size:1rem;padding:10px">Entrar</button>${wrong ? "<p>Clave incorrecta.</p>" : ""}
</form>`,
    { status: 401, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } },
  );
}

export default {
  async fetch(request, env) {
    if (!env.ACCESS_KEY) return new Response("Falta la clave de acceso.", { status: 503 });
    const url = new URL(request.url);
    const expected = await digest(env.ACCESS_KEY);

    if (request.method === "POST" && url.pathname === "/acceso") {
      const form = await request.formData();
      if ((await digest(String(form.get("clave") ?? "").trim())) !== expected) return gate(true);
      return new Response(null, {
        status: 303,
        headers: {
          location: "/",
          "set-cookie": `${COOKIE}=${expected}; Path=/; Max-Age=${YEAR}; HttpOnly; Secure; SameSite=Lax`,
        },
      });
    }

    const cookies = (request.headers.get("cookie") ?? "").split(/;\s*/);
    if (!cookies.includes(`${COOKIE}=${expected}`)) return gate(false);

    // Rutas de la app (sin extensión) devuelven index.html.
    const file = FILES[url.pathname] ?? (/\.[a-z0-9]+$/i.test(url.pathname) ? null : FILES["/index.html"]);
    if (!file) return new Response("No encontrado.", { status: 404 });
    return new Response(Uint8Array.from(atob(file.body), (c) => c.charCodeAt(0)), {
      headers: {
        "content-type": file.type,
        "cache-control": url.pathname.startsWith("/assets/") ? "private, max-age=31536000, immutable" : "no-cache",
        "x-robots-tag": "noindex",
      },
    });
  },
};
