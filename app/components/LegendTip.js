"use client";

import { useEffect, useRef, useState } from "react";
import { RATINGS } from "../../lib/recommend";
import StressMeter from "./StressMeter";

// Small "?" button that opens the rating legend (tap on mobile, hover/focus on desktop).
export default function LegendTip({ issuesText }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    function onDown(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    function onKey(e) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <span className="tip" ref={ref}>
      <button
        type="button"
        className="tip-button"
        aria-label="Rating legend"
        aria-expanded={open}
        aria-controls="rating-legend"
        onClick={() => setOpen((o) => !o)}
      >
        ?
      </button>
      {open && (
        <div className="tip-panel" id="rating-legend" role="dialog" aria-label="Rating legend">
          <p className="tip-title">Joint stress rating</p>
          <ul>
            {RATINGS.map((r) => (
              <li key={r.key}>
                <StressMeter score={r.max} rating={r} />
              </li>
            ))}
          </ul>
          <p className="tip-note">
            Rated for: <strong>{issuesText}</strong>. Muscle match shows how closely a swap trains the same main muscles.
          </p>
        </div>
      )}
    </span>
  );
}
