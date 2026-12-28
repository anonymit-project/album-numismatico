// Edge Function: propone país, valor y año a partir de las fotos de una pieza.
// Secretos: ANTHROPIC_API_KEY, IDENTIFY_ALLOWED_EMAILS y, opcional, IDENTIFY_MODEL.
import Anthropic from "npm:@anthropic-ai/sdk@1.25.0";
import { createClient } from "npm:@supabase/supabase-js@2.120.0";
import { DEFAULT_MODEL, INSTRUCTIONS, SCHEMA, isAllowed, parseImages } from "./core.ts";

const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Content-Type": "application/json",
};

const reply = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers });

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers });
  if (request.method !== "POST") return reply(405, { error: "Método no permitido." });

  // La clave publicable también pasa la verificación JWT: hace falta un usuario concreto.
  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!);
  const token = (request.headers.get("Authorization") ?? "").replace(/^Bearer /, "");
  const { data } = await supabase.auth.getUser(token);
  if (!isAllowed(data.user?.email, Deno.env.get("IDENTIFY_ALLOWED_EMAILS"))) {
    return reply(403, { error: "Tu cuenta no tiene activada la identificación por foto." });
  }

  const images = parseImages(await request.json().catch(() => null));
  if (!images) return reply(400, { error: "Envía una o dos fotos." });

  const model = Deno.env.get("IDENTIFY_MODEL") || DEFAULT_MODEL;
  try {
    const client = new Anthropic({ apiKey: Deno.env.get("ANTHROPIC_API_KEY") });
    const response = await client.beta.messages.create({
      model,
      max_tokens: 4000,
      // Haiku no admite reintento automático en otro modelo.
      ...(model.includes("haiku") ? {} : { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const }),
      output_config: { effort: "low", format: { type: "json_schema", schema: SCHEMA } },
      system: INSTRUCTIONS,
      messages: [{
        role: "user",
        content: [
          ...images.map((data) => ({ type: "image" as const, source: { type: "base64" as const, media_type: "image/jpeg" as const, data } })),
          { type: "text" as const, text: images.length > 1 ? "Las dos caras de la misma pieza." : "Una cara de la pieza." },
        ],
      }],
    });
    const output = response.content.find((block) => block.type === "text");
    if (response.stop_reason !== "end_turn" || output?.type !== "text") return reply(502, { error: "No se pudo identificar la pieza." });
    return reply(200, JSON.parse(output.text));
  } catch (cause) {
    console.error("identify-piece", cause instanceof Anthropic.APIError ? cause.status : cause);
    const busy = cause instanceof Anthropic.RateLimitError;
    return reply(busy ? 429 : 502, { error: busy ? "Demasiadas peticiones seguidas. Espera un momento." : "No se pudo identificar la pieza." });
  }
});
