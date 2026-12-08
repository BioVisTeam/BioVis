// End-of-page "Next" block: a full-bleed scroll choreography whose big tile is the next page's preview.
// Reduced motion or a narrow screen gets a plain card instead (no scroll capture).
import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { PAGE_META, PAGE_ORDER } from "../lib/constants.js";
import { ScrollChoreography } from "@/components/ui/scroll-choreography";

const SHOWN = PAGE_ORDER.filter((id) => PAGE_META[id]);
export const previewUrl = (id) => `${import.meta.env.BASE_URL}previews/${PAGE_META[id].preview}.webp`;

function useNarrow() {
  const q = "(max-width: 767px)";
  const [narrow, setNarrow] = useState(() => window.matchMedia(q).matches);
  useEffect(() => {
    const m = window.matchMedia(q), f = () => setNarrow(m.matches);
    m.addEventListener("change", f);
    return () => m.removeEventListener("change", f);
  }, []);
  return narrow;
}

export default function NextPage({ next, go }) {
  const reduce = useReducedMotion();
  const narrow = useNarrow();
  const meta = PAGE_META[next];
  if (!meta) return null;
  const copy = (
    <div className="next-copy">
      <p className="next-kicker">Next</p>
      <h2 className="next-title">{meta.title}</h2>
      <p className="next-q">{meta.question}</p>
      <button className="btn-primary" onClick={() => go(next)}>Go to {meta.title}</button>
    </div>
  );
  if (reduce || narrow) {
    return (
      <section className="next-card" aria-label="Next page">
        <img src={previewUrl(next)} alt="" loading="lazy" decoding="async" />
        {copy}
      </section>
    );
  }
  // Tiles in reading order (left to right, top to bottom): the next page (top-left, the one that grows),
  // then the three pages after it, wrapping around.
  const at = SHOWN.indexOf(next);
  const others = [1, 2, 3].map((n) => SHOWN[(at + n) % SHOWN.length]);
  const tile = (id) => ({ src: previewUrl(id), alt: PAGE_META[id].title, label: PAGE_META[id].title });
  return (
    <section aria-label="Next page" className="next-full">
      <ScrollChoreography
        tiles={{ topLeft: tile(next), topRight: tile(others[0]), bottomLeft: tile(others[1]), bottomRight: tile(others[2]) }}
        onComplete={() => go(next)}>
        <div className="next-scrim">{copy}</div>
      </ScrollChoreography>
    </section>
  );
}
