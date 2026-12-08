// The one container for parameter controls (pickers, menus, sliders, toggles). It is a flat strip with an
// "Adjust" tag, so controls never look like results: results (numbers, hover details) have no box at all.
export default function Controls({ label = "Controls", className = "", children }) {
  return (
    <div className={`controls ${className}`.trim()} role="group" aria-label={label}>
      <span className="controls-tag" aria-hidden="true">Adjust</span>
      <div className="controls-in">{children}</div>
    </div>
  );
}

// One labelled control inside the strip.
export function Control({ label, children }) {
  return (
    <div className="control">
      <span className="control-label">{label}</span>
      {children}
    </div>
  );
}
