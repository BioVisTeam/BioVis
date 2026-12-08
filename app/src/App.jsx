// Shell: header with the nav, and the active page. Each page is one file in src/tabs/.
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { PAGE_ORDER, QUESTION_TABS } from "./lib/constants.js";
import { useAppState } from "./state/AppState.jsx";
import TopoBackground from "@/components/ui/topo-background";
import Home from "./tabs/Home.jsx";
import NextPage from "./components/NextPage.jsx";
import Overview from "./tabs/Overview.jsx";
import Q1 from "./tabs/Q1.jsx";
import Q2 from "./tabs/Q2.jsx";
import Q3 from "./tabs/Q3.jsx";
import Q4 from "./tabs/Q4.jsx";
import Q5 from "./tabs/Q5.jsx";
import Q6 from "./tabs/Q6.jsx";
import Findings from "./tabs/Findings.jsx";
import Methods from "./tabs/Methods.jsx";
import AiUse from "./tabs/AiUse.jsx";

const PAGES = {
  home: Home, overview: Overview, q1: Q1, q2: Q2, q3: Q3, q4: Q4, q5: Q5, q6: Q6, findings: Findings, methods: Methods, ai: AiUse,
};
const NAV = [
  { id: "home", label: "Home" },
  { id: "overview", label: "Overview" },
  { id: "questions", label: "Questions" },
  { id: "findings", label: "Key findings" },
  { id: "methods", label: "Data & Methods" },
  { id: "ai", label: "AI use" },
];

// Questions menu. Open state is explicit: hover opens after 150ms, click toggles, Escape and
// outside clicks close, choosing an item closes and navigates. The panel touches the word's box.
function QuestionsMenu({ label, current, tab, go }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null), timer = useRef(0);
  const later = (v, ms) => { clearTimeout(timer.current); timer.current = setTimeout(() => setOpen(v), ms); };
  useEffect(() => {
    if (!open) return;
    const onDown = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === "Escape") { setOpen(false); ref.current?.querySelector(".nav-word")?.focus(); } };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("pointerdown", onDown); document.removeEventListener("keydown", onKey); };
  }, [open]);
  useEffect(() => () => clearTimeout(timer.current), []);
  const hoverable = (e) => e.pointerType === "mouse";
  return (
    <div className="nav-group" ref={ref}
      onPointerEnter={(e) => hoverable(e) && later(true, 150)}
      onPointerLeave={(e) => hoverable(e) && later(false, 250)}>
      <button className={current ? "nav-word current" : "nav-word"} aria-haspopup="true" aria-expanded={open}
        onClick={() => { clearTimeout(timer.current); setOpen((o) => !o); }}>
        {label}
      </button>
      <div className={open ? "nav-panel open" : "nav-panel"} role="menu"><div className="nav-panel-in">
        {QUESTION_TABS.map((q) => (
          <button key={q.id} role="menuitem" tabIndex={open ? 0 : -1} className={tab === q.id ? "nav-item current" : "nav-item"}
            onClick={() => { clearTimeout(timer.current); setOpen(false); go(q.id); }}>
            <span className="nav-item-q">{q.short}</span>
            <span>{q.label}</span>
          </button>
        ))}
      </div></div>
    </div>
  );
}

// Order of pages with a "Next" block at the bottom: home .. q6 (methods and AI use end the tour).
const NEXT = Object.fromEntries(PAGE_ORDER.slice(0, -2).map((id, i) => [id, PAGE_ORDER[i + 1]]));

// Sticky sub-navigation for the question pages and Key findings: it stays under the header while
// scrolling. The reading-progress line is its bottom edge.
const STEPS = [...QUESTION_TABS, { id: "findings", short: "Q1–6", label: "Key findings" }];

