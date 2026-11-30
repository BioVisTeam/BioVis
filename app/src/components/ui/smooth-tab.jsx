// Adapted from KokonutUI smooth-tab (MIT, https://github.com/kokonut-labs/kokonutui): the sliding-indicator
// tab control only, without the swipe panels. Used as a single-select picker, so the ARIA role is a
// radio group (a tablist would need tab panels). Controlled: pass `value` and `onChange(id)`.
import { useEffect, useLayoutEffect, useRef } from "react";
import { animate, useMotionValue } from "framer-motion";
import { cn } from "@/lib/utils";

const SPRING = { type: "spring", stiffness: 420, damping: 38 };
const lerp = (a, b, t) => a + (b - a) * t;

/** The indicator rectangle at a fractional tab position. */
function indicatorRect(rects, p) {
  const last = rects.length - 1;
  if (last < 0) return null;
  const q = Math.min(Math.max(p, 0), last);
  const i = Math.min(Math.floor(q), Math.max(last - 1, 0));
  const a = rects[i], b = rects[Math.min(i + 1, last)], t = q - i;
  return { left: lerp(a.left, b.left, t), width: lerp(a.width, b.width, t), top: lerp(a.top, b.top, t), height: lerp(a.height, b.height, t) };
}

export default function SmoothTab({ items, value, onChange, label, className }) {
  const count = items.length;
  const selected = Math.max(items.findIndex((it) => it.id === value), 0);
  const progress = useMotionValue(selected);
  const listRef = useRef(null), overlayRef = useRef(null);
  const tabRefs = useRef([]);
  const rects = useRef([]), size = useRef({ width: 0, height: 0 });
  const anim = useRef(null);

  const paint = (p) => {
    const overlay = overlayRef.current, r = indicatorRect(rects.current, p);
    if (!overlay || !r) return;
    const right = size.current.width - r.left - r.width, bottom = size.current.height - r.top - r.height;
    overlay.style.clipPath = `inset(${r.top}px ${right}px ${bottom}px ${r.left}px round 10px)`;
  };

  // Measure the tabs before paint, and again on resize and font load.
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    let alive = true;
    const measure = () => {
      if (!alive) return;
      const box = list.getBoundingClientRect();
      size.current = { width: box.width, height: box.height };
      rects.current = tabRefs.current.slice(0, count).map((tab) => {
        const r = tab?.getBoundingClientRect();
        return r ? { left: r.left - box.left, width: r.width, top: r.top - box.top, height: r.height } : { left: 0, width: 0, top: 0, height: 0 };
      });
      paint(progress.get());
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(list);
    document.fonts?.ready.then(measure).catch(() => {});
    return () => { alive = false; ro.disconnect(); };
  }, [count, items, progress]);

  useEffect(() => progress.on("change", paint), [progress]);

  // Follow the controlled value; reduced motion jumps.
  useEffect(() => {
    anim.current?.stop();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) progress.jump(selected);
    else anim.current = animate(progress, selected, SPRING);
    return () => anim.current?.stop();
  }, [selected, progress]);

  const onKeyDown = (e, i) => {
    const next = { ArrowRight: (i + 1) % count, ArrowDown: (i + 1) % count, ArrowLeft: (i - 1 + count) % count, ArrowUp: (i - 1 + count) % count, Home: 0, End: count - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    tabRefs.current[next]?.focus();
    onChange?.(items[next].id);
  };

  return (
    <div className={cn("stab", className)} role="radiogroup" aria-label={label} ref={listRef}>
      {items.map((it, i) => (
        <button key={it.id} type="button" role="radio" aria-checked={i === selected} tabIndex={i === selected ? 0 : -1}
          className="stab-tab" ref={(el) => { tabRefs.current[i] = el; }}
          onClick={() => onChange?.(it.id)} onKeyDown={(e) => onKeyDown(e, i)}>
          {it.title}
        </button>
      ))}
      {/* The same labels in the active colour, clipped to the indicator: each label is exact at every point of the slide. */}
      <div className="stab-overlay" aria-hidden="true" ref={overlayRef} style={{ clipPath: "inset(0 100% 0 0)" }}>
        {items.map((it) => <span key={it.id} className="stab-tab">{it.title}</span>)}
      </div>
    </div>
  );
}
