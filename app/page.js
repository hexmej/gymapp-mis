"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ISSUES, DRILLS, MUSCLES, GEAR, GYM_PRESETS } from "../data/exercises";
import { getRecommendations } from "../lib/recommend";
import ThemeToggle from "./components/ThemeToggle";
import StressMeter from "./components/StressMeter";
import ExercisePicker from "./components/ExercisePicker";
import BodyMap from "./components/BodyMap";
import LegendTip from "./components/LegendTip";
import GymSelector from "./components/GymSelector";

const GEAR_KEY = "4everlift-equipment";
const GEAR_LABEL = Object.fromEntries(GEAR.map((g) => [g.id, g.label]));
const gearNames = (ids) => ids.map((id) => GEAR_LABEL[id]).join(", ");

function NeedsTag({ missing, prefix = "Needs" }) {
  if (!missing?.length) return null;
  return (
    <span className="needs">
      {prefix}: {gearNames(missing)}
    </span>
  );
}

// Compact card for the "Your lift" vs "Best swap" comparison.
function CompareCard({ item, eyebrow, showIssueNames }) {
  return (
    <div className={`compare-card rate-${item.worstRating.key}`}>
      <span className="eyebrow">{eyebrow}</span>
      <h3>{item.exercise.name}</h3>
      <p className="compare-muscles">{item.exercise.primary.map((m) => MUSCLES[m]).join(", ")}</p>
      <span className="equip">{item.exercise.equipment}</span>
      <NeedsTag missing={item.missing} prefix="You don't have" />
      <div className="meters">
        {item.ratings.map((r) => (
          <StressMeter
            key={r.issue.id}
            score={r.score}
            rating={r.rating}
            issueLabel={showIssueNames ? r.issue.label : null}
          />
        ))}
      </div>
    </div>
  );
}

function ExerciseCard({ item, rank, isOriginal, showIssueNames, delay = 0 }) {
  const { exercise, ratings } = item;
  return (
    <li
      className={`card fade-in rate-${item.worstRating.key} ${isOriginal ? "card-original" : ""} ${
        item.missing?.length ? "card-needs-gear" : ""
      }`}
      style={{ animationDelay: `${80 + delay * 60}ms` }}
    >
      <div className="card-head">
        {isOriginal ? (
          <span className="rank rank-original">Original</span>
        ) : (
          <span className="rank">#{rank}</span>
        )}
        <h3>{exercise.name}</h3>
      </div>
      <p className="muscles">
        {exercise.primary.map((m) => MUSCLES[m]).join(", ")}
        {exercise.secondary.length > 0 && (
          <span className="secondary"> · also {exercise.secondary.map((m) => MUSCLES[m]).join(", ")}</span>
        )}
      </p>
      <div className="tags">
        <span className="equip">{exercise.equipment}</span>
        <NeedsTag missing={item.missing} />
        {!isOriginal && (
          <span className={`match match-${item.match.toLowerCase()}`}>
            <span className="match-text">Muscle match</span>
            <span
              className="match-bar"
              role="progressbar"
              aria-label="Muscle match"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(item.similarity * 100)}
            >
              <span style={{ width: `${Math.round(item.similarity * 100)}%` }} />
            </span>
            <strong>{item.match}</strong>
          </span>
        )}
      </div>
      <div className="meters">
        {ratings.map((r) => (
          <StressMeter
            key={r.issue.id}
            score={r.score}
            rating={r.rating}
            issueLabel={showIssueNames ? r.issue.label : null}
          />
        ))}
      </div>
    </li>
  );
}

