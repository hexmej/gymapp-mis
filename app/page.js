"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { EXERCISES, ISSUES, DRILLS, MUSCLES, GEAR, GYM_PRESETS } from "../data/exercises";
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
const muscleNames = (exercise) => exercise.primary.map((m) => MUSCLES[m]).join(", ");

function NeedsTag({ missing, prefix = "Needs" }) {
  if (!missing?.length) return null;
  return (
    <span className="needs">
      {prefix}: {gearNames(missing)}
    </span>
  );
}

function Meters({ item, showIssueNames }) {
  return (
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
  );
}

// Compact card for the "Your lift" vs "Best swap" comparison.
function CompareCard({ item, eyebrow, showIssueNames }) {
  return (
    <div className={`compare-card rate-${item.worstRating.key}`}>
      <span className="eyebrow">{eyebrow}</span>
      <h3>{item.exercise.name}</h3>
      <p className="meta">
        {muscleNames(item.exercise)} · {item.exercise.equipment}
      </p>
      <NeedsTag missing={item.missing} prefix="You don't have" />
      <Meters item={item} showIssueNames={showIssueNames} />
    </div>
  );
}

function ExerciseCard({ item, rank, showIssueNames, delay = 0 }) {
  const { exercise } = item;
  return (
    <li
      className={`card fade-in rate-${item.worstRating.key} ${item.missing?.length ? "card-needs-gear" : ""}`}
      style={{ animationDelay: `${80 + delay * 60}ms` }}
    >
      <div className="card-head">
        <span className="rank">#{rank}</span>
        <h3>{exercise.name}</h3>
      </div>
      <p className="meta">
        {muscleNames(exercise)} · {exercise.equipment} · <span className="meta-match">{item.match} match</span>
      </p>
      <NeedsTag missing={item.missing} />
      <Meters item={item} showIssueNames={showIssueNames} />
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
  const [showBodyMap, setShowBodyMap] = useState(false);
  const [formCollapsed, setFormCollapsed] = useState(false);
  const resultsRef = useRef(null);
  const formRef = useRef(null);

  // Equipment setting, remembered in localStorage (no account needed).
  const [gymPreset, setGymPreset] = useState("full");
  const [customGear, setCustomGear] = useState(GYM_PRESETS.find((p) => p.id === "home").gear);
  const [gymCollapsed, setGymCollapsed] = useState(false);
  const [gearLoaded, setGearLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(GEAR_KEY));
      if (saved && GYM_PRESETS.some((p) => p.id === saved.preset)) {
        setGymPreset(saved.preset);
        setGymCollapsed(true); // they've picked before: show the one-line summary
      }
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

  function pickPreset(id) {
    setGymPreset(id);
    if (id !== "custom") setGymCollapsed(true);
  }

  function toggleGear(id) {
    setCustomGear((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function toggleIssue(id) {
    setIssueIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function openForm({ gym = false } = {}) {
    setFormCollapsed(false);
    if (gym) setGymCollapsed(false);
    setTimeout(() => formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 30);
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
    setFormCollapsed(true);
    setGymCollapsed(true);
    setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  }

  const multi = results && results.issues.length > 1;
  const best = results?.alternatives[0];
  const list = results ? (showAll ? results.withAll : results.alternatives) : [];
  const others = best ? list.filter((a) => a.exercise.id !== best.exercise.id) : list;
  const firstRank = best ? 2 : 1;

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
        <div ref={formRef} className="form-anchor">
          {formCollapsed && query ? (
            <div className="panel summary">
              <p>
                <strong>{EXERCISES.find((e) => e.id === query.exerciseId)?.name}</strong>
                <span aria-hidden="true"> · </span>
                {ISSUES.filter((i) => query.issueIds.includes(i.id))
                  .map((i) => i.label)
                  .join(", ")}
                <span aria-hidden="true"> · </span>
                <button type="button" className="link-button" onClick={() => openForm()}>
                  Edit
                </button>
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="panel" noValidate>
              {gymCollapsed ? (
                <p className="training-line">
                  Training at: <strong>{gymSummary}</strong>
                  <span aria-hidden="true"> · </span>
                  <button type="button" className="link-button" onClick={() => setGymCollapsed(false)}>
                    Change
                  </button>
                </p>
              ) : (
                <fieldset className="fieldset fieldset-first">
                  <legend className="label">Where are you training?</legend>
                  <GymSelector
                    preset={gymPreset}
                    customGear={customGear}
                    onPreset={pickPreset}
                    onToggleGear={toggleGear}
                  />
                  {gymPreset === "custom" && (
                    <button type="button" className="secondary-button done-button" onClick={() => setGymCollapsed(true)}>
                      Done
                    </button>
                  )}
                </fieldset>
              )}

              <label htmlFor="exercise" className="label label-spaced">
                Exercise you planned to do
              </label>
              <ExercisePicker
                id="exercise"
                value={exerciseId}
                onChange={setExerciseId}
                invalid={errors.length > 0 && !exerciseId}
              />

              <fieldset className="fieldset">
                <legend className="label">What's bothering you?</legend>
                <div className="chips">
                  {ISSUES.map((issue) => {
                    const on = issueIds.includes(issue.id);
                    return (
                      <button
                        key={issue.id}
                        type="button"
                        className={`chip ${on ? "chip-on" : ""}`}
                        aria-pressed={on}
                        onClick={() => toggleIssue(issue.id)}
                      >
                        {on && (
                          <svg viewBox="0 0 16 16" aria-hidden="true">
                            <path d="m3.5 8.5 3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        )}
                        {issue.label}
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  className="link-button bodymap-toggle"
                  aria-expanded={showBodyMap}
                  onClick={() => setShowBodyMap((v) => !v)}
                >
                  {showBodyMap ? "Hide body map" : "Use body map"}
                </button>
                {showBodyMap && <BodyMap selected={issueIds} onToggle={toggleIssue} />}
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
          )}
        </div>

        {results && (
          <section key={runId} ref={resultsRef} className="results" aria-live="polite">
            <div className="results-head">
              <h2>Your results</h2>
              <LegendTip issuesText={results.issues.map((i) => i.label).join(", ")} />
            </div>
            <p className="showing">
              Showing: <strong>{gymSummary}</strong>
              <span aria-hidden="true"> · </span>
              <button type="button" className="link-button" onClick={() => openForm({ gym: true })}>
                Change
              </button>
            </p>

            <div className="compare fade-in">
              <CompareCard item={results.original} eyebrow="Your lift" showIssueNames={multi} />
              <span className="compare-arrow" aria-hidden="true">→</span>
              {best ? (
                <CompareCard item={best} eyebrow="Best swap" showIssueNames={multi} />
              ) : (
                <div className="compare-card compare-empty">
                  <span className="eyebrow">Best swap</span>
                  <p>No swaps match your equipment yet.</p>
                </div>
              )}
            </div>

            {(others.length > 0 || results.hiddenCount > 0) && (
              <h2 className="section-title">{showAll ? "Other options (all equipment)" : "Other options"}</h2>
            )}
            {others.length > 0 && (
              <ol className="cards">
                {others.map((alt, i) => (
                  <ExerciseCard
                    key={alt.exercise.id}
                    item={alt}
                    rank={i + firstRank}
                    showIssueNames={multi}
                    delay={i}
                  />
                ))}
              </ol>
            )}
            {results.hiddenCount > 0 && (
              <div className="shortfall">
                <p>
                  {showAll
                    ? `Including ${results.hiddenCount} ${results.hiddenCount === 1 ? "option that needs" : "options that need"} equipment you don't have.`
                    : `${results.hiddenCount} more ${results.hiddenCount === 1 ? "option needs" : "options need"} equipment you don't have.`}
                </p>
                <button type="button" className="secondary-button" onClick={() => setShowAll((v) => !v)}>
                  {showAll ? "Show only my equipment" : "Show all"}
                </button>
              </div>
            )}

            <h2 className="section-title">Rehab &amp; mobility drills</h2>
            {results.issues.map((issue) => (
              <div key={issue.id} className="drill-group">
                <h3 className="drill-group-title">{issue.label}</h3>
                <ul className="drill-grid">
                  {DRILLS[issue.id].map((d) => (
                    <li key={d.name} className="drill-card fade-in">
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
                        <div className="drill-head">
                          <h4>{d.name}</h4>
                          <span className="dose-badge">{d.dose}</span>
                        </div>
                        <p>{d.how}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
        )}

        <footer className="disclaimer" id="disclaimer" role="note">
          <strong>Not medical advice.</strong> 4everLift is for general education only and does not diagnose or treat
          any condition. Joint stress ratings are general estimates and may not match how your body responds. If you
          have pain, an injury, or a medical condition, talk to a doctor or physical therapist before training. Stop
          any exercise that causes sharp or worsening pain.
        </footer>
      </main>
    </>
  );
}
