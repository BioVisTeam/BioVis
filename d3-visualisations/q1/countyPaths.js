// D3 for review. Used by: Q1 and Q6 county maps (CountyChoro, CountyMini). Encodes: nothing itself, it caches the county outlines.
// D3: d3-geo Albers projection and path, computed once per geo and size.
// ---
// Projecting about 3,100 counties costs hundreds of milliseconds, so the path strings are cached at module
// level: WeakMap(geo) -> Map("WxH") -> [{ id, d }]. The bounds are projected once and every size is fitted from
// them (same result as fitSize). warmCountyPaths fills the cache in idle slices after the data loads; a map that
// is needed earlier finishes the remaining slices synchronously.
import * as d3 from "d3";

const SLICE = 150; // features per slice
const store = new WeakMap();

const state = (geo) => {
  if (!store.has(geo)) {
    const ref = d3.geoAlbersUsa().scale(150).translate([0, 0]);
    store.set(geo, { refPath: d3.geoPath(ref), bi: 0, b: [[Infinity, Infinity], [-Infinity, -Infinity]], boundsDone: false, sizes: new Map() });
  }
  return store.get(geo);
};

function stepBounds(g, geo) {
  const end = Math.min(geo.features.length, g.bi + SLICE);
  for (let i = g.bi; i < end; i++) {
    const [[x0, y0], [x1, y1]] = g.refPath.bounds(geo.features[i]);
    const b = g.b;
    if (x0 < b[0][0]) b[0][0] = x0; if (y0 < b[0][1]) b[0][1] = y0;
    if (x1 > b[1][0]) b[1][0] = x1; if (y1 > b[1][1]) b[1][1] = y1;
  }
  g.bi = end;
  g.boundsDone = end >= geo.features.length;
}

function entry(g, w, h) {
  const key = `${w}x${h}`;
  if (!g.sizes.has(key)) {
    const [[x0, y0], [x1, y1]] = g.b;
    const k = Math.min(w / (x1 - x0), h / (y1 - y0));
    const proj = d3.geoAlbersUsa().scale(150 * k).translate([(w - k * (x1 + x0)) / 2, (h - k * (y1 + y0)) / 2]);
    g.sizes.set(key, { path: d3.geoPath(proj).digits(1), items: [], byId: new Map(), i: 0, done: false });
  }
  return g.sizes.get(key);
}

function step(e, geo, n) {
  const end = Math.min(geo.features.length, e.i + n);
  for (let i = e.i; i < end; i++) {
    const f = geo.features[i];
    const item = { id: f.properties.GEOID, d: e.path(f) || "" };
    e.items.push(item); e.byId.set(item.id, item);
  }
  e.i = end;
  e.done = end >= geo.features.length;
}

// Synchronous: finishes whatever is left for this size and returns { items, byId }.
export function getCountyPaths(geo, w, h) {
  const g = state(geo);
  while (!g.boundsDone) stepBounds(g, geo);
  const e = entry(g, w, h);
  while (!e.done) step(e, geo, SLICE);
  return e;
}

const idle = (fn) => (window.requestIdleCallback ? window.requestIdleCallback(fn, { timeout: 400 }) : setTimeout(fn, 16));

export function warmCountyPaths(geo, sizes) {
  const g = state(geo);
  const queue = [...sizes];
  const tick = () => {
    if (!g.boundsDone) stepBounds(g, geo);
    else {
      while (queue.length && entry(g, ...queue[0]).done) queue.shift();
      if (!queue.length) return;
      step(entry(g, ...queue[0]), geo, SLICE);
    }
    idle(tick);
  };
  idle(tick);
}
