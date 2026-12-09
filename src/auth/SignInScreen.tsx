import { useAuth } from "./AuthProvider";

export function SignInScreen() {
  const { signInWithGoogle, isBusy, error } = useAuth();

  return (
    <main className="auth-screen">
      <section className="auth-panel">
        <span className="auth-mark" aria-hidden="true">A</span>
        <p className="eyebrow">Álbum numismático</p>
        <h1>Tu colección, en privado.</h1>
        <p className="auth-description">
          Inicia sesión con tu cuenta Google autorizada para acceder a tu álbum.
        </p>
        <button
          className="google-sign-in"
          disabled={isBusy}
          onClick={() => void signInWithGoogle()}
          type="button"
        >
          {isBusy ? "Conectando…" : "Continuar con Google"}
        </button>
        {error ? <p className="auth-error" role="alert">{error}</p> : null}
        <p className="auth-footnote">
          El acceso está restringido a las cuentas habilitadas para este álbum.
        </p>
      </section>
    </main>
  );
}
