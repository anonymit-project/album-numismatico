import { geoArea, geoCentroid, geoContains, geoDistance, geoGraticule10, geoOrthographic, geoPath } from "d3-geo";
import type { Feature, Geometry } from "geojson";
import { useEffect, useMemo, useRef, useState } from "react";
import { feature } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import atlas from "world-atlas/countries-50m.json";
import { countryList, countryStatus, currencyName, usesNow } from "../data/world";
import type { CountryStatus, Holdings } from "../data/world";

type Shape = { shape: Feature<Geometry>; code: string | null; centre: [number, number]; tiny: boolean };

/** Por debajo de esta superficie (estereorradianes) un país no se ve sin un punto. */
const TINY = 0.0002;

function loadShapes(): Shape[] {
  const byNumeric = new Map(countryList().filter((country) => country.numeric).map((country) => [country.numeric, country.code]));
  const topology = atlas as unknown as Topology<{ countries: GeometryCollection<{ name: string }> }>;
  return feature(topology, topology.objects.countries).features.map((shape) => ({
    shape,
    code: (shape.id ? byNumeric.get(String(shape.id)) : shape.properties.name === "Kosovo" ? "XK" : undefined) ?? null,
    centre: geoCentroid(shape),
    tiny: geoArea(shape) < TINY,
  }));
}

