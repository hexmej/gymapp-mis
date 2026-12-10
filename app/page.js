"use client";

import { useRef, useState } from "react";
import { EXERCISES, ISSUES, DRILLS, MUSCLES } from "../data/exercises";
import { RATINGS, getRecommendations } from "../lib/recommend";

// Group exercises by category for the dropdown.
const GROUPS = EXERCISES.reduce((acc, e) => {
  (acc[e.category] ||= []).push(e);
  return acc;
}, {});

function RatingBadge({ rating, issueLabel }) {
  return (
    <span className={`badge badge-${rating.key}`}>
      <span className="dot" aria-hidden="true" />
      {issueLabel && <span className="badge-issue">{issueLabel}:</span>}
      {rating.label}
    </span>
  );
}

function ExerciseCard({ item, rank, isOriginal, showIssueNames }) {
  const { exercise, ratings } = item;
  return (
    <li className={`card ${isOriginal ? "card-original" : ""}`}>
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
        {!isOriginal && (
          <span className={`match match-${item.match.toLowerCase()}`}>Muscle match: {item.match}</span>
        )}
        {ratings.map((r) => (
          <RatingBadge key={r.issue.id} rating={r.rating} issueLabel={showIssueNames ? r.issue.label : null} />
        ))}
      </div>
    </li>
  );
}

export default function Home() {
  const [exerciseId, setExerciseId] = useState("");
  const [issueIds, setIssueIds] = useState([]);
  const [errors, setErrors] = useState([]);
  const [results, setResults] = useState(null);
  const resultsRef = useRef(null);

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
      setResults(null);
      return;
    }
    setResults(getRecommendations(exerciseId, issueIds));
    setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  }

  const multi = results && results.issues.length > 1;

  return (
    <main className="container">
      <header className="header">
        <h1>Exercise Swap</h1>
        <p>Pick your planned lift and what's bothering you. Get joint-friendlier alternatives that hit the same muscles.</p>
      </header>

      <p className="disclaimer" role="note">
        <strong>Not medical advice.</strong> This tool is for general education only. If you have pain, an injury, or a
        medical condition, talk to a doctor or physical therapist before training. Stop any exercise that causes sharp
        or worsening pain.
      </p>

      <form onSubmit={handleSubmit} className="panel" noValidate>
        <label htmlFor="exercise" className="label">
          1. Exercise you planned to do
        </label>
        <select
          id="exercise"
          value={exerciseId}
          onChange={(e) => setExerciseId(e.target.value)}
          className="select"
        >
          <option value="">Select an exercise…</option>
          {Object.entries(GROUPS).map(([group, list]) => (
            <optgroup key={group} label={group}>
              {list.map((ex) => (
                <option key={ex.id} value={ex.id}>
                  {ex.name}
                </option>
              ))}
            </optgroup>
          ))}
        </select>

        <fieldset className="fieldset">
          <legend className="label">2. Issues you're dealing with (pick one or more)</legend>
          <div className="chips">
            {ISSUES.map((issue) => {
              const on = issueIds.includes(issue.id);
              return (
                <label key={issue.id} className={`chip ${on ? "chip-on" : ""}`}>
                  <input type="checkbox" checked={on} onChange={() => toggleIssue(issue.id)} />
                  {issue.label}
                </label>
              );
            })}
          </div>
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
      </form>

      {results && (
        <section ref={resultsRef} className="results" aria-live="polite">
          <div className="legend panel">
            <h2>Rating legend</h2>
            <ul>
              {RATINGS.map((r) => (
                <li key={r.key}>
                  <RatingBadge rating={r} />
                </li>
              ))}
            </ul>
            <p className="hint">
              Ratings are for: <strong>{results.issues.map((i) => i.label).join(", ")}</strong>
            </p>
          </div>

          <h2 className="section-title">Your exercise</h2>
          <ul className="cards">
            <ExerciseCard item={results.original} isOriginal showIssueNames={multi} />
          </ul>

          <h2 className="section-title">Top {results.alternatives.length} alternatives</h2>
          <ol className="cards">
            {results.alternatives.map((alt, i) => (
              <ExerciseCard key={alt.exercise.id} item={alt} rank={i + 1} showIssueNames={multi} />
            ))}
          </ol>

          <h2 className="section-title">Rehab &amp; mobility drills</h2>
          {results.issues.map((issue) => (
            <div key={issue.id} className="panel drills">
              <h3>{issue.label}</h3>
              <ul>
                {DRILLS[issue.id].map((d) => (
                  <li key={d.name}>
                    <div className="drill-head">
                      <strong>{d.name}</strong>
                      <span className="dose">{d.dose}</span>
                    </div>
                    <p>{d.how}</p>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <p className="disclaimer small">
            Reminder: this is not medical advice. Ratings are general estimates and may not match how your body
            responds.
          </p>
        </section>
      )}
    </main>
  );
}
