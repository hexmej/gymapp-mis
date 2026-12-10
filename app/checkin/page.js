"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import AppHeader from "../components/AppHeader";
import { ISSUES } from "../../data/exercises";
import { supabaseConfigured } from "../../lib/supabase";
import { useAuth } from "../../lib/useAuth";
import { getLimitations } from "../../lib/limitations";
import { HIGH_PAIN, NOTE_MAX, checkinsOn, localToday, painBand, painLabel, saveCheckins } from "../../lib/checkins";

const ISSUE_LABEL = Object.fromEntries(ISSUES.map((i) => [i.id, i.label]));

function PainSlider({ issueId, value, note, onScore, onNote }) {
  const label = ISSUE_LABEL[issueId] ?? issueId;
  const sliderId = `pain-${issueId}`;
  return (
    <li className={`checkin-item pain-${painBand(value)}`}>
      <div className="checkin-head">
        <label htmlFor={sliderId} className="checkin-issue">
          {label}
        </label>
        <span className="pain-score" aria-hidden="true">
          <strong>{value}</strong>/10 · {painLabel(value)}
        </span>
      </div>
      <input
        id={sliderId}
        type="range"
        min="0"
        max="10"
        step="1"
        value={value}
        onChange={(e) => onScore(Number(e.target.value))}
        className="pain-slider"
        style={{ "--pct": `${value * 10}%` }}
        aria-valuetext={`${value} out of 10, ${painLabel(value)}`}
      />
      <div className="pain-scale" aria-hidden="true">
        <span>0 · No pain</span>
        <span>10 · Worst pain</span>
      </div>
      <label htmlFor={`${sliderId}-note`} className="sr-only">
        Note for {label} (optional)
      </label>
      <input
        id={`${sliderId}-note`}
        type="text"
        className="text-input checkin-note"
        placeholder="Add a short note (optional)"
        maxLength={NOTE_MAX}
        value={note}
        onChange={(e) => onNote(e.target.value)}
      />
    </li>
  );
}

export default function CheckinPage() {
  const { user, ready } = useAuth();
  const [limits, setLimits] = useState(null); // issue ids from the profile
  const [entries, setEntries] = useState({}); // issueId -> { score, note }
  const [updating, setUpdating] = useState(false); // already checked in today?
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const today = localToday();
  // Bumped on every slider/note change and every save. A load that started
  // before one of those must not overwrite what's on screen.
  const localChanges = useRef(0);

  useEffect(() => {
    if (!user) return;
    const startedAt = localChanges.current;
    Promise.all([getLimitations(), checkinsOn(today)])
      .then(([rows, todays]) => {
        if (localChanges.current !== startedAt) return; // user changed or saved since: keep their values
        const ids = rows.map((r) => r.issue_id);
        const byIssue = Object.fromEntries(todays.map((c) => [c.issue_id, c]));
        setLimits(ids);
        setUpdating(todays.some((c) => ids.includes(c.issue_id)));
        setEntries(
          Object.fromEntries(ids.map((id) => [id, { score: byIssue[id]?.score ?? 0, note: byIssue[id]?.note ?? "" }]))
        );
      })
      .catch(() => setError("Couldn't load your check-in. If you just set up 4everLift, run supabase/pain_checkins.sql in Supabase."));
  }, [user, today]);

  function update(issueId, change) {
    localChanges.current += 1;
    setMessage("");
    setEntries((e) => ({ ...e, [issueId]: { ...e[issueId], ...change } }));
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    localChanges.current += 1;
    const saved = limits.map((id) => ({ issueId: id, ...entries[id] }));
    try {
      await saveCheckins(user.id, today, saved);
      // Keep showing exactly what was saved (notes trimmed, as stored).
      setEntries(Object.fromEntries(saved.map((e) => [e.issueId, { score: e.score, note: e.note?.trim() ?? "" }])));
      localChanges.current += 1;
      setMessage(updating ? "Today's check-in updated." : "Check-in saved for today.");
      setUpdating(true);
    } catch {
      setError("Couldn't save your check-in. Please try again.");
    }
    setSaving(false);
  }

  const high = limits?.filter((id) => entries[id]?.score >= HIGH_PAIN) ?? [];
  const dateText = new Date(`${today}T12:00:00`).toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });

  return (
    <>
      <AppHeader />
      <main className="container">
        <div className="page-head">
          <h2>Pain check-in</h2>
        </div>

        {!supabaseConfigured ? (
          <div className="panel empty">
            <p>Supabase isn't set up yet. Add your project URL and anon key to .env.local, then restart the dev server.</p>
          </div>
        ) : !ready ? null : !user ? (
          <div className="panel empty">
            <p>Log in to check in on how your limitations feel.</p>
            <Link href="/login" className="button button-link">
              Log in
            </Link>
          </div>
        ) : error && limits === null ? (
          <div className="error" role="alert">
            <p>{error}</p>
          </div>
        ) : limits === null ? (
          <p className="muted">Loading…</p>
        ) : limits.length === 0 ? (
          <div className="panel empty">
            <p>You don't have any limitations saved yet. Add the issues you're dealing with on your Profile, then come back to check in.</p>
            <Link href="/profile" className="button button-link">
              Go to Profile
            </Link>
          </div>
        ) : (
          <form className="panel" onSubmit={handleSave} noValidate>
            <p className="checkin-date">
              {dateText}
              {updating && <span className="muted"> · You've checked in today. Saving again updates it.</span>}
            </p>
            <p className="field-hint">How does each one feel today? 0 is no pain, 10 is the worst pain.</p>

            <ul className="checkin-list">
              {limits.map((id) => (
                <PainSlider
                  key={id}
                  issueId={id}
                  value={entries[id].score}
                  note={entries[id].note}
                  onScore={(score) => update(id, { score })}
                  onNote={(note) => update(id, { note })}
                />
              ))}
            </ul>

            {high.length > 0 && (
              <div className="pain-alert" role="alert">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 3 2 20h20L12 3Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
                  <path d="M12 10v4.5M12 17.2v.3" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                </svg>
                <p>
                  <strong>
                    {high.map((id) => ISSUE_LABEL[id]).join(" and ")} {high.length === 1 ? "is" : "are"} at {HIGH_PAIN}/10 or
                    higher.
                  </strong>{" "}
                  Pain at this level is worth getting checked. Consider seeing a doctor or physical therapist, and skip any
                  exercise that makes it worse.
                </p>
              </div>
            )}

            {error && (
              <div className="error" role="alert">
                <p>{error}</p>
              </div>
            )}
            {message && (
              <p className="notice" role="status">
                {message} <Link href="/dashboard">See your dashboard</Link>
              </p>
            )}

            <button type="submit" className="button" disabled={saving}>
              {saving ? "Saving…" : updating ? "Update today's check-in" : "Save check-in"}
            </button>
          </form>
        )}
      </main>
    </>
  );
}
