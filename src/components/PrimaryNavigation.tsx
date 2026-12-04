import { navigationItems, type ViewId } from "../app/navigation";

type PrimaryNavigationProps = {
  activeView: ViewId;
  onNavigate: (view: ViewId) => void;
};

export function PrimaryNavigation({
  activeView,
  onNavigate,
}: PrimaryNavigationProps) {
  return (
    <nav className="primary-navigation" aria-label="Navegación principal">
      {navigationItems.map((item) => (
        <button
          aria-current={activeView === item.id ? "page" : undefined}
          className={activeView === item.id ? "navigation-item is-active" : "navigation-item"}
          key={item.id}
          onClick={() => onNavigate(item.id)}
          type="button"
        >
          <span aria-hidden="true" className="navigation-symbol">{item.symbol}</span>
          <span>{item.label}</span>
        </button>
      ))}
    </nav>
  );
}
