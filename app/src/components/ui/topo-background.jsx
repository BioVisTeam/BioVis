// Adapted from KokonutUI topo-background (MIT, https://github.com/kokonut-labs/kokonutui): drifting
// topographic contour lines, traced with marching squares on a seeded noise field. Trimmed for a page
// backdrop: no cursor hill, ripples or elevation labels; DPR capped at 1.5; about 30 fps; paused while
// the tab is hidden, and (with `pauseOnScroll`) while the page is scrolling; one static frame for reduced motion.
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

const CELL = 14;               // field sample spacing, CSS px
const TERRAIN_SCALE = 380;     // width of a hill, px
const INDEX_EVERY = 5;         // every fifth line is drawn heavier
const FRAME_MS = 33;           // ~30 fps
const MAX_DPR = 1.5;

/** Seeded 3D gradient noise (Ken Perlin's improved noise), about -1 to 1. */
function createNoise(seed) {
  const p = Array.from({ length: 256 }, (_, i) => i);
  let state = seed >>> 0 || 1;
  const random = () => { state = (state * 1664525 + 1013904223) >>> 0; return state / 4294967296; };
  for (let i = 255; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
  const perm = new Uint8Array(512);
  for (let i = 0; i < 512; i++) perm[i] = p[i & 255];
  const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
  const lerp = (a, b, t) => a + (b - a) * t;
  const grad = (hash, x, y, z) => {
    const h = hash & 15, u = h < 8 ? x : y;
    let v = z;
    if (h < 4) v = y; else if (h === 12 || h === 14) v = x;
    return ((h & 1) === 0 ? u : -u) + ((h & 2) === 0 ? v : -v);
  };
  return (x, y, z) => {
    const X = Math.floor(x) & 255, Y = Math.floor(y) & 255, Z = Math.floor(z) & 255;
    const fx = x - Math.floor(x), fy = y - Math.floor(y), fz = z - Math.floor(z);
    const u = fade(fx), v = fade(fy), w = fade(fz);
    const A = perm[X] + Y, AA = perm[A] + Z, AB = perm[A + 1] + Z;
    const B = perm[X + 1] + Y, BA = perm[B] + Z, BB = perm[B + 1] + Z;
    return lerp(
      lerp(lerp(grad(perm[AA], fx, fy, fz), grad(perm[BA], fx - 1, fy, fz), u), lerp(grad(perm[AB], fx, fy - 1, fz), grad(perm[BB], fx - 1, fy - 1, fz), u), v),
      lerp(lerp(grad(perm[AA + 1], fx, fy, fz - 1), grad(perm[BA + 1], fx - 1, fy, fz - 1), u), lerp(grad(perm[AB + 1], fx, fy - 1, fz - 1), grad(perm[BB + 1], fx - 1, fy - 1, fz - 1), u), v),
      w,
    );
  };
}

/** The segment a contour draws through one cell. Corner bits: top-left 8, top-right 4, bottom-right 2, bottom-left 1. */
function cellSegments(path, index, { x0, y0, x1, y1 }, { top, right, bottom, left }) {
  const line = (ax, ay, bx, by) => { path.moveTo(ax, ay); path.lineTo(bx, by); };
  switch (index) {
    case 1: case 14: line(x0, left, bottom, y1); break;
    case 2: case 13: line(bottom, y1, x1, right); break;
    case 3: case 12: line(x0, left, x1, right); break;
    case 4: case 11: line(top, y0, x1, right); break;
    case 6: case 9: line(top, y0, bottom, y1); break;
    case 7: case 8: line(x0, left, top, y0); break;
    case 5: line(x0, left, top, y0); line(bottom, y1, x1, right); break;
    case 10: line(top, y0, x1, right); line(x0, left, bottom, y1); break;
    default: break;
  }
}

function traceContours(field, cols, rows, interval, minor, major) {
  for (let j = 0; j < rows - 1; j++) {
    for (let i = 0; i < cols - 1; i++) {
      const a = field[j * cols + i], b = field[j * cols + i + 1], c = field[(j + 1) * cols + i + 1], d = field[(j + 1) * cols + i];
      const first = Math.ceil(Math.min(a, b, c, d) / interval), last = Math.floor(Math.max(a, b, c, d) / interval);
      if (first > last) continue;
      const x0 = i * CELL, y0 = j * CELL, box = { x0, y0, x1: x0 + CELL, y1: y0 + CELL };
      for (let level = first; level <= last; level++) {
        const t = level * interval;
        const index = (a > t ? 8 : 0) | (b > t ? 4 : 0) | (c > t ? 2 : 0) | (d > t ? 1 : 0);
        if (index === 0 || index === 15) continue;
        cellSegments(level % INDEX_EVERY === 0 ? major : minor, index, box, {
          top: x0 + CELL * ((t - a) / (b - a)), right: y0 + CELL * ((t - b) / (c - b)),
          bottom: x0 + CELL * ((t - d) / (c - d)), left: y0 + CELL * ((t - a) / (d - a)),
        });
      }
    }
  }
}

export default function TopoBackground({ className, interval = 0.07, speed = 1, seed = 26, pauseOnScroll = false }) {
  const canvasRef = useRef(null);
  const scrollFlag = useRef(pauseOnScroll);
  scrollFlag.current = pauseOnScroll;

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const noise = createNoise(seed);
    let width = 0, height = 0, cols = 0, rows = 0, field = new Float32Array(0), color = "";
    let time = 0, last = 0, lastPaint = 0, raf = 0, scrollingUntil = 0;

    const paint = () => {
      const z = time * 0.05, drift = time * 6;
      for (let j = 0; j < rows; j++) {
        const y = j * CELL;
        for (let i = 0; i < cols; i++) {
          const nx = (i * CELL + drift) / TERRAIN_SCALE, ny = y / TERRAIN_SCALE;
          field[j * cols + i] = noise(nx, ny, z) * 0.78 + noise(nx * 2.3 + 17.1, ny * 2.3 + 4.7, z * 1.4) * 0.22;
        }
      }
      const minor = new Path2D(), major = new Path2D();
      traceContours(field, cols, rows, interval, minor, major);
      ctx.clearRect(0, 0, width, height);
      ctx.strokeStyle = color;
      ctx.lineCap = "round";
      ctx.globalAlpha = 0.5; ctx.lineWidth = 0.75; ctx.stroke(minor);
      ctx.globalAlpha = 1; ctx.lineWidth = 1.1; ctx.stroke(major);
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      width = rect.width; height = rect.height;
      canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(width / CELL) + 1; rows = Math.ceil(height / CELL) + 1;
      field = new Float32Array(cols * rows);
      color = getComputedStyle(canvas).color;
      paint();
    };

    const frame = (now) => {
      raf = 0;
      if (document.hidden) return;
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;
      if (now >= scrollingUntil) { // a static frame while the page scrolls
        time += dt * speed;
        if (now - lastPaint >= FRAME_MS) { paint(); lastPaint = now; }
      }
      raf = requestAnimationFrame(frame);
    };
    const start = () => { if (!raf && !reduce && !document.hidden && speed > 0) { last = 0; raf = requestAnimationFrame(frame); } };
    const onVis = () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else start(); };
    const onScroll = () => { if (scrollFlag.current) scrollingUntil = performance.now() + 160; };

    resize();
    start();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf); ro.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("scroll", onScroll);
    };
  }, [interval, speed, seed]);

  return (
    <div className={cn("topo-bg", className)} aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  );
}
