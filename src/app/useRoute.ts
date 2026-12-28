import { useCallback, useEffect, useState } from "react";

/** Pantalla abierta. Vive en el historial del navegador para que «atrás» cierre lo último abierto. */
export type Route = {
  album: string | null;
  detail: string | null;
  editor: { pieceId: string; entryId: string | null } | null;
  own: { pieceId: string | null } | null;
};

export const HOME: Route = { album: null, detail: null, editor: null, own: null };
const HASH = "#album=";

export function routeFromHash(hash: string): Route {
  if (!hash.startsWith(HASH)) return HOME;
  try {
    return { ...HOME, album: decodeURIComponent(hash.slice(HASH.length)) };
  } catch {
    return HOME;
  }
}

function initialRoute(): Route {
  const saved = window.history.state as { route?: Route } | null;
  return saved?.route ?? routeFromHash(window.location.hash);
}

export function useRoute() {
  const [route, setRoute] = useState<Route>(initialRoute);

  useEffect(() => {
    const restore = () => setRoute(initialRoute());
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, []);

  /** Con `replace`, la pantalla nueva sustituye a la actual: «atrás» no vuelve a ella. */
  const go = useCallback((next: Route, replace = false) => {
    const depth = (window.history.state as { depth?: number } | null)?.depth ?? 0;
    const url = next.album ? HASH + encodeURIComponent(next.album) : window.location.pathname;
    if (replace) window.history.replaceState({ route: next, depth }, "", url);
    else window.history.pushState({ route: next, depth: depth + 1 }, "", url);
    setRoute(next);
  }, []);

  /** Cierra lo que esté encima; si se llegó con un enlace directo, vuelve a la portada. */
  const back = useCallback(() => {
    if ((window.history.state as { depth?: number } | null)?.depth) window.history.back();
    else {
      window.history.replaceState({ route: HOME, depth: 0 }, "", window.location.pathname);
      setRoute(HOME);
    }
  }, []);

  return { route, go, back };
}
