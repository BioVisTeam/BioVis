// Key findings: one page that sums up the six questions, then the limits and the division of work.
// Every number here is the default view of its question page (see the "What it shows" lists there).
import { motion, useReducedMotion } from "framer-motion";
import { QBY, TEAM } from "../lib/constants.js";
import { useAppState } from "../state/AppState.jsx";

const FINDINGS = [
  {
    q: "q1",
    head: "Chronic disease is unevenly spread across US counties, and the highest rates cluster in the South.",
    text: "For every condition the highest county is 2.5 to 4.7 times the lowest. Diabetes ranges from 6.0% to 23.8% (median 10.7%). Georgia and Mississippi are among the five states with the most top-fifth counties for all five conditions, and a few counties, led by Oglala Lakota, SD, top several lists at once.",
  },
  {
    q: "q2",
    head: "A county average hides large differences between neighbourhoods.",
    text: "Manhattan's diabetes value is 8.9%, but its tracts run from 1.7% to 28.8%, and 54% of them are more than 3 points away from it. Across NYC, 36% of tracts are more than 3 points from their county's diabetes value. A county number alone hides tracts far above or below it.",
  },
  {
    q: "q3",
    head: "More socially vulnerable counties tend to have more chronic disease.",
    text: "Overall SVI and prevalence are positively associated for all five conditions: strongest for diabetes (rho 0.75), weakest for obesity (0.34). In NYC, the Bronx has the highest SVI and the highest prevalence of every condition, while Manhattan is lowest.",
  },
  {
    q: "q4",
    head: "Socioeconomic status shows the strongest association of the four SVI themes.",
    text: "SVI theme 1 (socioeconomic) shows the strongest pairwise correlation with every condition (0.38 to 0.79). The racial and ethnic minority status theme is associated with diabetes (0.51) but near zero for obesity and COPD. The themes overlap, so these correlations do not show the independent effect of any one theme.",
  },
  {
    q: "q5",
    head: "The highest rate and the most people are different places.",
    text: "Among 2,210 NYC tracts, 129 are in the top 10% for diabetes rate but not for the number of affected adults, compared with 97 that are in the top 10% for both. A rate map and a count map would send attention to different tracts.",
  },
  {
    q: "q6",
    head: "Which places are flagged depends on how you ask.",
    text: "Each criterion (rate, affected adults, SVI) alone picks about 8,000 US tracts, but only 1,191 meet all three. Requiring any one, two or all three criteria gives 17,433, 5,318 or 1,191 tracts. Any list of places for closer review is a choice, and the choice should be stated.",
  },
];

const LIMITS = [
  "Associations, not causes. Nothing here shows that vulnerability causes disease.",
  "PLACES values are modeled estimates, not counted cases, and some PLACES model inputs (poverty, age, race and ethnicity) are also SVI variables, so some of the association may partly reflect those shared inputs. County-level associations do not necessarily hold for individuals.",
  "Correlations weight every county equally, not every resident.",
  "County maps and correlations use age-adjusted values; tract views use crude values. Q2 compares tracts with the county's crude value, so age-adjusted and crude values are never mixed.",
  "PLACES 2025 and SVI 2022 (ACS 2018-2022) cover different periods. Kentucky, Pennsylvania and Loving County, TX have no PLACES estimate.",
];

export default function Findings() {
  const { set } = useAppState();
  const reduce = useReducedMotion();
  const R = reduce ? {} : { initial: { opacity: 0, y: 18 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "-40px" }, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } };
  return (
    <article className="findings">
      <header className="page-head">
        <p className="question-title">Key findings</p>
        <h1 className="question-text">What the six questions add up to</h1>
        <p className="lead">
          Chronic disease follows social vulnerability, most of all its socioeconomic side, but the picture depends on the
          scale you look at and on what you count.
        </p>
      </header>

      <ol className="findings-list">
        {FINDINGS.map((f, i) => (
          <motion.li key={f.q} className="finding" {...R}>
            <span className="finding-n" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
            <div className="finding-body">
              <h2>{f.head}</h2>
              <p>{f.text}</p>
              <button className="link-btn" onClick={() => set({ tab: f.q, hover: null })}>
                {QBY[f.q].short}. {QBY[f.q].label} →
              </button>
            </div>
          </motion.li>
        ))}
      </ol>

      <section className="findings-sec">
        <h2>Taken together</h2>
        <p>
          The national views (Q1, Q3, Q4) show a consistent gradient: counties that are poorer and more vulnerable report
          more chronic disease, and this is strongest for diabetes. The NYC views (Q2, Q5) show that the gradient runs
          inside cities too, and that county estimates and rates alone can hide tracts where many affected adults live. Q6 turns this
          into a screen and shows that its result is only as good as the criteria behind it.
        </p>
      </section>

      <section className="findings-sec">
        <h2>Limits</h2>
        <ul>{LIMITS.map((l) => <li key={l}>{l}</li>)}</ul>
      </section>

      <section className="findings-sec">
        <h2>Who built what</h2>
        <dl className="team">
          {TEAM.map((t) => (
            <div key={t.name} className="team-row">
              <dt>{t.name}</dt>
              <dd>{t.work}</dd>
            </div>
          ))}
        </dl>
        <p className="muted">All three members worked together on the questions, the design and the reports. AI use is listed on the AI use page.</p>
      </section>
    </article>
  );
}
