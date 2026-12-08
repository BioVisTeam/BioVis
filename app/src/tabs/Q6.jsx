// Q6: how the set of "places for closer review" changes with the criterion and threshold.
// Selection runs on all US tracts. The map shows selected tracts per county (US) or
// individual NYC tracts (NYC scope). The wording is "places for closer review", never "priority of care".
import { useDeferredValue, useMemo } from "react";
import { QBY, COND_LABEL, CONDITIONS, BLUES, NYC_FIPS, SURFACE, NOT_SELECTED } from "../lib/constants.js";
import { FILL_DOTS, FILL_MISSING } from "../../../d3-visualisations/shared/patterns.js";
import { makeScale } from "../lib/scales.js";
import { fmtInt } from "../lib/format.js";
import { q6Compute } from "../lib/q6.js";
import { useAppState } from "../state/AppState.jsx";
import { useData, useNycGeo } from "../data/DataProvider.jsx";
import CountyChoro from "../../../d3-visualisations/q1/CountyChoro.jsx";
import TractChoro from "../../../d3-visualisations/q2/TractChoro.jsx";
import OverlapBars from "../../../d3-visualisations/q6/OverlapBars.jsx";
import Legend from "../components/Legend.jsx";
import HoverCard from "../components/HoverCard.jsx";
import Question from "../components/Question.jsx";
import Controls, { Control } from "../components/Controls.jsx";
import SmoothTab from "@/components/ui/smooth-tab";
import LiquidSlider from "@/components/ui/liquid-slider";

const NYC_SELECTED = BLUES[3];
const K_ITEMS = [1, 2, 3].map((n) => ({ id: String(n), title: `${n} ${n === 1 ? "(any)" : n === 3 ? "(all)" : "(at least)"}` }));
const SCOPE_ITEMS = [{ id: "US", title: "US (counties)" }, { id: "NYC", title: "NYC (tracts)" }];
const fmtX = (v) => String(v);

// The fixed baseline (diabetes, top 10%, k = 2) is the same on every visit: compute it once per dataset.
const baseCache = new WeakMap();
const baseOf = (tracts) => {
  if (!baseCache.has(tracts)) baseCache.set(tracts, q6Compute(tracts, "DIABETES", 0.1, 2));
  return baseCache.get(tracts);
};

