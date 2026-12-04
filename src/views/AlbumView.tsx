import { EmptyState } from "../components/EmptyState";

export function AlbumView() {
  return (
    <>
      <div className="view-heading">
        <span className="eyebrow">Colección privada</span>
        <h1>Álbum</h1>
        <p>Consulta las piezas del catálogo y registra tus posesiones.</p>
      </div>
      <EmptyState
        title="Aún no hay catálogo cargado"
        description="Las fichas se incorporarán en una fase posterior, con procedencia y estado de verificación. No se utilizan monedas ficticias."
      />
    </>
  );
}
