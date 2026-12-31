import { AuthStatus } from "../auth/AuthStatus";
import { SignInScreen } from "../auth/SignInScreen";
import { useAuth } from "../auth/AuthProvider";
import { supabaseConfiguration } from "../auth/supabase";
import { AlbumView } from "../views/AlbumView";

export function App() {
  const { session, isLoading, signOut, isBusy, error } = useAuth();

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
          <button
            className="sign-out-button"
            disabled={isBusy}
            onClick={() => void signOut()}
            type="button"
          >
            {isBusy ? "Saliendo…" : "Cerrar sesión"}
          </button>
          <div id="header-value" />
        </div>
      </header>

      {error ? <p className="global-auth-error" role="alert">{error}</p> : null}

      <main className="main-content" id="main-content">
        <AlbumView />
      </main>
    </div>
  );
}
