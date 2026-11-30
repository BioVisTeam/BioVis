// Duration for D3 transitions: 0 when the user asks for reduced motion.
export const dur = (ms) => (window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : ms);
