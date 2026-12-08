// Q4: which SVI themes show the strongest association with each condition.
// Heatmap of Spearman rho (from the repo's q4_correlations.csv). Clicking a cell redraws the scatter.
import { useCallback, useMemo } from "react";
import { QBY, COND_LABEL, NYC_FIPS } from "../lib/constants.js";
import { spearman } from "../lib/stats.js";
import { THEMES, SVI_NAMES, Q3Q4_CONDITIONS } from "../lib/q3q4.js";
import { useAppState } from "../state/AppState.jsx";
import { useData } from "../data/DataProvider.jsx";
import CorrHeatmap from "../../../d3-visualisations/q4/CorrHeatmap.jsx";
import Scatter from "../../../d3-visualisations/shared/Scatter.jsx";
import HoverCard from "../components/HoverCard.jsx";
import Question from "../components/Question.jsx";

export default function Q4() {
  const data = useData();
  const { state, set } = useAppState();
  const { cond, brush } = state;
  const scatterX = state.scatterX === "RPL_THEMES" ? "RPL_THEME1" : state.scatterX;
  const brushRange = brush && brush.key === cond ? brush.range : null;
  const disease = Q3Q4_CONDITIONS.find(c => c.key === cond).label;

  const lookup = useMemo(
    () => new Map(data.q4.map((r) => [`${r.theme}|${r.disease}`, r.rho])),
    [data.q4],
  );
  const valueOf = useCallback((theme, c) => lookup.get(`${theme}|${c}`) ?? null, [lookup]);
  const selected = useMemo(() => ({ theme: scatterX, cond }), [scatterX, cond]);
  const onPick = useCallback((theme, c) => set({ scatterX: theme, cond: c }), [set]);

  const pairs = useMemo(
    () => data.counties.filter((c) => Number.isFinite(c[cond]) && Number.isFinite(c[scatterX])),
    [data.counties, cond, scatterX],
  );
  const rho = useMemo(
    () => spearman(pairs.map((c) => c[scatterX]), pairs.map((c) => c[cond])),
    [pairs, cond, scatterX],
  );
  const points = useMemo(
    () => pairs.map((c) => ({ id: c.fips, x: c[scatterX], y: c[cond], nyc: NYC_FIPS.includes(c.fips), county: c.county, state: c.state, highlight: !!brushRange && c[cond] >= brushRange[0] && c[cond] <= brushRange[1] })),
    [pairs, cond, scatterX, brushRange],
  );
  const themeName = SVI_NAMES[scatterX];

  return (
    <Question
      title="Q4. Which SVI themes associate most with each condition"
      by={QBY.q4.by}
      question={QBY.q4.question}
      answer={`Theme 1 (socioeconomic) has the strongest association with diabetes (rho 0.7859). Theme 3 (racial and ethnic minority status) is about zero for COPD (rho -0.0164).`}
      read="Rows are the four SVI themes, columns the five conditions, and each cell prints the Spearman rho across counties. The colour scale runs from -1 (blue) through dark neutral at 0 to +1 (orange) and is fixed, so cells are comparable. Click a cell to draw that theme against that condition in the scatter below."
      shows={[
        ["Socioeconomic status (theme 1) is the strongest for every condition.", "Diabetes 0.79, coronary heart disease 0.71, high blood pressure 0.66, COPD 0.62, obesity 0.38. Its scatter against diabetes is a clear rising band that widens at the top."],
        ["Household characteristics (theme 2) is second for every condition.", "From 0.56 (diabetes) down to 0.33 (obesity): weaker than theme 1, but consistent."],
        ["Racial and ethnic minority status (theme 3) depends most on the condition.", "Moderately strong for diabetes (0.51), weak for coronary heart disease (0.16), and about zero for obesity (0.07) and COPD (-0.02). Its COPD scatter has almost no trend."],
        ["Housing type and transportation (theme 4) is modest throughout.", "From 0.17 (obesity) to 0.43 (diabetes). It is not a PLACES model input, yet it is not uniformly the weakest theme."],
        ["Only one cell is negative, and it is close to zero.", "Theme 3 and COPD (-0.0164), so it is drawn in an almost neutral colour."],
        ["Obesity is the weakest column.", "No theme reaches 0.4 for obesity, matching its widely spread cloud in Q3."],
      ]}
      caveats={[
        "Association, not cause. Theme 1 includes below-150% poverty and no high-school diploma, both repeated in PLACES inputs; theme 3 includes minority status and race/ethnicity groups. These overlaps are discussed in Q3 and Data & Methods.",
        "The matrix is fixed at national values; highlighting in the scatter does not change it.",
      ]}
    >
      <CorrHeatmap rows={THEMES} cols={Q3Q4_CONDITIONS} valueOf={valueOf} selected={selected} onPick={onPick} />
      <div className="q4-scatter">
        <Scatter points={points} sviName={themeName} disease={disease} rho={rho}
          ariaLabel={`Scatter of ${COND_LABEL[cond]} against ${themeName}`} />
        <aside className="side">
          <p className="stat">Spearman rho = <strong>{rho.toFixed(4)}</strong>, n = {pairs.length.toLocaleString("en-US")} counties</p>
          <HoverCard kinds={["county"]} />
        </aside>
      </div>
    </Question>
  );
}
