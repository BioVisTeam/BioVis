// 3D question explorer: the six previews on a spiral, the active question beside it as plain HTML.
// Skipped (the card list below it is the whole UI) for reduced motion, narrow screens and no WebGL.
// three and react-three-fiber load as a separate chunk, only once the section is near the viewport.
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { QUESTION_TABS } from "../lib/constants.js";

const Spiral = lazy(() => import("@/components/ui/spiral-3d-slider"));

function supported() {
  try {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || window.innerWidth < 768) return false;
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl") || c.getContext("experimental-webgl"));
  } catch { return false; }
}

export default function SpiralExplorer({ go }) {
  const ref = useRef(null);
  const ok = useMemo(supported, []);
  const [near, setNear] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const [i, setI] = useState(0);
  const api = useRef(null);
  const base = import.meta.env.BASE_URL;
  const items = useMemo(() => QUESTION_TABS.map((q) => ({ src: `${base}previews/${q.id}.webp`, alt: `${q.short} preview` })), [base]);
  useEffect(() => {
    if (!ok) return;
    const far = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "600px" });
    const vis = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting));
    far.observe(ref.current); vis.observe(ref.current);
    return () => { far.disconnect(); vis.disconnect(); };
  }, [ok]);
  if (!ok) return null;
  const q = QUESTION_TABS[i];
  return (
    <div className="explorer" ref={ref}>
      <div className="explorer-stage">
        {near && (
          <Suspense fallback={null}>
            <Spiral items={items} active={onScreen} onActive={setI} apiRef={api}
              ariaLabel="The six questions on a spiral. Use the arrow keys, drag, or the buttons to move." />
          </Suspense>
        )}
      </div>
      <div className="explorer-info">
        <span className="qcard-q">{q.short}</span>
        <p className="explorer-q" aria-live="polite">{q.question}</p>
        <p className="muted">{q.unit} · {q.geo}</p>
        <div className="explorer-btns">
          <button className="btn-primary" onClick={() => go(q.id)}>Open {q.short}</button>
          <button aria-label="Previous question" onClick={() => api.current?.move(-1)}>Previous</button>
          <button aria-label="Next question" onClick={() => api.current?.move(1)}>Next</button>
        </div>
      </div>
    </div>
  );
}
