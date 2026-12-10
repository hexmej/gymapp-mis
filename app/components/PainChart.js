"use client";

import { useEffect, useRef, useState } from "react";
import { HIGH_PAIN, painLabel } from "../../lib/checkins";

const H = 170;
const PAD = { top: 12, right: 14, bottom: 26, left: 30 };
const DAY = 86400000;

const toTime = (date) => new Date(`${date}T12:00:00`).getTime();
const shortDate = (date) => new Date(`${date}T12:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric" });
const longDate = (date) =>
  new Date(`${date}T12:00:00`).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric", year: "numeric" });

// Single-series line chart of pain (0–10) over time. Rendered at the container's
// real pixel width so text and markers stay the same size on phones.
// points = [{ checkin_date, score, note }] in date order.
export default function PainChart({ points, label }) {
  const wrapRef = useRef(null);
  const [width, setWidth] = useState(0);
  const [hover, setHover] = useState(null); // index of the hovered point

  useEffect(() => {
    const el = wrapRef.current;
    const ro = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const innerW = Math.max(0, width - PAD.left - PAD.right);
  const innerH = H - PAD.top - PAD.bottom;
  const times = points.map((p) => toTime(p.checkin_date));
  const t0 = times[0];
  const span = Math.max(times[times.length - 1] - t0, 0);
  // One point (or all on one day): put it in the middle.
  const x = (t) => PAD.left + (span ? ((t - t0) / span) * innerW : innerW / 2);
  const y = (score) => PAD.top + innerH - (score / 10) * innerH;
  const xs = times.map(x);

  // X-axis labels: first, last, and the middle when there's room.
  const tickIdx = [...new Set([0, points.length > 2 && innerW > 300 ? Math.floor((points.length - 1) / 2) : 0, points.length - 1])];

  function onMove(e) {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - rect.left;
    let best = 0;
    xs.forEach((v, i) => {
      if (Math.abs(v - px) < Math.abs(xs[best] - px)) best = i;
    });
    setHover(best);
  }

  const path = xs.map((v, i) => `${i ? "L" : "M"}${v.toFixed(1)},${y(points[i].score).toFixed(1)}`).join(" ");
  const hp = hover === null ? null : points[hover];
  const daysCovered = span ? Math.round(span / DAY) + 1 : 1;

  return (
    <div className="pain-chart" ref={wrapRef}>
      {width > 0 && (
        <svg
          width={width}
          height={H}
          role="img"
          aria-label={`${label}: pain over ${daysCovered} ${daysCovered === 1 ? "day" : "days"}, ${points.length} check-ins. Latest ${points[points.length - 1].score} out of 10.`}
        >
          {/* High-pain zone (7–10), kept faint so it reads as context. */}
          <rect x={PAD.left} y={y(10)} width={innerW} height={y(HIGH_PAIN) - y(10)} className="chart-zone" />
          <text x={PAD.left + innerW} y={y(10) + 11} textAnchor="end" className="chart-zone-label">
            High pain
          </text>
          {[0, 5, 10].map((v) => (
            <g key={v}>
              <line x1={PAD.left} x2={PAD.left + innerW} y1={y(v)} y2={y(v)} className="chart-grid" />
              <text x={PAD.left - 8} y={y(v) + 4} textAnchor="end" className="chart-axis">
                {v}
              </text>
            </g>
          ))}
          {tickIdx.map((i) => (
            <text
              key={i}
              x={xs[i]}
              y={H - 6}
              textAnchor={points.length === 1 ? "middle" : i === 0 ? "start" : i === points.length - 1 ? "end" : "middle"}
              className="chart-axis"
            >
              {shortDate(points[i].checkin_date)}
            </text>
          ))}

          {hp && <line x1={xs[hover]} x2={xs[hover]} y1={PAD.top} y2={PAD.top + innerH} className="chart-crosshair" />}
          {points.length > 1 && <path d={path} className="chart-line" />}
          {points.map((p, i) => (
            <circle key={p.checkin_date} cx={xs[i]} cy={y(p.score)} r={hover === i ? 5.5 : 4} className="chart-dot" />
          ))}

          {/* Hit area larger than the marks. */}
          <rect
            x={0}
            y={0}
            width={width}
            height={H}
            fill="transparent"
            onPointerMove={onMove}
            onPointerDown={onMove}
            onPointerLeave={() => setHover(null)}
          />
        </svg>
      )}
      {hp && (
        <div
          className={`chart-tip ${y(hp.score) < 80 ? "is-below" : ""}`}
          style={{
            left: Math.min(Math.max(xs[hover], 80), width - 80),
            // High points sit near the top: open the tooltip below them instead.
            top: y(hp.score) < 80 ? y(hp.score) + 12 : y(hp.score) - 12,
          }}
          aria-hidden="true"
        >
          <span className="chart-tip-date">{longDate(hp.checkin_date)}</span>
          <strong>
            {hp.score}/10 · {painLabel(hp.score)}
          </strong>
          {hp.note && <span className="chart-tip-note">“{hp.note}”</span>}
        </div>
      )}
      <details className="chart-table">
        <summary>Show as a table</summary>
        <table>
          <caption className="sr-only">{label} check-ins</caption>
          <thead>
            <tr>
              <th scope="col">Date</th>
              <th scope="col">Pain</th>
              <th scope="col">Note</th>
            </tr>
          </thead>
          <tbody>
            {[...points].reverse().map((p) => (
              <tr key={p.checkin_date}>
                <td>{shortDate(p.checkin_date)}</td>
                <td>{p.score}/10</td>
                <td>{p.note || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}
