import { useAuth } from "./AuthProvider";

function GoogleLogo() {
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 48 48">
      <path fill="#4285F4" d="M45.1 24.5c0-1.6-.1-3.1-.4-4.5H24v8.5h11.8c-.5 2.8-2.1 5.1-4.4 6.7v5.5h7.1c4.2-3.8 6.6-9.5 6.6-16.2z" />
      <path fill="#34A853" d="M24 46c5.9 0 10.9-2 14.5-5.3l-7.1-5.5c-2 1.3-4.5 2.1-7.4 2.1-5.7 0-10.5-3.8-12.3-9H4.3v5.7C7.9 41.1 15.4 46 24 46z" />
      <path fill="#FBBC05" d="M11.7 28.3c-.4-1.3-.7-2.8-.7-4.3s.3-3 .7-4.3V14H4.3C2.8 17 2 20.4 2 24s.8 7 2.3 10z" />
      <path fill="#EA4335" d="M24 10.7c3.2 0 6.1 1.1 8.4 3.3l6.3-6.3C34.9 4.1 29.9 2 24 2 15.4 2 7.9 6.9 4.3 14l7.4 5.7c1.8-5.2 6.6-9 12.3-9z" />
    </svg>
  );
}

export function SignInScreen() {
  const { signInWithGoogle, isBusy, error } = useAuth();

  return (
    <main className="auth-screen">
      <section className="welcome-cover">
        <div className="welcome-coins" aria-hidden="true"><span className="is-copper">1</span><span className="is-gold">A</span><span className="is-silver">5</span></div>
        <h1>Álbum numismático</h1>
        <p>Tus monedas y billetes, hueco a hueco.</p>
        <button className="google-sign-in" disabled={isBusy} onClick={() => void signInWithGoogle()} type="button">
          <GoogleLogo />
          {isBusy ? "Conectando…" : "Iniciar sesión con Google"}
        </button>
        {error ? <p className="welcome-error" role="alert">{error}</p> : null}
        <small>Álbum privado. Solo entran las cuentas autorizadas.</small>
      </section>
    </main>
  );
}
