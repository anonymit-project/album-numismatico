type EmptyStateProps = {
  eyebrow?: string;
  title: string;
  description: string;
};

export function EmptyState({
  eyebrow = "Todavía no disponible",
  title,
  description,
}: EmptyStateProps) {
  return (
    <section className="empty-state" aria-labelledby="empty-state-title">
      <span className="eyebrow">{eyebrow}</span>
      <h2 id="empty-state-title">{title}</h2>
      <p>{description}</p>
    </section>
  );
}
