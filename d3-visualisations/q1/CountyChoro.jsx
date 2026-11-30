// D3 for review. Used by: Q1 maps; also the Q6 US map. Encodes: county choropleth coloured by condition class.
// D3: d3-geo projection and path, data join of county paths, hover/pin outlines. React owns the container; D3 draws inside useEffect.
// ---
// Static county choropleth (Albers, Alaska and Hawaii as insets). Used by Q1 maps and the Q6 US map.
// styleFor(fips) returns { fill, opacity }. The hovered and pinned county get an outline.
import { memo, useEffect, useMemo, useRef } from "react";
import * as d3 from "d3";
import { SEAM } from "../../app/src/lib/constants.js";
import { addOutlines } from "../shared/outline.js";
import { getCountyPaths } from "./countyPaths.js";
import { ensureDefs } from "../shared/patterns.js";
import { useAppState } from "../../app/src/state/AppState.jsx";

function CountyChoro({ geo, styleFor, width = 600, height = 380, ariaLabel, onClick, linked = true }) {
  const ref = useRef(null);
  const pathsRef = useRef(null), outlineRef = useRef(null), elsRef = useRef(new Map());
  const { state, set, togglePin } = useAppState();
  const stRef = useRef(state); stRef.current = state;
  const items = useMemo(() => getCountyPaths(geo, width, height).items, [geo, width, height]); // cached outlines, projected once

  useEffect(() => {
    const svg = d3.select(ref.current);
    svg.selectAll("*").remove();
    ensureDefs(svg);
    svg.attr("viewBox", `0 0 ${width} ${height}`);
    pathsRef.current = svg.append("g").selectAll("path").data(items).join("path")
      .attr("d", (it) => it.d)
      .attr("class", "county")
      .attr("stroke", SEAM).attr("stroke-width", 0.3)
      .on("mouseenter", (e, f) => linked && set({ hover: { id: f.id, kind: "county" } }))
      .on("mouseleave", () => linked && set({ hover: null }))
      .on("click", (e, f) => (onClick ? onClick(f.id) : linked && togglePin(f.id, "county")));
    elsRef.current = new Map(pathsRef.current.nodes().map((n) => [n.__data__.id, n]));
    outlineRef.current = addOutlines(svg.append("g"));
    const { hover, pinned } = stRef.current; // a redraw keeps the current outlines
    outlineRef.current(elsRef.current.get(hover?.kind === "county" ? hover.id : null), elsRef.current.get(pinned?.kind === "county" ? pinned.id : null));
  }, [items, width, height, linked, onClick, set, togglePin]);

  useEffect(() => {
    if (!pathsRef.current) return;
    pathsRef.current
      .attr("fill", (f) => styleFor(f.id).fill)
      .attr("opacity", (f) => styleFor(f.id).opacity);
  }, [styleFor, items]);

  // Outline the hovered county everywhere it is drawn (no re-projection, just a stroke).
  useEffect(() => {
    if (!pathsRef.current) return;
    const hovered = state.hover?.kind === "county" ? state.hover.id : null;
    const pinned = state.pinned?.kind === "county" ? state.pinned.id : null;
    outlineRef.current?.(elsRef.current.get(hovered), elsRef.current.get(pinned));
  }, [state.hover, state.pinned, items]);

  return <svg ref={ref} className="chart map" role="img" aria-label={ariaLabel} />;
}

export default memo(CountyChoro);
