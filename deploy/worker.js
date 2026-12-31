/* global FILES */
// Sirve la app. El acceso lo controla el inicio de sesión con Google (Supabase).
// FILES lo añade scripts/deploy-cloudflare.mjs.
export default {
  async fetch(request) {
    const url = new URL(request.url);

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
