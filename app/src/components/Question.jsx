// Same layout for every question tab (plan.md section 2):
// question, one-line answer, D3 view(s), how to read it, what it shows, caveats.
// Sections fade in once when scrolled to; "How to read it" and "Caveats" are folds.
import { motion, useReducedMotion } from "framer-motion";
import ScrollIndex from "@/components/ui/scroll-index";

export default function Question({ title, question, answer, read, shows = [], caveats = [], children }) {
  const reduce = useReducedMotion();
  const R = reduce ? {} : { initial: { opacity: 0, y: 20 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "-40px" }, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } };
  return (
    <ScrollIndex>
    <article className="question">
      <h1 className="question-title">{title}</h1>
      <h2 className="question-text">{question}</h2>
      <motion.div className="answer" data-si="Answer" {...R}><p><strong>Short answer.</strong> {answer}</p></motion.div>
      <div className="views" data-si="Charts">{children}</div>
      {read && (
        <motion.details className="fold" data-si="How to read it" {...R}>
          <summary>How to read it</summary>
          <p>{read}</p>
        </motion.details>
      )}
      {shows.length > 0 && (
        <motion.details className="fold" open data-si="What it shows" {...R}>
          <summary>What it shows</summary>
          <ul>{shows.map((s, i) => <li key={i}>{s}</li>)}</ul>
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
