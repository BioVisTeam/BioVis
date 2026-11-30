// D3 for review. Used by: Q6. Encodes: UpSet-style overlap bars with a dot matrix.
// D3: band and linear scales, data joins for bars and dots. React owns the container; D3 draws inside useEffect.
// ---
// Q6 overlap bars (UpSet style): one bar per non-empty combination of criteria,
// with a dot matrix underneath showing which criteria each bar uses.
import { useEffect, useRef } from "react";
import * as d3 from "d3";
import { BAR, MISSING } from "../../app/src/lib/constants.js";
import { dur } from "../shared/motion.js";

const W = 560, H = 330, M = { t: 24, r: 12, b: 84, l: 150 };
const ROWS = [
  { key: "P", label: "Prevalence" },
  { key: "C", label: "Affected adults" },
  { key: "S", label: "SVI" },
];
const COMBOS = ["P", "C", "S", "PC", "PS", "CS", "PCS"];

export default function OverlapBars({ overlap, ariaLabel }) {
  const ref = useRef(null);
  const prev = useRef(new Map());   // combo key -> { cx, y } of the last drawn bar, so changes animate from there
  // The effect depends on the counts, not on the object, so unrelated renders do not replay the animation.
  const sig = COMBOS.map((k) => overlap[k] || 0).join(",");
  useEffect(() => {
    const svg = d3.select(ref.current);
    svg.selectAll("*").remove();
    svg.attr("viewBox", `0 0 ${W} ${H}`);
    const items = COMBOS.map((k) => ({ key: k, count: overlap[k] || 0 }))
      .sort((a, b) => b.count - a.count);
    const cw = (W - M.l - M.r) / items.length;
    const barBottom = H - M.b - 80;
    const y = d3.scaleLinear().domain([0, d3.max(items, (d) => d.count) || 1]).range([barBottom, M.t + 14]);
    const old = prev.current, next = new Map();
    const t = () => d3.transition().duration(dur(600)).ease(d3.easeCubicOut);

    items.forEach((d, i) => {
      const cx = M.l + cw * i + cw / 2;
      const from = old.get(d.key) || { cx, y: barBottom, count: 0 };
      next.set(d.key, { cx, y: y(d.count), count: d.count });
      // One group per column, drawn relative to its centre, so the bar and its dots slide together.
      const col = svg.append("g").attr("transform", `translate(${from.cx},0)`);
      col.transition(t()).attr("transform", `translate(${cx},0)`);
      col.append("rect").attr("x", -cw * 0.3).attr("y", from.y).attr("width", cw * 0.6)
        .attr("height", barBottom - from.y).attr("fill", BAR)
        .transition(t()).attr("y", y(d.count)).attr("height", barBottom - y(d.count));
      col.append("text").attr("y", from.y - 4).attr("text-anchor", "middle").attr("font-size", 11)
        .text(from.count.toLocaleString("en-US"))
        .transition(t()).attr("y", y(d.count) - 4)
        .textTween(() => (u) => Math.round(from.count + (d.count - from.count) * u).toLocaleString("en-US"));
      const members = [...d.key];
      const yBase = H - M.b - 80 + 22;
      const rowY = (k) => yBase + ROWS.findIndex((r) => r.key === k) * 18;
      if (members.length > 1) {
        col.append("line").attr("x1", 0).attr("x2", 0)
          .attr("y1", rowY(members[0])).attr("y2", rowY(members[members.length - 1])).attr("stroke", BAR).attr("stroke-width", 2);
      }
      ROWS.forEach((r) => {
        col.append("circle").attr("cx", 0).attr("cy", rowY(r.key)).attr("r", 5)
          .attr("fill", members.includes(r.key) ? BAR : MISSING);
      });
    });
    prev.current = next;
    ROWS.forEach((r) => {
      svg.append("text").attr("x", M.l - 10).attr("y", H - M.b - 80 + 26 + ROWS.findIndex((x) => x.key === r.key) * 18)
        .attr("text-anchor", "end").attr("font-size", 11).text(r.label);
    });
    svg.append("text").attr("x", 0).attr("y", 14).attr("text-anchor", "start").attr("font-size", 11)
      .text("Tracts meeting exactly this set of criteria");
    return () => { svg.selectAll("*").interrupt(); };
  }, [sig]); // eslint-disable-line react-hooks/exhaustive-deps
  return <svg ref={ref} className="chart overlap" role="img" aria-label={ariaLabel} />;
}