export default function Q6() {
  const data = useData();
  const { state, setQ6 } = useAppState();
  const { cond, X: Xnow, k, scope } = state.q6;
  // The slider follows the pointer at once; the heavy selection recomputes at low priority from the deferred value.
  const X = useDeferredValue(Xnow);
  const nycGeo = useNycGeo(scope === "NYC");

  const r = useMemo(
    () => (cond === "DIABETES" && X === 10 && k === 2 ? baseOf(data.usTracts) : q6Compute(data.usTracts, cond, X / 100, k)),
    [data.usTracts, cond, X, k],
  );
  const base = baseOf(data.usTracts);
  const cutP = r.cutoffs.prevalence, cutA = r.cutoffs.adults;

  // US map: selected tracts per county. Colours use quintiles of the non-zero counts.
  const countScale = useMemo(
    () => makeScale([...r.perCounty.values()]),
    [r],
  );
  const countyStyle = useMemo(() => (fips) => {
    const n = r.perCounty.get(fips) || 0;
    if (!data.countyById.has(fips)) return { fill: FILL_MISSING, opacity: 1 };
    if (n === 0) return { fill: SURFACE, opacity: 1 };
    return { fill: countScale.fill(n), opacity: 1 };
  }, [r, data.countyById, countScale]);

  // NYC map: four categories, encoded by colour and pattern.
  const tractStyle = useMemo(() => (id) => {
    const s = r.state.get(id);
    if (s === "selected") return { fill: NYC_SELECTED, opacity: 1 };
    if (s === "not selected") return { fill: NOT_SELECTED, opacity: 1 };
    if (s === "SVI not available") return { fill: FILL_MISSING, opacity: 1 };
    return { fill: FILL_DOTS, opacity: 1 };
  }, [r]);

  // NYC counts from the same selection (the tracts whose county is one of the five NYC counties).
  const nyc = useMemo(() => {
    let selected = 0, eligible = 0;
    for (const [id, s] of r.state) {
      if (!NYC_FIPS.includes(id.slice(0, 5))) continue;
      if (s !== "not eligible") eligible++;
      if (s === "selected") selected++;
    }
    return { selected, eligible };
  }, [r]);

  const readText = "Eligible = a crude estimate and at least 500 adults. Three criteria, each the top X% among eligible tracts nationally: prevalence (crude %), affected adults (estimated count), and overall SVI. A tract is selected when it meets at least k of the three (k = 1 is 'any', k = 3 is 'all'). A tract with no SVI can still meet the other two; it is counted as 'SVI not available', never as 'not selected'. Change the condition, the threshold X and k to see the counts, the overlap bars and the map update.";
  const pct1 = (x) => `${(x * 100).toFixed(x < 0.01 ? 1 : 0)}%`; // one decimal under 1%, so a small share never reads as 0%
  const sel = (n) => `${fmtInt(n)}`;

  return (
    <Question
      title="Q6. Places for closer review"
      by={QBY.q6.by}
      question={QBY.q6.question}
      read={readText}
      answer={`With the default (diabetes, top 10%, at least 2 of 3 criteria), ${sel(base.selected)} of the ${sel(base.eligible)} eligible US tracts are selected. Each criterion alone picks about 8,000 tracts, but only ${sel(base.overlap.PCS)} meet all three. The criterion you choose changes the answer more than the threshold does.`}
      shows={[
        ["The criteria pick different places.", "With the default settings, each criterion alone picks about 8,000 tracts (prevalence 7,992, affected adults 7,862, SVI 8,088), but only 1,191 meet all three."],
        ["k matters more than X.", "For diabetes at the top 10%, needing any one criterion selects 17,433 tracts, at least two selects 5,318 and all three 1,191. Moving X from 5% to 20% at k = 2 takes the selection from 2,070 to 13,069."],
        ["The condition matters too.", "At the default settings, diabetes selects 5,318 tracts and high blood pressure 3,388. Only 282 tracts meet all three criteria for high blood pressure, against 1,191 for diabetes."],
        ["Large urban counties hold the most selected tracts.", "By default: Harris, TX 201; Los Angeles, CA 171; Miami-Dade, FL 170; Cook, IL 143; the Bronx 141. Selected tracts fall in 898 counties."],
        ["NYC.", `With the same national cut-offs, ${sel(nyc.selected)} of ${sel(nyc.eligible)} eligible NYC tracts are selected; switch the map scope to NYC to see them.`],
        `Current cut-offs (US tracts; ${COND_LABEL[cond]}, X = ${X}%): prevalence at or above ${cutP.toFixed(1)}%; affected adults at or above ${fmtInt(cutA)}; SVI at or above ${r.cutoffs.svi.toFixed(2)}.`,
        `Eligible ${sel(r.eligible)} of ${sel(r.tracts)} US tracts; excluded ${sel(r.excluded)} (no estimate or under 500 adults); eligible with SVI missing ${sel(r.sviMissing)}.`,
        `Among US tracts, meets the prevalence criterion ${sel(r.overlap.P + r.overlap.PC + r.overlap.PS + r.overlap.PCS)}; the affected-adults criterion ${sel(r.overlap.C + r.overlap.PC + r.overlap.CS + r.overlap.PCS)}; the SVI criterion ${sel(r.overlap.S + r.overlap.PS + r.overlap.CS + r.overlap.PCS)}. The criteria overlap, so these do not add up.`,
      ]}
      caveats={[
        "Scope: Q6 selects across all US tracts. Its US map summarises the selected tracts by county and NYC tracts are shown individually. National tract outlines are on the Overview map.",
        "Missing SVI is shown as its own category. Tracts without a PLACES estimate (PA, KY) are excluded, not counted as not selected.",
        "The criteria partly restate PLACES and SVI inputs (the overlap in Data & Methods). Places for closer review are an exploratory screen, not a judgement about care or priority.",
      ]}
    >
      <Controls className="q6-controls">
        <label className="control"><span className="control-label">Condition</span>
          <select value={cond} onChange={(e) => setQ6({ cond: e.target.value })}>
            {CONDITIONS.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
          </select>
        </label>
        <LiquidSlider label="Top X%" unit="%" min={1} max={25} step={1} value={Xnow} formatValue={fmtX}
          onValueChange={(v) => setQ6({ X: v })} />
        <Control label="Criteria met (k)">
          <SmoothTab label="Criteria met (k)" items={K_ITEMS} value={String(k)} onChange={(id) => setQ6({ k: +id })} />
        </Control>
        <Control label="Map scope">
          <SmoothTab label="Map scope" items={SCOPE_ITEMS} value={scope} onChange={(id) => setQ6({ scope: id })} />
        </Control>
      </Controls>

      <h2>US tracts, current selection</h2>
      <div className="counts-panel readout" aria-live="polite" aria-label="US tracts">
        <div><span>Tracts in file</span><strong>{fmtInt(r.tracts)}</strong></div>
        <div><span>Eligible</span><strong>{fmtInt(r.eligible)}</strong></div>
        <div><span>Selected (meets at least {k})</span><strong>{fmtInt(r.selected)}</strong></div>
        <div><span>Excluded</span><strong>{fmtInt(r.excluded)}</strong></div>
        <div><span>Eligible, SVI not available</span><strong>{fmtInt(r.sviMissing)}</strong></div>
        <div><span>Selected share of eligible</span><strong>{pct1(r.selected / r.eligible)}</strong></div>
      </div>

      <div className="q6-main">
        <div>
          <h2>US tracts: overlap of the three criteria (eligible tracts)</h2>
          <OverlapBars overlap={r.overlap} ariaLabel="US tracts: overlap of prevalence, affected adults and SVI criteria" />
          <HoverCard cond={cond} />
        </div>
        <div>
          <h2>{scope === "US" ? "Selected tracts per county" : "NYC tracts by selection status"}</h2>
          {scope === "NYC" && <p className="note" aria-live="polite">NYC: {sel(nyc.selected)} selected of {sel(nyc.eligible)} eligible NYC tracts (national cut-offs).</p>}
          {scope === "US" ? (
            <CountyChoro geo={data.countyGeo} styleFor={countyStyle} width={620} height={380} linked
              ariaLabel="Selected tracts per county" />
          ) : nycGeo ? (
            <TractChoro geo={nycGeo} styleFor={tractStyle} width={480} height={420} ariaLabel="NYC tracts by selection status" />
          ) : <div className="notice">Loading NYC tract outlines…</div>}
          {scope === "US" ? (
            <Legend scale={countScale} title="Selected tracts per county (non-zero classes)" unit="" fmt={(v) => fmtInt(Math.round(v))}
              note="Counties with no selected tract are light; hatched gray: no county record." />
          ) : (
            <div className="legend">
              <div className="legend-title">NYC tracts</div>
              <div className="legend-row"><span className="swatch" style={{ background: NYC_SELECTED }} /> selected</div>
              <div className="legend-row"><span className="swatch" style={{ background: NOT_SELECTED }} /> not selected</div>
              <div className="legend-row"><span className="swatch hatched" /> SVI not available</div>
              <div className="legend-row"><span className="swatch dotted" /> not eligible (no estimate or under 500 adults)</div>
            </div>
          )}
        </div>
      </div>
    </Question>
  );
}
