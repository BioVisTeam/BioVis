// Condition picker shared by Q1, Q2, Q3 and Q5 (the same five conditions everywhere).
import { CONDITIONS } from "../lib/constants.js";
import { useAppState } from "../state/AppState.jsx";
import SmoothTab from "@/components/ui/smooth-tab";

const ITEMS = CONDITIONS.map((c) => ({ id: c.key, title: c.label }));

export default function CondPicker() {
  const { state, set } = useAppState();
  return (
    <div className="cond-picker">
      <SmoothTab label="Condition" items={ITEMS} value={state.cond} onChange={(cond) => set({ cond })} />
    </div>
  );
}
