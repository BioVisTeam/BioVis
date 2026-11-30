// D3 for review. Used by: the Overview tract canvas and the Q1 small-multiple canvases. Encodes: hatch and dot fills for missing data.
// Helper called from the canvas drawing code.
// ---
// One canvas pattern per SVG pattern id (see patterns.js), drawn at S pixels per unit.
import { MISSING, MISSING_LINE, SURFACE } from "../../app/src/lib/constants.js";
import { FILL_MISSING, FILL_DOTS, FILL_SMALL } from "./patterns.js";

export function makePatterns(ctx, S) {
  const tile = (draw) => {
    const c = document.createElement("canvas"); c.width = c.height = 6 * S;
    const x = c.getContext("2d"); x.scale(S, S); draw(x);
    return ctx.createPattern(c, "repeat");
  };
  const hatch = (bg, line, w) => tile((x) => {
    x.fillStyle = bg; x.fillRect(0, 0, 6, 6); x.strokeStyle = line; x.lineWidth = w;
    x.beginPath(); for (const d of [-6, 0, 6]) { x.moveTo(d, 6); x.lineTo(d + 6, 0); } x.stroke();
  });
  return {
    [FILL_MISSING]: hatch(MISSING, MISSING_LINE, 2),
    [FILL_SMALL]: hatch(SURFACE, "#c9e6e6", 1.6),
    [FILL_DOTS]: tile((x) => { x.fillStyle = SURFACE; x.fillRect(0, 0, 6, 6); x.fillStyle = MISSING_LINE; x.beginPath(); x.arc(3, 3, 1.2, 0, 7); x.fill(); }),
  };
}
