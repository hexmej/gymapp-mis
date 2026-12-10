"use client";

import Link from "next/link";
import { ISSUES } from "../../data/exercises";

const ISSUE_LABEL = Object.fromEntries(ISSUES.map((i) => [i.id, i.label]));
const names = (ids) => ids.map((id) => ISSUE_LABEL[id]?.toLowerCase() ?? id).join(", ");

function Thumb({ down = false }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" style={down ? { transform: "rotate(180deg)" } : undefined}>
      <path
        d="M7 10.5V20H4.5a1 1 0 0 1-1-1v-7.5a1 1 0 0 1 1-1H7Zm0 0 3.6-6.6a1.9 1.9 0 0 1 3.5 1.2l-.6 4h5.1a2 2 0 0 1 2 2.4l-1.2 6.8A2 2 0 0 1 17.4 20H7"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}

// "Worked for you" / "Didn't work for you" badges.
// summary = { up: issueIds, down: issueIds } from lib/feedback summarize().
// When only some of the issues are rated, the badge names which ones.
export function FeedbackBadge({ summary, issueIds }) {
  if (!summary || (!summary.up.length && !summary.down.length)) return null;
  const partial = (list) => issueIds.length > 1 && list.length < issueIds.length;
  return (
    <div className="feedback-badges">
      {summary.up.length > 0 && (
        <span className="feedback-badge is-up">
          <Thumb />
          Worked for you{partial(summary.up) && <span className="feedback-for"> · {names(summary.up)}</span>}
        </span>
      )}
      {summary.down.length > 0 && (
        <span className="feedback-badge is-down">
          <Thumb down />
          Didn't work for you{partial(summary.down) && <span className="feedback-for"> · {names(summary.down)}</span>}
        </span>
      )}
    </div>
  );
}

// Thumbs up / down row. Tapping the active thumb again removes the rating.
// Logged-out users see a "Log in to rate swaps" link instead.
export default function SwapFeedback({ user, ready, name, summary, busy, note, onRate }) {
  if (!ready) return null;
  if (!user) {
    return (
      <p className="feedback feedback-login">
        <Link href="/login">Log in to rate swaps</Link>
      </p>
    );
  }
  const state = summary?.state ?? null;
  return (
    <div className="feedback">
      <div className="feedback-row">
        <span className="feedback-q">Did this swap feel okay?</span>
        <div className="feedback-buttons">
          <button
            type="button"
            className={`thumb-button is-up-btn ${state === 1 ? "is-on" : ""}`}
            aria-pressed={state === 1}
            aria-label={state === 1 ? `Remove thumbs up for ${name}` : `Thumbs up: ${name} felt okay`}
            title={state === 1 ? "Tap again to remove" : "Felt okay"}
            disabled={busy}
            onClick={() => onRate(1)}
          >
            <Thumb />
          </button>
          <button
            type="button"
            className={`thumb-button is-down-btn ${state === -1 ? "is-on" : ""}`}
            aria-pressed={state === -1}
            aria-label={state === -1 ? `Remove thumbs down for ${name}` : `Thumbs down: ${name} didn't feel okay`}
            title={state === -1 ? "Tap again to remove" : "Didn't feel okay"}
            disabled={busy}
            onClick={() => onRate(-1)}
          >
            <Thumb down />
          </button>
        </div>
      </div>
      {note && (
        <p className="feedback-note" role="status">
          {note}
        </p>
      )}
    </div>
  );
}
