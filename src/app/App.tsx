import { useState } from "react";
import type { JSX } from "react";
import { PrimaryNavigation } from "../components/PrimaryNavigation";
import { AlbumView } from "../views/AlbumView";
import { HomeView } from "../views/HomeView";
import { MapView } from "../views/MapView";
import { SearchView } from "../views/SearchView";
import { SettingsView } from "../views/SettingsView";
import type { ViewId } from "./navigation";

const views = {
  home: HomeView,
  album: AlbumView,
  map: MapView,
  search: SearchView,
  settings: SettingsView,
} satisfies Record<ViewId, () => JSX.Element>;

export function App() {
  const [activeView, setActiveView] = useState<ViewId>("home");
  const ActiveView = views[activeView];

  return (
    <div className="app-shell">
      <header className="app-header">
        <a className="brand" href="/" aria-label="Álbum numismático, inicio">
          <span aria-hidden="true" className="brand-mark">A</span>
          <span>
            <strong>Álbum numismático</strong>
            <small>Catálogo y colección</small>
          </span>
        </a>
        <span className="privacy-label">
          <span aria-hidden="true" className="privacy-dot" />
          Fundación frontend
        </span>
      </header>

      <div className="app-layout">
        <aside className="sidebar">
          <p className="navigation-caption">MENÚ</p>
          <PrimaryNavigation
            activeView={activeView}
            onNavigate={setActiveView}
          />
          <p className="sidebar-note">
            La fiabilidad del catálogo está por delante de su amplitud.
          </p>
        </aside>

        <main className="main-content" id="main-content">
          <ActiveView />
          <footer className="app-footer">
            <span>Álbum numismático</span>
            <span>Fundación frontend · Sin datos reales</span>
          </footer>
        </main>
      </div>
    </div>
  );
}
