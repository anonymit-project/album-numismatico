export const navigationItems = [
  { id: "home", label: "Inicio", symbol: "⌂" },
  { id: "album", label: "Álbum", symbol: "▤" },
  { id: "map", label: "Mapamundi", symbol: "◎" },
  { id: "search", label: "Buscar", symbol: "⌕" },
  { id: "settings", label: "Ajustes", symbol: "⚙" },
] as const;

export type ViewId = (typeof navigationItems)[number]["id"];
