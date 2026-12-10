"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import AppHeader from "../components/AppHeader";
import PainChart from "../components/PainChart";
import { ISSUES } from "../../data/exercises";
import { supabaseConfigured } from "../../lib/supabase";
import { useAuth } from "../../lib/useAuth";
import { getLimitations } from "../../lib/limitations";
import { listCheckins, localToday, painBand, painLabel, trendOf } from "../../lib/checkins";

const ISSUE_LABEL = Object.fromEntries(ISSUES.map((i) => [i.id, i.label]));
const ISSUE_ORDER = ISSUES.map((i) => i.id);
const shortDate = (date) => new Date(`${date}T12:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric" });

// Rising pain is bad (red), falling pain is good (green). Icon + words, never color alone.
const TRENDS = {
  up: { label: "Trending up", hint: "Pain is higher than your recent check-ins", arrow: "M12 19V5m0 0-6 6m6-6 6 6" },
  down: { label: "Trending down", hint: "Pain is lower than your recent check-ins", arrow: "M12 5v14m0 0-6-6m6 6 6-6" },
  steady: { label: "Steady", hint: "About the same as your recent check-ins", arrow: "M5 12h14m0 0-6-6m6 6-6 6" },
};

function TrendBadge({ trend }) {
  if (!trend) return <span className="trend-badge trend-none">Check in again to see a trend</span>;
  const t = TRENDS[trend];
  return (
    <span className={`trend-badge trend-${trend}`} title={t.hint}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d={t.arrow} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {t.label}
    </span>
  );
}

function IssueCard({ issueId, points, inProfile }) {
  const latest = points[points.length - 1];
  const label = ISSUE_LABEL[issueId] ?? issueId;
  return (
    <li className="card dash-card">
      <div className="dash-head">
        <div>
          <h3>{label}</h3>
          <p className="meta">
            Last check-in {shortDate(latest.checkin_date)} · {points.length} {points.length === 1 ? "check-in" : "check-ins"}
            {!inProfile && " · No longer on your profile"}
          </p>
        </div>
        <div className={`dash-latest pain-${painBand(latest.score)}`}>
          <span className="dash-latest-label">Latest</span>
          <span className="dash-latest-score">
            <strong>{latest.score}</strong>/10
          </span>
          <span className="dash-latest-word">{painLabel(latest.score)}</span>
        </div>
      </div>
      <TrendBadge trend={trendOf(points)} />
      <PainChart points={points} label={label} />
    </li>
  );
}

export default function DashboardPage() {
  const { user, ready } = useAuth();
  const [checkins, setCheckins] = useState(null);
  const [limits, setLimits] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    Promise.all([listCheckins(), getLimitations()])
      .then(([rows, lims]) => {
        setCheckins(rows);
        setLimits(lims.map((l) => l.issue_id));
      })
      .catch(() => setError("Couldn't load your check-ins. If you just set up 4everLift, run supabase/pain_checkins.sql in Supabase."));
  }, [user]);

  // Group by issue: current profile limitations first, then any older ones.
  const byIssue = {};
  for (const c of checkins ?? []) (byIssue[c.issue_id] ??= []).push(c);
  const issueIds = Object.keys(byIssue).sort(
    (a, b) => (limits.includes(b) - limits.includes(a)) || ISSUE_ORDER.indexOf(a) - ISSUE_ORDER.indexOf(b)
  );
  const checkedInToday = (checkins ?? []).some((c) => c.checkin_date === localToday());

  return (
    <>
      <AppHeader />
      <main className="container">
        <div className="page-head">
          <h2>Dashboard</h2>
          {checkins?.length > 0 && (
            <Link href="/checkin" className="secondary-button page-head-action">
              {checkedInToday ? "Update today's check-in" : "Check in today"}
            </Link>
          )}
        </div>

        {!supabaseConfigured ? (
          <div className="panel empty">
            <p>Supabase isn't set up yet. Add your project URL and anon key to .env.local, then restart the dev server.</p>
          </div>
        ) : !ready ? null : !user ? (
          <div className="panel empty">
            <p>Log in to track how your pain changes over time.</p>
            <Link href="/login" className="button button-link">
              Log in
            </Link>
          </div>
        ) : error ? (
          <div className="error" role="alert">
            <p>{error}</p>
          </div>
        ) : checkins === null ? (
          <p className="muted">Loading…</p>
        ) : checkins.length === 0 ? (
          <div className="panel empty">
            <p>
              <strong>No check-ins yet.</strong> Do a quick check-in to rate how each limitation feels today. Check in
              regularly and your pain trends will show up here.
            </p>
            <Link href="/checkin" className="button button-link">
              Do your first check-in
            </Link>
          </div>
        ) : (
          <ul className="cards">
            {issueIds.map((id) => (
              <IssueCard key={id} issueId={id} points={byIssue[id]} inProfile={limits.includes(id)} />
            ))}
          </ul>
        )}
      </main>
    </>
  );
}
