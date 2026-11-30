// Tract level control: Auto (tracts appear when zoomed in), County (never), Tract (always).
// Reads and writes state.view, so the filter bar and the map frame stay in step.
import { useAppState } from "../state/AppState.jsx";
import SmoothTab from "@/components/ui/smooth-tab";

const OPTIONS = [
  { id: "auto", title: "Auto" },
  { id: "county", title: "County" },
  { id: "tract", title: "Tract" },
];

export default function ViewToggle() {
  const { state, set } = useAppState();
  return <SmoothTab label="Tract level" items={OPTIONS} value={state.view} onChange={(view) => set({ view })} />;
}
