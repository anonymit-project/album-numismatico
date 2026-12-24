import type { ReactNode } from "react";

type ItemArtworkProps = {
  itemType: "coin" | "banknote";
  denomination: string;
  owned: boolean;
};

function CoinIllustration({ denomination }: { denomination: string }) {
  return <svg viewBox="0 0 200 150" role="img" aria-label={`Ilustración esquemática de moneda de ${denomination}`}>
    <defs>
      <linearGradient id="coin-metal" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#d8c49b"/><stop offset=".48" stopColor="#f4e8c9"/><stop offset="1" stopColor="#b89a65"/></linearGradient>
      <linearGradient id="coin-shadow" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".55"/><stop offset="1" stopColor="#7e6844" stopOpacity=".16"/></linearGradient>
    </defs>
    <ellipse cx="100" cy="79" rx="59" ry="59" fill="#9b835c" opacity=".14"/>
    <circle cx="100" cy="72" r="57" fill="url(#coin-metal)" stroke="#9e8454" strokeWidth="2"/>
    <circle cx="100" cy="72" r="49" fill="none" stroke="#fff9e9" strokeWidth="1.5"/>
    <circle cx="100" cy="72" r="43" fill="url(#coin-shadow)" stroke="#ad9362" strokeWidth="1"/>
    <circle cx="100" cy="72" r="34" fill="none" stroke="#b49a6a" strokeDasharray="1.5 3"/>
    <path d="M75 91 Q100 45 125 91 M81 96 Q100 63 119 96" fill="none" stroke="#9b8256" strokeWidth="2" opacity=".65"/>
    <path d="M100 48 L105 65 L123 65 L108 76 L114 94 L100 83 L86 94 L92 76 L77 65 L95 65 Z" fill="#b49a6a" opacity=".42"/>
    <text x="100" y="112" textAnchor="middle" fill="#79613e" fontSize="8" letterSpacing="2">DISEÑO</text>
    <text x="100" y="19" textAnchor="middle" fill="#79613e" fontSize="7" letterSpacing="2">ILUSTRACIÓN</text>
  </svg>;
}

function BanknoteIllustration({ denomination }: { denomination: string }) {
  return <svg viewBox="0 0 260 150" role="img" aria-label={`Ilustración esquemática de billete de ${denomination}`}>
    <defs>
      <linearGradient id="note-paper" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#e4e6d7"/><stop offset=".55" stopColor="#c8d3c2"/><stop offset="1" stopColor="#aebfae"/></linearGradient>
    </defs>
    <rect x="12" y="18" width="236" height="114" rx="8" fill="#7e927f" opacity=".2"/>
    <rect x="8" y="12" width="236" height="114" rx="7" fill="url(#note-paper)" stroke="#829883" strokeWidth="2"/>
    <rect x="16" y="20" width="220" height="98" rx="4" fill="none" stroke="#829883" strokeWidth="1.2"/>
    <path d="M24 28 Q126 8 228 28 M24 110 Q126 130 228 110" fill="none" stroke="#8da18d" strokeWidth="1"/>
    <path d="M28 34 C65 90 185 90 224 34 M28 104 C65 48 185 48 224 104" fill="none" stroke="#8da18d" strokeWidth="1" opacity=".8"/>
    <circle cx="130" cy="69" r="35" fill="none" stroke="#829883" strokeWidth="1.5"/>
    <circle cx="130" cy="69" r="28" fill="none" stroke="#829883" strokeDasharray="2 3"/>
    <rect x="26" y="39" width="28" height="56" rx="3" fill="#a5b7a5" stroke="#829883"/>
    <rect x="205" y="39" width="25" height="56" rx="3" fill="#a5b7a5" stroke="#829883"/>
    <text x="130" y="65" textAnchor="middle" fill="#526b56" fontFamily="Georgia,serif" fontSize="16">{denomination}</text>
    <text x="130" y="82" textAnchor="middle" fill="#526b56" fontSize="7" letterSpacing="2">DISEÑO</text>
  </svg>;
}

export function ItemArtwork({ itemType, denomination, owned }: ItemArtworkProps) {
  if (owned) {
    return <div className={`piece-artwork ${itemType === "banknote" ? "is-banknote" : ""}`} aria-label="Pieza conseguida; fotografía personal aún no incorporada">
      <div className="artwork-owned">
        <span aria-hidden="true">▧</span>
        <strong>Tu ejemplar</strong>
        <span>Fotografía personal pendiente</span>
      </div>
      <span className="artwork-caption">En tu colección</span>
    </div>;
  }
  return <div className={`piece-artwork ${itemType === "banknote" ? "is-banknote" : ""}`}>
    {itemType === "coin" ? <CoinIllustration denomination={denomination} /> : <BanknoteIllustration denomination={denomination} />}
    <span className="artwork-caption">Ilustración · no es una fotografía</span>
  </div>;
}
