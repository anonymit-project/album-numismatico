import { EmptyState } from "../components/EmptyState";

export function SettingsView() {
  return (
    <>
      <div className="view-heading">
        <span className="eyebrow">Preferencias</span>
        <h1>Ajustes</h1>
        <p>Las preferencias personales se habilitarán cuando exista persistencia.</p>
      </div>
      <EmptyState
        title="Ajustes aún no configurables"
        description="Esta fundación no guarda datos ni preferencias. El tema y la sincronización se abordarán en sus incrementos correspondientes."
      />
    </>
  );
}