export default function Home() {
  const [exerciseId, setExerciseId] = useState("");
  const [issueIds, setIssueIds] = useState([]);
  const [errors, setErrors] = useState([]);
  const [query, setQuery] = useState(null); // submitted { exerciseId, issueIds }
  const [runId, setRunId] = useState(0);
  const [showAll, setShowAll] = useState(false);
  const resultsRef = useRef(null);
  const gymRef = useRef(null);

  // Equipment setting, remembered in localStorage (no account needed).
  const [gymPreset, setGymPreset] = useState("full");
  const [customGear, setCustomGear] = useState(GYM_PRESETS.find((p) => p.id === "home").gear);
  const [gearLoaded, setGearLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(GEAR_KEY));
      if (saved && GYM_PRESETS.some((p) => p.id === saved.preset)) setGymPreset(saved.preset);
      if (Array.isArray(saved?.custom)) setCustomGear(saved.custom.filter((g) => GEAR_LABEL[g]));
    } catch {}
    setGearLoaded(true);
  }, []);

  useEffect(() => {
    if (!gearLoaded) return;
    try {
      localStorage.setItem(GEAR_KEY, JSON.stringify({ preset: gymPreset, custom: customGear }));
    } catch {}
  }, [gymPreset, customGear, gearLoaded]);

  const preset = GYM_PRESETS.find((p) => p.id === gymPreset);
  const gear = preset.gear ?? customGear;
  const gymSummary = preset.id === "custom" ? `Custom (${customGear.length} items)` : preset.label;

  // Results update live if the equipment setting changes after searching.
  const results = useMemo(
    () => (query ? getRecommendations(query.exerciseId, query.issueIds, gear) : null),
    [query, gear]
  );

  useEffect(() => setShowAll(false), [query, gear]);

  function toggleGear(id) {
    setCustomGear((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function changeGym() {
    gymRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    gymRef.current?.querySelector("input:checked")?.focus({ preventScroll: true });
  }

  function toggleIssue(id) {
    setIssueIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function handleSubmit(e) {
    e.preventDefault();
    const errs = [];
    if (!exerciseId) errs.push("Please select the exercise you planned to do.");
    if (issueIds.length === 0) errs.push("Please select at least one issue you're dealing with.");
    setErrors(errs);
    if (errs.length) {
      setQuery(null);
      return;
    }
    setQuery({ exerciseId, issueIds });
    setRunId((n) => n + 1);
    setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  }

  const multi = results && results.issues.length > 1;

  return (
    <>
    <header className="appbar">
      <div className="appbar-inner">
        <div className="brand">
          <svg className="logo" viewBox="0 0 40 40" aria-hidden="true">
            <rect width="40" height="40" rx="10" fill="#fff" />
            <rect x="6" y="13" width="5" height="14" rx="1.5" fill="currentColor" />
            <rect x="11.5" y="16" width="3.5" height="8" rx="1" fill="currentColor" />
            <rect x="15" y="18.5" width="10" height="3" fill="currentColor" />
            <rect x="25" y="16" width="3.5" height="8" rx="1" fill="currentColor" />
            <rect x="29" y="13" width="5" height="14" rx="1.5" fill="currentColor" />
          </svg>
          <div>
            <h1>4everLift</h1>
            <p className="tagline">Train around it, not through it.</p>
          </div>
        </div>
        <ThemeToggle />
      </div>
    </header>
    <main className="container">

      <form onSubmit={handleSubmit} className="panel" noValidate>
        <fieldset className="fieldset fieldset-first" ref={gymRef}>
          <legend className="label">1. Where are you training?</legend>
          <GymSelector
            preset={gymPreset}
            customGear={customGear}
            onPreset={setGymPreset}
            onToggleGear={toggleGear}
          />
        </fieldset>

        <label htmlFor="exercise" className="label label-spaced">
          2. Exercise you planned to do
        </label>
        <ExercisePicker
          id="exercise"
          value={exerciseId}
          onChange={setExerciseId}
          invalid={errors.length > 0 && !exerciseId}
        />

        <fieldset className="fieldset">
          <legend className="label">3. Where does it bother you?</legend>
          <p className="field-hint">Tap the sore area on the body. Tap again to remove it.</p>
          <BodyMap selected={issueIds} onToggle={toggleIssue} />
          <p className="field-hint list-hint">Or choose from the list:</p>
          <ul className="issue-list">
            {ISSUES.map((issue) => {
              const on = issueIds.includes(issue.id);
              return (
                <li key={issue.id}>
                  <label className={`issue-option ${on ? "is-on" : ""}`}>
                    <input type="checkbox" checked={on} onChange={() => toggleIssue(issue.id)} />
                    <span>{issue.label}</span>
                  </label>
                </li>
              );
            })}
          </ul>
        </fieldset>

        {errors.length > 0 && (
          <div className="error" role="alert">
            {errors.map((err) => (
              <p key={err}>{err}</p>
            ))}
          </div>
        )}

        <button type="submit" className="button">
          Find alternatives
        </button>
        <p className="mini-disclaimer">
          Not medical advice. <a href="#disclaimer">Read the full disclaimer</a>.
        </p>
      </form>

      {results && (
        <section key={runId} ref={resultsRef} className="results" aria-live="polite">
          <div className="results-head">
            <h2>Your results</h2>
            <LegendTip issuesText={results.issues.map((i) => i.label).join(", ")} />
          </div>
          <p className="showing">
            Showing: <strong>{gymSummary}</strong>
            <span aria-hidden="true"> · </span>
            <button type="button" className="link-button" onClick={changeGym}>
              Change
            </button>
          </p>

          <div className="compare fade-in">
            <CompareCard item={results.original} eyebrow="Your lift" showIssueNames={multi} />
            <span className="compare-arrow" aria-hidden="true">→</span>
            {results.alternatives[0] ? (
              <CompareCard item={results.alternatives[0]} eyebrow="Best swap" showIssueNames={multi} />
            ) : (
              <div className="compare-card compare-empty">
                <span className="eyebrow">Best swap</span>
                <p>No swaps match your equipment yet.</p>
              </div>
            )}
          </div>

          {(() => {
            const list = showAll ? results.withAll : results.alternatives;
            return (
              <>
                <h2 className="section-title">
                  {showAll ? `Top ${list.length} alternatives (all equipment)` : `Top ${list.length} alternatives`}
                </h2>
                {list.length > 0 && (
                  <ol className="cards">
                    {list.map((alt, i) => (
                      <ExerciseCard key={alt.exercise.id} item={alt} rank={i + 1} showIssueNames={multi} delay={i} />
                    ))}
                  </ol>
                )}
                {results.hiddenCount > 0 && (
                  <div className="shortfall">
                    <p>
                      {showAll
                        ? `Showing ${results.hiddenCount} ${results.hiddenCount === 1 ? "option" : "options"} that ${
                            results.hiddenCount === 1 ? "needs" : "need"
                          } equipment you don't have.`
                        : `${results.hiddenCount} more ${results.hiddenCount === 1 ? "option needs" : "options need"} equipment you don't have.`}
                    </p>
                    <button type="button" className="secondary-button" onClick={() => setShowAll((v) => !v)}>
                      {showAll ? "Show only my equipment" : "Show all"}
                    </button>
                  </div>
                )}
              </>
            );
          })()}

          <h2 className="section-title">Rehab &amp; mobility drills</h2>
          <ul className="drill-grid">
            {results.issues.flatMap((issue) =>
              DRILLS[issue.id].map((d) => (
                <li key={issue.id + d.name} className="drill-card fade-in">
                  <span className="drill-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24">
                      <circle cx="12" cy="4.5" r="2.2" fill="currentColor" />
                      <path
                        d="M5 9.5h14M12 9.5v5.5m0 0-4 6m4-6 4 6"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                  <div className="drill-body">
                    <span className="drill-issue">{issue.label}</span>
                    <div className="drill-head">
                      <h3>{d.name}</h3>
                      <span className="dose-badge">{d.dose}</span>
                    </div>
                    <p>{d.how}</p>
                  </div>
                </li>
              ))
            )}
          </ul>
        </section>
      )}

      <footer className="disclaimer" id="disclaimer" role="note">
        <strong>Not medical advice.</strong> 4everLift is for general education only and does not diagnose or treat
        any condition. Joint stress ratings are general estimates and may not match how your body responds. If you
        have pain, an injury, or a medical condition, talk to a doctor or physical therapist before training. Stop any
        exercise that causes sharp or worsening pain.
      </footer>
    </main>
    </>
  );
}
