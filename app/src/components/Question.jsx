// Same layout for every question tab (plan.md section 2):
// question, who built it, one-line answer, D3 view(s), what it shows, how to read it, caveats.
// "What it shows" is always open and sits right under the charts: it is the page's main text.
// Each point is a string or [lead, text]; the lead is printed in bold so the list can be skimmed.
// "How to read it" and "Caveats" are folds. Sections fade in once when scrolled to.
import { motion, useReducedMotion } from "framer-motion";
import ScrollIndex from "@/components/ui/scroll-index";

function Point({ item }) {
  if (Array.isArray(item)) return <li><strong>{item[0]}</strong> {item[1]}</li>;
  return <li>{item}</li>;
}

export default function Question({ title, by, question, answer, read, shows = [], caveats = [], children }) {
  const reduce = useReducedMotion();
  const R = reduce ? {} : { initial: { opacity: 0, y: 20 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "-40px" }, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } };
  return (
    <ScrollIndex>
    <article className="question">
      <h1 className="question-title">{title}</h1>
      <h2 className="question-text">{question}</h2>
      {by && <p className="question-by">Built by {by}</p>}
      <motion.div className="answer" data-si="Answer" {...R}><p><strong>Short answer.</strong> {answer}</p></motion.div>
      <div className="views" data-si="Charts">{children}</div>
      {shows.length > 0 && (
        <motion.section className="shows" data-si="What it shows" {...R}>
          <h2 className="shows-title">What it shows</h2>
          <ul>{shows.map((s, i) => <Point key={i} item={s} />)}</ul>
        </motion.section>
      )}
      {read && (
        <motion.details className="fold" data-si="How to read it" {...R}>
          <summary>How to read it</summary>
          <p>{read}</p>
        </motion.details>
      )}
      {caveats.length > 0 && (
        <motion.details className="fold caveats" data-si="Caveats" {...R}>
          <summary>Caveats</summary>
          <ul>{caveats.map((s, i) => <li key={i}>{s}</li>)}</ul>
        </motion.details>
      )}
    </article>
    </ScrollIndex>
  );
}
