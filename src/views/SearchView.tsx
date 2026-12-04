import { EmptyState } from "../components/EmptyState";

export function SearchView() {
  return (
    <>
      <div className="view-heading">
        <span className="eyebrow">Catálogo</span>
        <h1>Buscar</h1>
        <p>Encuentra emisores, monedas, emisiones y piezas.</p>
      </div>
      <EmptyState
        title="La búsqueda estará disponible con el catálogo"
        description="No tiene sentido ofrecer resultados simulados antes de disponer de registros contrastados."
      />
    </>
  );
}
