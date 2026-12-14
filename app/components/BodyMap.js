"use client";

import { ISSUES } from "../../data/exercises";

const LABEL = Object.fromEntries(ISSUES.map((i) => [i.id, i.label]));

// Tap areas on the front and back outlines. Left/right pairs map to the same issue.
const FRONT = [
  { issue: "shoulder-pain", shape: "circle", cx: 33, cy: 55, r: 10 },
  { issue: "shoulder-pain", shape: "circle", cx: 87, cy: 55, r: 10 },
  { issue: "wrist-pain", shape: "circle", cx: 16, cy: 150, r: 8 },
  { issue: "wrist-pain", shape: "circle", cx: 104, cy: 150, r: 8 },
  { issue: "hip-pain", shape: "circle", cx: 45, cy: 134, r: 9 },
  { issue: "hip-pain", shape: "circle", cx: 75, cy: 134, r: 9 },
  { issue: "knee-pain", shape: "circle", cx: 47, cy: 194, r: 10 },
  { issue: "knee-pain", shape: "circle", cx: 73, cy: 194, r: 10 },
  { issue: "ankle-pain", shape: "circle", cx: 47, cy: 243, r: 8 },
  { issue: "ankle-pain", shape: "circle", cx: 73, cy: 243, r: 8 },
];
const BACK = [
  { issue: "limited-shoulder-mobility", shape: "circle", cx: 45, cy: 66, r: 11 },
  { issue: "limited-shoulder-mobility", shape: "circle", cx: 75, cy: 66, r: 11 },
  { issue: "elbow-pain", shape: "circle", cx: 21, cy: 104, r: 8 },
  { issue: "elbow-pain", shape: "circle", cx: 99, cy: 104, r: 8 },
  { issue: "lower-back-pain", shape: "ellipse", cx: 60, cy: 114, rx: 17, ry: 10 },
  { issue: "tight-hamstrings", shape: "ellipse", cx: 47, cy: 164, rx: 9, ry: 18 },
  { issue: "tight-hamstrings", shape: "ellipse", cx: 73, cy: 164, rx: 9, ry: 18 },
  { issue: "limited-ankle-mobility", shape: "circle", cx: 47, cy: 243, r: 8 },
  { issue: "limited-ankle-mobility", shape: "circle", cx: 73, cy: 243, r: 8 },
];

function Silhouette() {
  return (
    <g className="body-shape">
      <circle cx="60" cy="22" r="15" />
      <rect x="53" y="33" width="14" height="14" rx="4" />
      <path d="M32 47 Q60 41 88 47 Q94 50 92 62 L84 126 Q60 134 36 126 L28 62 Q26 50 32 47 Z" />
      <path d="M36 120 L84 120 L82 142 Q60 152 38 142 Z" />
      <g strokeLinecap="round" fill="none">
        <path d="M33 55 L22 104 L16 150" strokeWidth="13" />
        <path d="M87 55 L98 104 L104 150" strokeWidth="13" />
        <path d="M48 134 L47 194 L47 248" strokeWidth="20" />
        <path d="M72 134 L73 194 L73 248" strokeWidth="20" />
      </g>
      <circle cx="15" cy="159" r="6.5" />
      <circle cx="105" cy="159" r="6.5" />
      <ellipse cx="45" cy="256" rx="10" ry="5" />
      <ellipse cx="75" cy="256" rx="10" ry="5" />
    </g>
  );
}

function Figure({ title, spots, selected, onToggle }) {
  return (
    <figure className="body-figure">
      <svg viewBox="0 0 120 266" role="group" aria-label={`${title} view`}>
        <Silhouette />
        {spots.map((s, i) => {
          const on = selected.includes(s.issue);
          const props = { className: `spot ${on ? "spot-on" : ""}` };
          return (
            <g
              key={i}
              role="button"
              tabIndex={0}
              aria-pressed={on}
              aria-label={LABEL[s.issue]}
              onClick={() => onToggle(s.issue)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onToggle(s.issue);
                }
              }}
            >
              <title>{LABEL[s.issue]}</title>
              {s.shape === "circle" ? (
                <circle cx={s.cx} cy={s.cy} r={s.r} {...props} />
              ) : (
                <ellipse cx={s.cx} cy={s.cy} rx={s.rx} ry={s.ry} {...props} />
              )}
            </g>
          );
        })}
      </svg>
      <figcaption>{title}</figcaption>
    </figure>
  );
}

export default function BodyMap({ selected, onToggle }) {
  return (
    <div className="bodymap">
      <Figure title="Front" spots={FRONT} selected={selected} onToggle={onToggle} />
      <Figure title="Back" spots={BACK} selected={selected} onToggle={onToggle} />
    </div>
  );
}
