// Home: full-bleed landing page. Hero (aurora + kinetic headline), what the project is, how to use it, the six questions.
import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { CONDITIONS, QUESTION_TABS } from "../lib/constants.js";
import { useData } from "../data/DataProvider.jsx";
import { SilkAurora } from "@/components/ui/silk-aurora";
import { KineticTextReveal } from "@/components/ui/kinetic-text-reveal";
import CountUp from "../components/CountUp.jsx";
import SpiralExplorer from "../components/SpiralExplorer.jsx";

const LEAD = "Explore where chronic disease and social vulnerability meet, from every US county down to census tracts.";
const AURORA = { baseColor: "#04131a", midColor: "#0a2a33", sheenColor: "#d2fbee", accentColor: "#5fe0d4" };

function webglOk() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl") || c.getContext("experimental-webgl"));
  } catch { return false; }
}

function Hero({ go }) {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const [live, setLive] = useState(true);   // false while offscreen: the aurora is unmounted so it stops drawing
  const gl = useMemo(webglOk, []);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setLive(e.isIntersecting), { rootMargin: "80px" });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  const later = (delay) => ({ initial: { opacity: 0, y: reduce ? 0 : 14 }, animate: { opacity: 1, y: 0 }, transition: { delay: reduce ? 0 : delay, duration: reduce ? 0.01 : 0.7, ease: [0.22, 1, 0.36, 1] } });
  return (
    <section className="home-hero" ref={ref}>
      <div className="home-hero-bg" aria-hidden="true">
        {gl && live && <SilkAurora {...AURORA} speed={reduce ? 0 : 0.8} className="!min-h-0 !h-full" />}
      </div>
      <div className="home-hero-scrim" aria-hidden="true" />
      <div className="wrap home-hero-in">
        <h1 className="home-h1">
          <KineticTextReveal text="Chronic disease and social vulnerability" splitBy="words" delay={0.15}
            maskClassName="pb-[0.22em] -mb-[0.22em]" />
        </h1>
        <motion.p className="lead" {...later(1.1)}>{LEAD}</motion.p>
        <motion.div className="hero-row" {...later(1.3)}>
          <button className="btn-primary" onClick={() => go("overview")}>Start with the map</button>
          <button className="btn-ghost" onClick={() => document.getElementById("six")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" })}>
            See the six questions
          </button>
        </motion.div>
      </div>
      <span className="scroll-cue" aria-hidden="true"><span /></span>
    </section>
  );
}

function Stat({ value, label }) {
  return (
    <div className="home-stat">
      <strong><CountUp value={value} /></strong>
      <span>{label}</span>
    </div>
  );
}

const reveal = { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "-60px" }, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } };

export default function Home({ go }) {
  const data = useData();
  const reduce = useReducedMotion();
  const withEstimates = useMemo(() => data.counties.filter((c) => CONDITIONS.some((k) => c[k.key] != null)).length, [data.counties]);
  const R = reduce ? { initial: false } : reveal;
  const base = import.meta.env.BASE_URL;
  return (
    <div className="home">
      <Hero go={go} />

      <section className="home-sec wrap">
        <motion.div className="home-about" {...R}>
          <h2>What this project is</h2>
          <p>
            BioVis maps how chronic disease prevalence (CDC PLACES, 2025 release) lines up with social vulnerability
            (CDC/ATSDR SVI, 2022), for every US county and for census tracts.
          </p>
          <p>
            The prevalence values are modeled estimates, and every question asks about association, not cause.
          </p>
        </motion.div>
        <motion.div className="home-stats" {...R}>
          <Stat value={withEstimates} label="counties with estimates" />
          <Stat value={data.nycTracts.length} label="NYC tracts" />
          <Stat value={data.usTracts.length} label="US tracts" />
          <Stat value={CONDITIONS.length} label="conditions" />
          <Stat value={QUESTION_TABS.length} label="questions" />
        </motion.div>
      </section>

      <section className="home-sec wrap">
        <motion.h2 {...R}>How to use it</motion.h2>
        <ol className="home-steps">
          {["Explore the map.", "Follow the six questions.", "Hover, brush, click to pin."].map((t, i) => (
            <motion.li key={t} {...R} transition={{ ...(R.transition || {}), delay: reduce ? 0 : i * 0.08 }}>
              <span className="home-step-n">{i + 1}</span>{t}
            </motion.li>
          ))}
        </ol>
      </section>

      <section className="home-sec wrap" id="six">
        <motion.h2 {...R}>The six questions</motion.h2>
        <SpiralExplorer go={go} />
        <ul className="qcards">
          {QUESTION_TABS.map((q, i) => (
            <motion.li key={q.id} {...R} transition={{ ...(R.transition || {}), delay: reduce ? 0 : (i % 3) * 0.08 }}>
              <a className="qcard" href={`#${q.id}`}>
                <img src={`${base}previews/${q.id}.webp`} alt="" loading="lazy" decoding="async" width="960" height="600" />
                <span className="qcard-body">
                  <span className="qcard-q">{q.short}</span>
                  <span className="qcard-text">{q.question}</span>
                  <span className="qcard-meta">{q.unit} · {q.geo}</span>
                </span>
              </a>
            </motion.li>
          ))}
        </ul>
      </section>
    </div>
  );
}
