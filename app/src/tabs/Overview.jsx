// Overview: the main map explorer. Colour by one measure, filter by overall SVI, brush the histogram.
import { useMemo } from "react";
import { CONDITIONS, SVI_MEASURES, MEASURE_LABEL, SMALL_TRACT_ADULTS } from "../lib/constants.js";
import { makeScale } from "../lib/scales.js";
import { useAppState } from "../state/AppState.jsx";
import { useData } from "../data/DataProvider.jsx";
import UsMap from "../../../d3-visualisations/overview/UsMap.jsx";
import Histogram from "../../../d3-visualisations/shared/Histogram.jsx";
import Legend from "../components/Legend.jsx";
import HoverCard from "../components/HoverCard.jsx";
import ViewToggle from "../components/ViewToggle.jsx";
import Controls from "../components/Controls.jsx";

const MEASURES = [...CONDITIONS, ...SVI_MEASURES];
const num = (v) => (v === "" || v == null ? null : +v);

export default function Overview() {
  const data = useData();
  const { state, set } = useAppState();
  const { measure, view, filter, showMissing, flagSmall, brush, stateFilter } = state;
  const isCond = CONDITIONS.some((c) => c.key === measure);
  const unit = isCond ? "%" : "";

  const countyScale = useMemo(() => makeScale(data.counties.map((c) => c[measure])), [data.counties, measure]);
  const usTractScale = useMemo(
    () => makeScale(data.usTracts.filter((t) => !t.small).map((t) => t[measure])),
    [data.usTracts, measure],
  );

  const histValues = useMemo(
    () => (view === "tract" ? data.usTracts.filter((t) => !t.small).map((t) => t[measure]) : data.counties.map((c) => c[measure])),
    [view, data, measure],
  );
  const brushRange = brush && brush.key === measure ? brush.range : null;
  const onBrush = (range) => set({ brush: range ? { key: measure, range } : null });
  const states = useMemo(() => [...new Set(data.counties.map((c) => c.state))].sort(), [data.counties]);

  return (
    <div className="overview">
      <header className="page-head">
        <h1>Overview map</h1>
        <p className="lead">Colour every US county by one measure, then filter, brush and zoom to find places.</p>
      </header>

      <Controls className="filter-bar">
        <label>Colour by
          <select value={measure} onChange={(e) => set({ measure: e.target.value, brush: null })}>
            {MEASURES.map((m) => <option key={m.key} value={m.key}>{m.label}</option>)}
          </select>
        </label>
        <div className="seg-label"><span className="muted">Tract level</span><ViewToggle /></div>
        <label className="check">
          <input type="checkbox" checked={!!filter}
            onChange={(e) => set({ filter: e.target.checked ? { lo: 0.5, hi: 1 } : null })} />
          Filter by overall SVI
        </label>
        {filter && (
          <>
            <label>from <input type="number" step="0.05" min="0" max="1" value={filter.lo}
              onChange={(e) => set({ filter: { ...filter, lo: num(e.target.value) ?? 0 } })} /></label>
            <label>to <input type="number" step="0.05" min="0" max="1" value={filter.hi}
              onChange={(e) => set({ filter: { ...filter, hi: num(e.target.value) ?? 1 } })} /></label>
          </>
        )}
        <label>State
          <select value={stateFilter} onChange={(e) => set({ stateFilter: e.target.value })}>
            <option value="All">All</option>
            {states.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </label>
        <label className="check"><input type="checkbox" checked={showMissing}
          onChange={(e) => set({ showMissing: e.target.checked })} /> show missing (hatched)</label>
        <label className="check"><input type="checkbox" checked={flagSmall}
          onChange={(e) => set({ flagSmall: e.target.checked })} /> flag tracts under {SMALL_TRACT_ADULTS} adults</label>
      </Controls>

      <div className="overview-grid" id="map">
        <UsMap countyScale={countyScale} usTractScale={usTractScale} />
        <aside className="side">
          <Legend
            scale={view === "tract" ? usTractScale : countyScale}
            title={`${MEASURE_LABEL[measure]} · ${view === "tract" ? "tracts, crude" : "counties"}`}
            unit={unit}
            note={view === "tract"
              ? `Tract classes come from all US tracts with ${SMALL_TRACT_ADULTS} or more adults. Tracts under ${SMALL_TRACT_ADULTS} adults are hatched white.`
              : "Counties use age-adjusted values. Quintile breaks are computed from the counties with data. Tract outlines, when shown, use their own classes (all US tracts, crude)."}
          />
          <Histogram values={histValues} xLabel={`${MEASURE_LABEL[measure]}${unit}`} brushRange={brushRange} onBrush={onBrush} />
          <HoverCard />
        </aside>
      </div>

      <details className="fold" open>
        <summary>How to use the map</summary>
        <p>
          Pick a measure to colour by. Brush the histogram to keep only the places in
          a range. Filter by overall SVI to dim places outside a range. Scroll or drag to zoom. Tract outlines load
          automatically when you zoom in (scale 8 or more); Tract level lets you choose: Auto, County only, or Tract
          at any zoom. Hover a place for its values; click a county or tract to pin it, and click it again to unpin.
          Clicking an NYC county opens Q2.
        </p>
        <p className="note">Tract outlines load automatically when you zoom in, for every state. Choose County to turn them off. Tract values are crude (not age-adjusted), so compare them with care and not with the county values.</p>
      </details>
    </div>
  );
}
