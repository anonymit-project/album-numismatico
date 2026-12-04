import { EmptyState } from "../components/EmptyState";

export function MapView() {
  return (
    <>
      <div className="view-heading">
        <span className="eyebrow">Exploración geográfica</span>
        <h1>Mapamundi</h1>
        <p>Una vista complementaria del alcance geográfico del catálogo.</p>
      </div>
      <EmptyState
        title="El globo se incorporará más adelante"
        description="La vista cartográfica está planificada para F1-06. No se muestran países, marcadores ni porcentajes ficticios."
      />
    </>
  );
}
