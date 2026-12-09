import { useState } from "react";
import type { JSX } from "react";
import { PrimaryNavigation } from "../components/PrimaryNavigation";
import { AuthStatus } from "../auth/AuthStatus";
import { SignInScreen } from "../auth/SignInScreen";
import { useAuth } from "../auth/AuthProvider";
import { supabaseConfiguration } from "../auth/supabase";
import { AlbumView } from "../views/AlbumView";
import { HomeView } from "../views/HomeView";
import { MapView } from "../views/MapView";
import { SearchView } from "../views/SearchView";
import { SettingsView } from "../views/SettingsView";
import type { ViewId } from "./navigation";

const views = {
  home: HomeView,
  album: AlbumView,
  map: MapView,
  search: SearchView,
  settings: SettingsView,
} satisfies Record<ViewId, () => JSX.Element>;

export function App() {
  const { session, isLoading, signOut, isBusy, error } = useAuth();
  const [activeView, setActiveView] = useState<ViewId>("home");

  if (supabaseConfiguration.status === "unconfigured") {
    return (
      <AuthStatus
        title="Supabase todavía no está configurado"
        description="La aplicación está preparada, pero necesita la URL del proyecto y su clave publicable para habilitar el inicio de sesión."
        detail="Crea .env.local a partir de .env.example y completa VITE_SUPABASE_URL y VITE_SUPABASE_PUBLISHABLE_KEY. No introduzcas claves secret o service_role."
      />
    );
  }

  if (supabaseConfiguration.status === "invalid") {
    return (
      <AuthStatus
        title="Configuración de Supabase no válida"
        description="No se puede habilitar el acceso hasta corregir la configuración."
        detail={supabaseConfiguration.reason}
      />
    );
  }

  if (isLoading) {
    return (
      <AuthStatus
        title="Comprobando tu sesión"
        description="Estamos verificando el acceso seguro a tu colección."
      />
    );
  }

  if (!session) {
    return <SignInScreen />;
  }

  const ActiveView = views[activeView];

  return (
    <div className="app-shell">
      <header className="app-header">
        <a className="brand" href="/" aria-label="Álbum numismático, inicio">
          <span aria-hidden="true" className="brand-mark">A</span>
          <span>
            <strong>Álbum numismático</strong>
            <small>Catálogo y colección</small>
          </span>
        </a>
        <div className="session-controls">
          <span className="privacy-label">
            <span aria-hidden="true" className="privacy-dot" />
            Sesión privada
          </span>
          <button
            className="sign-out-button"
            disabled={isBusy}
            onClick={() => void signOut()}
            type="button"
          >
            {isBusy ? "Saliendo…" : "Cerrar sesión"}
          </button>
        </div>
      </header>

      {error ? <p className="global-auth-error" role="alert">{error}</p> : null}

      <div className="app-layout">
        <aside className="sidebar">
          <p className="navigation-caption">MENÚ</p>
          <PrimaryNavigation
            activeView={activeView}
            onNavigate={setActiveView}
          />
          <p className="sidebar-note">
            La fiabilidad del catálogo está por delante de su amplitud.
          </p>
        </aside>

        <main className="main-content" id="main-content">
          <ActiveView />
          <footer className="app-footer">
            <span>Álbum numismático</span>
            <span>Acceso autenticado · Sin datos de catálogo todavía</span>
          </footer>
        </main>
      </div>
    </div>
  );
}
