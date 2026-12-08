"use client";
// Componentry ScrollChoreography (MIT, see app/THIRD_PARTY.md), adapted for BioVis:
// tiles with captions, an overlay that fades in at the end, and a one-shot onComplete.
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { useRef } from "react";
import { cn } from "@/lib/utils";

// Reading order (Z): top-left, top-right, bottom-left, bottom-right. The hero (the next page) is top-left,
// so the grid reads in page order. Tiles hold their corners, then gather at the centre; they never swap places.
const POS = ["topLeft", "topRight", "bottomLeft", "bottomRight"];
const HERO = "topLeft";

export function ScrollChoreography({ className, tiles, children, onComplete }) {
  const containerRef = useRef(null);
  const reduce = useReducedMotion();

  const { scrollYProgress } = useScroll({ target: containerRef, offset: ["start", "end"] });

  // onComplete uses the RAW progress. It arms only after progress was seen below .9 since mount, fires
  // once on a gradual downward pass through .985 (a jump from far below .8 does not count), and re-arms below .9.
  const armed = useRef(false);
  const last = useRef(0);
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const prev = last.current;
    last.current = v;
    if (v < 0.9) { armed.current = true; return; }
    if (armed.current && v >= 0.985 && v > prev && prev >= 0.8) {
      armed.current = false;
      onComplete?.();
    }
  });

  const smooth = useSpring(scrollYProgress, { stiffness: 400, damping: 50, mass: 1.2, restDelta: 0.001 });
  const p = reduce ? scrollYProgress : smooth;

  const xL = "-22vw", xR = "22vw", yT = "-21vh", yB = "21vh";
  const K = [0, 0.35, 0.65, 1];
  const tlX = useTransform(p, K, [xL, xL, "0vw", "0vw"]);
  const tlY = useTransform(p, K, [yT, yT, "0vh", "0vh"]);
  const trX = useTransform(p, K, [xR, xR, "0vw", "0vw"]);
  const trY = useTransform(p, K, [yT, yT, "0vh", "0vh"]);
  const blX = useTransform(p, K, [xL, xL, "0vw", "0vw"]);
  const blY = useTransform(p, K, [yB, yB, "0vh", "0vh"]);
  const brX = useTransform(p, K, [xR, xR, "0vw", "0vw"]);
  const brY = useTransform(p, K, [yB, yB, "0vh", "0vh"]);
  const heroW = useTransform(p, [0.65, 0.7, 0.9, 1], ["40vw", "40vw", "100vw", "100vw"]);
  const heroH = useTransform(p, [0.65, 0.7, 0.9, 1], ["40vh", "40vh", "100vh", "100vh"]);
  const heroR = useTransform(p, [0.7, 0.9], [18, 0]);
  const under = useTransform(p, [0.75, 0.85], [1, 0]);
  const overlay = useTransform(p, [0.85, 1], [0, 1]);
  const overlayEvents = useTransform(p, (v) => (v > 0.9 ? "auto" : "none"));

  const motionFor = { topLeft: [tlX, tlY, 40], topRight: [trX, trY, 30], bottomLeft: [blX, blY, 20], bottomRight: [brX, brY, 10] };

  return (
    <div ref={containerRef} className={cn("choreo", className)}>
      <div className="choreo-stick">
        {POS.map((k) => {
          const t = tiles[k];
          const [x, y, z] = motionFor[k];
          const hero = k === HERO;
          return (
            <motion.div key={k} className="choreo-tile" aria-hidden="true"
              style={{ x, y, zIndex: z, ...(hero ? { width: heroW, height: heroH, borderRadius: heroR } : { opacity: under }) }}>
              <img src={t.src} alt={t.alt ?? ""} className="choreo-img" decoding="async" />
              {t.label && <motion.span className="choreo-label" style={hero ? { opacity: under } : undefined}>{t.label}</motion.span>}
            </motion.div>
          );
        })}
        {children && (
          <motion.div className="choreo-overlay" style={{ opacity: overlay, pointerEvents: overlayEvents }}>
            {children}
          </motion.div>
        )}
      </div>
    </div>
  );
}
