// Counts up to `value` with a D3 transition when it scrolls into view. Screen readers and reduced motion get the final value.
import { useEffect, useRef } from "react";
import * as d3 from "d3";
import { useReducedMotion } from "framer-motion";

const fmt = d3.format(",d");

export default function CountUp({ value }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el || reduce) { if (el) el.textContent = fmt(value); return; }
    el.textContent = "0";
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      d3.select(el).transition().duration(1400).ease(d3.easeCubicOut)
        .textTween(() => (t) => fmt(Math.round(value * t)));
    }, { threshold: 0.6 });
    io.observe(el);
    return () => { io.disconnect(); d3.select(el).interrupt(); el.textContent = fmt(value); };
  }, [value, reduce]);
  return (
    <>
      <span ref={ref} aria-hidden="true">{fmt(value)}</span>
      <span className="sr-only">{fmt(value)}</span>
    </>
  );
}