export default function GlobeView({ held, onShowCountry }: { held: Holdings; onShowCountry: (code: string) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const shapes = useMemo(loadShapes, []);
  const countries = useMemo(() => new Map(countryList().map((country) => [country.code, country])), []);
  const status = useMemo(() => new Map([...countries.values()].map((country) => [country.code, countryStatus(country, held)])), [countries, held]);
  // Se empieza mirando a un país tuyo; si no hay ninguno, a Europa.
  const [view, setView] = useState(() => {
    const own = shapes.find((item) => item.code === "ES" && held.direct.has("ES")) ?? shapes.find((item) => item.code && held.direct.has(item.code));
    const [lon, lat] = own?.centre ?? [10, 40];
    return { lon: -lon, lat: -lat, zoom: 1 };
  });
  const [selected, setSelected] = useState<string | null>(null);
  const [size, setSize] = useState(0);
  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null);

  useEffect(() => {
    const node = canvas.current!;
    const observer = new ResizeObserver(() => setSize(node.clientWidth));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const projection = useMemo(() => geoOrthographic()
    .translate([size / 2, size / 2])
    .scale(Math.max(1, size / 2 - 2) * view.zoom)
    .rotate([view.lon, view.lat])
    .clipExtent([[0, 0], [size, size]]), [size, view]);

  useEffect(() => {
    const node = canvas.current;
    if (!node || !size) return;
    const ratio = window.devicePixelRatio || 1;
    if (node.width !== Math.round(size * ratio)) node.width = node.height = Math.round(size * ratio);
    const context = node.getContext("2d")!;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, size, size);
    const style = getComputedStyle(node);
    const colour = (name: string) => style.getPropertyValue(name).trim();
    const path = geoPath(projection, context);
    const paint = (shape: Parameters<typeof path>[0], fill: string | null, stroke: string, width = 0.6) => {
      context.beginPath();
      path(shape);
      if (fill) { context.fillStyle = fill; context.fill(); }
      context.strokeStyle = stroke;
      context.lineWidth = width;
      context.stroke();
    };
    paint({ type: "Sphere" }, colour("--surface"), colour("--line"), 1);
    paint(geoGraticule10(), null, "#ffffff0d");
    const fills: Record<CountryStatus, string> = { direct: colour("--gold"), covered: colour("--globe-covered"), none: colour("--globe-land") };
    const statusOf = (item: Shape) => (item.code && status.get(item.code)) || "none";
    for (const item of shapes) paint(item.shape, fills[statusOf(item)], colour("--bg"));
    const middle: [number, number] = [-view.lon, -view.lat];
    for (const item of shapes) {
      if (!item.tiny || statusOf(item) === "none" || geoDistance(item.centre, middle) > Math.PI / 2) continue;
      const point = projection(item.centre);
      if (!point) continue;
      context.beginPath();
      context.arc(point[0], point[1], 3.5, 0, 2 * Math.PI);
      context.fillStyle = fills[statusOf(item)];
      context.fill();
      context.strokeStyle = colour("--ink");
      context.lineWidth = 1;
      context.stroke();
    }
    const chosen = shapes.find((item) => item.code === selected);
    if (chosen) paint(chosen.shape, null, colour("--ink"), 1.6);
  }, [shapes, status, projection, size, view, selected]);

  const zoom = (factor: number) => setView((current) => ({ ...current, zoom: Math.min(12, Math.max(1, current.zoom * factor)) }));

  function pick(x: number, y: number) {
    if (Math.hypot(x - size / 2, y - size / 2) > projection.scale()) return setSelected(null);
    const point = projection.invert?.([x, y]);
    if (!point) return;
    const near = shapes.find((item) => {
      if (!item.tiny || !item.code) return false;
      const at = projection(item.centre);
      return at && geoDistance(item.centre, point) < Math.PI / 2 && Math.hypot(at[0] - x, at[1] - y) < 9;
    });
    setSelected((near ?? shapes.find((item) => geoContains(item.shape, point)))?.code ?? null);
  }

  const turn = (dx: number, dy: number) => setView((current) => {
    const degrees = 90 / (projection.scale() || 1);
    return { ...current, lon: current.lon + dx * degrees, lat: Math.max(-90, Math.min(90, current.lat - dy * degrees)) };
  });

  const mine = [...countries.values()].filter((country) => status.get(country.code) === "direct");
  const covered = [...countries.values()].filter((country) => status.get(country.code) === "covered");
  const chosen = selected ? countries.get(selected) : null;
  const reasons = chosen ? [...held.unions].filter((code) => usesNow(chosen, code)).map(currencyName) : [];

  const focusOn = (code: string) => {
    setSelected(code);
    const item = shapes.find((shape) => shape.code === code);
    if (item) setView((current) => ({ lon: -item.centre[0], lat: -item.centre[1], zoom: Math.max(current.zoom, item.tiny ? 5 : 1.6) }));
    canvas.current?.scrollIntoView({ block: "nearest" });
  };

  return <div className="globe-view">
    <p className="globe-legend">
      <span><i className="is-direct" />Tienes piezas ({mine.length})</span>
      <span><i className="is-covered" />Cubierto por una moneda común ({covered.length})</span>
    </p>
    <div className="globe-frame">
      <canvas
        ref={canvas}
        role="img"
        tabIndex={0}
        aria-label={`Globo terráqueo. Arrastra para girarlo. Tienes piezas de ${mine.map((country) => country.name).join(", ") || "ningún país"}.`}
        onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); drag.current = { x: event.clientX, y: event.clientY, moved: false }; }}
        onPointerMove={(event) => {
          const start = drag.current;
          if (!start) return;
          const dx = event.clientX - start.x;
          const dy = event.clientY - start.y;
          if (!start.moved && Math.hypot(dx, dy) < 5) return;
          drag.current = { x: event.clientX, y: event.clientY, moved: true };
          turn(dx, dy);
        }}
        onPointerUp={(event) => {
          const start = drag.current;
          drag.current = null;
          if (!start || start.moved) return;
          const box = event.currentTarget.getBoundingClientRect();
          pick(event.clientX - box.left, event.clientY - box.top);
        }}
        onPointerCancel={() => { drag.current = null; }}
        onKeyDown={(event) => {
          const step: Record<string, [number, number]> = { ArrowLeft: [40, 0], ArrowRight: [-40, 0], ArrowUp: [0, 40], ArrowDown: [0, -40] };
          if (step[event.key]) { event.preventDefault(); turn(...step[event.key]!); }
          if (event.key === "+") zoom(1.5);
          if (event.key === "-") zoom(1 / 1.5);
        }}
      />
      <div className="globe-zoom">
        <button type="button" aria-label="Acercar" onClick={() => zoom(1.6)}>+</button>
        <button type="button" aria-label="Alejar" onClick={() => zoom(1 / 1.6)}>−</button>
      </div>
    </div>
    <div className="globe-card" aria-live="polite">
      {chosen ? <>
        <strong>{chosen.name}</strong>
        <span>{held.direct.has(chosen.code) ? `Tienes ${held.direct.get(chosen.code)} de este país` : reasons.length ? `Cubierto por: ${reasons.join(", ")}` : "No tienes piezas"}</span>
        <button type="button" className="chip" onClick={() => onShowCountry(chosen.code)}>Ver sus monedas ›</button>
      </> : <span>Toca un país para ver su ficha.</span>}
    </div>
    {[{ title: "Con piezas tuyas", list: mine }, { title: "Cubiertos por una moneda común", list: covered }].filter((group) => group.list.length).map((group) => <section key={group.title}>
      <h2 className="cover-heading">{group.title}</h2>
      <div className="globe-names">{group.list.map((country) => <button type="button" className="chip" key={country.code} aria-pressed={country.code === selected} onClick={() => focusOn(country.code)}>{country.name}</button>)}</div>
    </section>)}
  </div>;
}
