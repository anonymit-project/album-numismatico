export type SupabaseEnvironment = {
  url?: string;
  publishableKey?: string;
};

export type SupabaseConfiguration =
  | { status: "unconfigured" }
  | { status: "invalid"; reason: string }
  | { status: "configured"; url: string; publishableKey: string };

function isPrivilegedKey(key: string): boolean {
  if (key.startsWith("sb_secret_") || key.includes("service_role")) {
    return true;
  }

  const parts = key.split(".");
  if (parts.length !== 3) {
    return false;
  }

  const encodedPayload = parts[1];
  if (!encodedPayload) return false;

  try {
    const payload = JSON.parse(
      atob(encodedPayload.replace(/-/g, "+").replace(/_/g, "/")),
    ) as { role?: unknown };
    return payload.role === "service_role";
  } catch {
    return false;
  }
}

export function readSupabaseConfiguration(
  environment: SupabaseEnvironment,
): SupabaseConfiguration {
  const url = environment.url?.trim() ?? "";
  const publishableKey = environment.publishableKey?.trim() ?? "";

  if (!url && !publishableKey) {
    return { status: "unconfigured" };
  }

  if (!url || !publishableKey) {
    return {
      status: "invalid",
      reason: "Debes configurar tanto la URL como la clave publicable.",
    };
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(url);
  } catch {
    return { status: "invalid", reason: "La URL de Supabase no es válida." };
  }

  const isLocalHttp =
    parsedUrl.protocol === "http:" &&
    ["localhost", "127.0.0.1"].includes(parsedUrl.hostname);

  if (parsedUrl.protocol !== "https:" && !isLocalHttp) {
    return {
      status: "invalid",
      reason: "La URL debe utilizar HTTPS (HTTP solo se admite en localhost).",
    };
  }

  if (isPrivilegedKey(publishableKey)) {
    return {
      status: "invalid",
      reason:
        "La clave configurada parece privilegiada. El frontend solo admite una clave publicable.",
    };
  }

  return { status: "configured", url: parsedUrl.toString().replace(/\/$/, ""), publishableKey };
}
