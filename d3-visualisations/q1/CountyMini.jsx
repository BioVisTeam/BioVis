// D3 for review. Used by: Q1 small multiples. Encodes: county choropleth for one condition, drawn on a canvas.
// D3: d3-geo Albers projection and path (cached strings, see countyPaths.js), Path2D batches per fill. React owns the container.
// ---
// Same look as CountyChoro, but 3,100 counties on a canvas instead of 3,100 SVG nodes. The canvas redraws only
// when styleFor changes. The hovered and pinned county outline is a tiny SVG overlay (addOutlines), so hovering
// never repaints the canvas. The canvas is mounted when the figure is near the viewport; the box reserves its
// aspect ratio so nothing shifts.
import { memo, useEffect, useMemo, useRef, useState } from "react";
import * as d3 from "d3";
import { SEAM } from "../../app/src/lib/constants.js";
import { addOutlines } from "../shared/outline.js";
import { makePatterns } from "../shared/canvasPatterns.js";
import { getCountyPaths } from "./countyPaths.js";
import { useAppState } from "../../app/src/state/AppState.jsx";

function CountyMini({ geo, styleFor, width = 360, height = 220, ariaLabel }) {
  const boxRef = useRef(null), canvasRef = useRef(null), svgRef = useRef(null), outlineRef = useRef(null);
  const [near, setNear] = useState(false);
  const { state } = useAppState();
  const sheet = useMemo(() => (near ? getCountyPaths(geo, width, height) : null), [near, geo, width, height]);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: "600px" });
    io.observe(boxRef.current);
    return () => io.disconnect();
  }, []);

  // Canvas: batch the counties by fill + opacity, one fill and one stroke per batch.
  useEffect(() => {
    if (!sheet) return;
    const cv = canvasRef.current, dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = width * dpr; cv.height = height * dpr;
    const ctx = cv.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const pats = makePatterns(ctx, dpr);
    const pm = new DOMMatrix().scale(1 / dpr);
    for (const p of Object.values(pats)) p.setTransform(pm);
    sheet.p2d ??= sheet.items.map((it) => new Path2D(it.d));
    const groups = new Map();
    sheet.items.forEach((it, i) => {
      const st = styleFor(it.id), key = `${st.fill}|${st.opacity}`;
      let g = groups.get(key);
      if (!g) groups.set(key, (g = { fill: st.fill, opacity: st.opacity, path: new Path2D() }));
      g.path.addPath(sheet.p2d[i]);
    });
    ctx.clearRect(0, 0, width, height);
    ctx.lineWidth = 0.3; ctx.strokeStyle = SEAM; ctx.lineJoin = "round";
    for (const g of groups.values()) {
      ctx.globalAlpha = g.opacity;
      ctx.fillStyle = pats[g.fill] || g.fill;
      ctx.fill(g.path); ctx.stroke(g.path);
    }
    ctx.globalAlpha = 1;
  }, [sheet, styleFor, width, height]);

  // Outline overlay.
  useEffect(() => {
    if (!sheet) return;
    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();
    outlineRef.current = addOutlines(svg.append("g"));
  }, [sheet]);
  useEffect(() => {
    if (!sheet || !outlineRef.current) return;
    const one = (s) => { const it = s?.kind === "county" ? sheet.byId.get(s.id) : null; return it ? { getAttribute: () => it.d } : null; };
    outlineRef.current(one(state.hover), one(state.pinned));
  }, [sheet, state.hover, state.pinned]);

  return (
    <div ref={boxRef} className="mini-map" style={{ aspectRatio: `${width} / ${height}` }}>
      {sheet && <canvas ref={canvasRef} role="img" aria-label={ariaLabel} />}
      {sheet && <svg ref={svgRef} viewBox={`0 0 ${width} ${height}`} aria-hidden="true" />}
    </div>
  );
}

export default memo(CountyMini);
