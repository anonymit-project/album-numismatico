type AuthStatusProps = {
  title: string;
  description: string;
  detail?: string;
};

export function AuthStatus({ title, description, detail }: AuthStatusProps) {
  return (
    <main className="auth-screen">
      <section className="auth-panel" aria-live="polite">
        <span className="auth-mark" aria-hidden="true">A</span>
        <p className="eyebrow">Álbum numismático</p>
        <h1>{title}</h1>
        <p className="auth-description">{description}</p>
        {detail ? <p className="auth-detail">{detail}</p> : null}
      </section>
    </main>
  );
}
