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
<title>Álbum numismático</title>
<style>
*{box-sizing:border-box}body{margin:0;min-height:100vh;min-height:100dvh;display:grid;place-items:center;padding:24px;font-family:system-ui,sans-serif;background:radial-gradient(ellipse at top,#8a3d35,#3f1815 75%)}
form{position:relative;width:min(100%,420px);min-height:min(560px,calc(100dvh - 48px));display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:44px 44px 40px 52px;border-radius:8px 18px 18px 8px;color:#f1dfb8;text-align:center;background:linear-gradient(90deg,#0006 0 16px,#ffffff1a 19px,transparent 26px),radial-gradient(ellipse at 45% 25%,#7f342c,#4a1b18 85%);box-shadow:0 28px 60px #0008,inset -4px -4px 10px #0006}
form::before{content:"";position:absolute;inset:14px 14px 14px 30px;border:1px solid #e3c47eb3;border-radius:4px 11px 11px 4px;pointer-events:none}
.m{width:96px;height:96px;display:grid;place-items:center;border-radius:50%;color:#5a3d0e;font:700 42px Georgia,serif;background:radial-gradient(circle at 32% 28%,#fff1c4,#d9b260 45%,#8f6a25);box-shadow:inset 0 0 0 5px #ffffff47,0 8px 16px #0007}
h1{margin:6px 0 0;color:#e3c47e;font:700 clamp(30px,9vw,40px)/1.1 Georgia,serif}
input,button{width:100%;min-height:52px;border-radius:99px;font-size:16px}input{padding:0 20px;border:1px solid #e3c47e;background:#f7ecd8;color:#43331f;text-align:center}
button{border:0;font-weight:700;color:#3f1815;background:linear-gradient(#f3dca0,#d4ae60)}p{margin:0;color:#ffd2cc;font-size:14px}
</style>
<form method="post" action="/acceso">
<div class="m" aria-hidden="true">A</div>
<h1>Álbum numismático</h1>
<input name="clave" type="password" placeholder="Clave de acceso" aria-label="Clave de acceso" autocomplete="current-password" required>
<button>Abrir el álbum</button>
${wrong ? '<p role="alert">Clave incorrecta.</p>' : ""}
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