function Stepper({ tab, go }) {
  // On narrow screens the bar scrolls sideways: keep the current step in view.
  const ref = useRef(null);
  useEffect(() => {
    const nav = ref.current, cur = nav?.querySelector('[aria-current="page"]');
    if (!nav || !cur || nav.scrollWidth <= nav.clientWidth) return;
    nav.scrollTo({ left: cur.offsetLeft - (nav.clientWidth - cur.offsetWidth) / 2, behavior: "smooth" });
  }, [tab]);
  return (
    <LayoutGroup id="stepper">
      <nav className="stepper" aria-label="Questions" ref={ref}>
        {STEPS.map((q) => (
          <button key={q.id} className="step" aria-current={tab === q.id ? "page" : undefined} onClick={() => go(q.id)}>
            {tab === q.id && <motion.span layoutId="step-pill" className="step-pill" transition={{ type: "spring", stiffness: 420, damping: 38 }} />}
            <span className="step-q">{q.short}</span>
            <span className="step-label">{q.label}</span>
          </button>
        ))}
        <ScrollBar />
      </nav>
    </LayoutGroup>
  );
}

function ScrollBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 220, damping: 34, restDelta: 0.001 });
  return <motion.div className="scroll-bar" style={{ scaleX }} aria-hidden="true" />;
}

const pageVariants = {
  enter: ({ dir, reduce }) => (reduce ? { opacity: 0 } : { opacity: 0, y: 18 * dir }),
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } },
  exit: ({ dir, reduce }) => (reduce ? { opacity: 0, transition: { duration: 0.22 } } : { opacity: 0, y: -12 * dir, transition: { duration: 0.22, ease: "easeIn" } }),
};

export default function App() {
  const { state, set } = useAppState();
  const Page = PAGES[state.tab] || Home;
  const go = (id) => set({ tab: id, hover: null });
  const inQuestions = /^q\d$/.test(state.tab);
  const withStepper = inQuestions || state.tab === "findings";
  const reduce = !!useReducedMotion();
  // Direction: moving forward in the page order slides up, backward slides down.
  const idx = PAGE_ORDER.indexOf(state.tab);
  const prevIdx = useRef(idx);
  const dirRef = useRef(1);
  if (prevIdx.current !== idx) { dirRef.current = idx > prevIdx.current ? 1 : -1; prevIdx.current = idx; }
  const custom = { dir: dirRef.current, reduce };
  const next = NEXT[state.tab];
  return (
    <div className="app">
      <TopoBackground className="bg-scape" pauseOnScroll={inQuestions} />
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="site-header">
        <div className="wrap nav-row">
          <button className="brand" onClick={() => go("home")} aria-label="BioVis, go to Home">
            BioVis
          </button>
          <nav className="nav" aria-label="Main">
            {NAV.map((n) =>
              n.id === "questions" ? (
                <QuestionsMenu key={n.id} label={n.label} current={inQuestions} tab={state.tab} go={go} />
              ) : (
                <button key={n.id} className={state.tab === n.id ? "nav-word current" : "nav-word"}
                  aria-current={state.tab === n.id ? "page" : undefined} onClick={() => go(n.id)}>
                  {n.label}
                </button>
              ),
            )}
          </nav>
        </div>
      </header>
      <main id="main" className={state.tab === "home" ? "page page-home" : "page"}>
        {withStepper && <div className="stepper-dock"><div className="wrap"><Stepper tab={state.tab} go={go} /></div></div>}
        <AnimatePresence mode="wait" custom={custom} initial={false}
          onExitComplete={() => window.scrollTo({ top: 0, left: 0, behavior: "instant" })}>
          <motion.div key={state.tab} custom={custom} variants={pageVariants} initial="enter" animate="show" exit="exit">
            {state.tab === "home" ? <Page go={go} /> : <div className="wrap"><Page /></div>}
            {next && <NextPage next={next} go={go} />}
          </motion.div>
        </AnimatePresence>
      </main>
      <footer className="site-footer">
        <div className="wrap">
          <p>
            Associations, not causes. Modeled estimates from CDC PLACES 2025 and CDC/ATSDR SVI 2022.
            Run locally with <code>npm install</code>, then <code>npm run dev</code>.
          </p>
        </div>
      </footer>
    </div>
  );
}
