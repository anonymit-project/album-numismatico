import { EmptyState } from "../components/EmptyState";

export function HomeView() {
  return (
    <>
      <div className="view-heading">
        <span className="eyebrow">Tu colección, con criterio</span>
        <h1>Inicio</h1>
        <p>Un espacio privado para organizar monedas y billetes.</p>
      </div>
      <EmptyState
        eyebrow="Fundación del MVP"
        title="El álbum empieza aquí"
        description="La estructura de la aplicación está preparada. El catálogo y las estadísticas aparecerán cuando incorporemos datos verificados; no se muestran cifras de ejemplo."
      />
    </>
  );
}
