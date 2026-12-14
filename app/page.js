"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { EXERCISES, ISSUES, DRILLS, MUSCLES, GEAR, GYM_PRESETS } from "../data/exercises";
import { getRecommendations, ratingRank } from "../lib/recommend";
import AppHeader from "./components/AppHeader";
import StressMeter from "./components/StressMeter";
import ExercisePicker from "./components/ExercisePicker";
import BodyMap from "./components/BodyMap";
import LegendTip from "./components/LegendTip";
import GymSelector from "./components/GymSelector";
import { useAuth } from "../lib/useAuth";
import { readLocalGym, writeLocalGym, saveGymToProfile, syncGymOnLogin } from "../lib/gymSettings";
import { saveSwap, savedAlternativeIds, setPendingSave } from "../lib/swaps";
import { addLimitations, getLimitations } from "../lib/limitations";
import Link from "next/link";
import SwapFeedback, { FeedbackBadge } from "./components/SwapFeedback";
import { useFeedback } from "../lib/useFeedback";
import { summarize } from "../lib/feedback";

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

// Save button for an alternative. state: "idle" | "saving" | "saved" | "error"
function SaveButton({ state = "idle", onSave, name }) {
  const saved = state === "saved";
  return (
    <button
      type="button"
      className={`save-button ${saved ? "is-saved" : ""}`}
      onClick={onSave}
      disabled={saved || state === "saving"}
      aria-label={saved ? `${name} saved` : `Save ${name}`}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M6 3.5h12a1 1 0 0 1 1 1V21l-7-4.5L5 21V4.5a1 1 0 0 1 1-1Z"
          fill={saved ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
      {saved ? "Saved" : state === "saving" ? "Saving…" : state === "error" ? "Try again" : "Save"}
    </button>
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
function CompareCard({ item, eyebrow, showIssueNames, saveState, onSave, feedback }) {
  return (
    <div className={`compare-card rate-${item.worstRating.key}`}>
      <span className="eyebrow">{eyebrow}</span>
      <h3>{item.exercise.name}</h3>
      <p className="meta">
        {muscleNames(item.exercise)} · {item.exercise.equipment}
      </p>
      {feedback && <FeedbackBadge summary={feedback.summary} issueIds={feedback.issueIds} />}
      <NeedsTag missing={item.missing} prefix="You don't have" />
      <Meters item={item} showIssueNames={showIssueNames} />
      {feedback && <SwapFeedback name={item.exercise.name} {...feedback} />}
      {onSave && <SaveButton state={saveState} onSave={onSave} name={item.exercise.name} />}
    </div>
  );
}

function ExerciseCard({ item, rank, showIssueNames, delay = 0, saveState, onSave, feedback }) {
  const { exercise } = item;
  return (
    <li
      className={`card fade-in rate-${item.worstRating.key} ${item.missing?.length ? "card-needs-gear" : ""}`}
      style={{ animationDelay: `${80 + delay * 60}ms` }}
    >
      <div className="card-head">
        <span className="rank">#{rank}</span>
        <h3>{exercise.name}</h3>
        <SaveButton state={saveState} onSave={onSave} name={exercise.name} />
      </div>
      <p className="meta">
        {muscleNames(exercise)} · {exercise.equipment} · <span className="meta-match">{item.match} match</span>
      </p>
      <FeedbackBadge summary={feedback.summary} issueIds={feedback.issueIds} />
      <NeedsTag missing={item.missing} />
      <Meters item={item} showIssueNames={showIssueNames} />
      <SwapFeedback name={exercise.name} {...feedback} />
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

  const router = useRouter();
  const { user, ready } = useAuth();
  const [saveStates, setSaveStates] = useState({}); // alternative id -> save state
  const [profileLimits, setProfileLimits] = useState(null); // saved limitation ids, when logged in
  const [limitsNote, setLimitsNote] = useState("");
  const issuesTouched = useRef(false);

  // Swap feedback (thumbs up / down). Ranking uses a snapshot taken when the
  // feedback loads or a search runs, so cards don't jump around while rating.
  const fb = useFeedback(user, (value) =>
    value === 1
      ? "Thanks! It'll move higher in your next search for this."
      : value === -1
        ? "Got it. It'll move lower next time, but won't be hidden."
        : "Rating removed."
  );
  const [rankFeedback, setRankFeedback] = useState({});
  useEffect(() => {
    setRankFeedback(fb.loaded ? fb.feedback : {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fb.loaded]);

  // Logged in: load saved limitations and pre-select them (unless the user already picked issues).
  useEffect(() => {
    if (!user) {
      setProfileLimits(null);
      return;
    }
    getLimitations()
      .then((rows) => {
        const ids = rows.map((r) => r.issue_id);
        setProfileLimits(ids);
        if (ids.length && !issuesTouched.current) {
          setIssueIds(ids);
          setLimitsNote("Selected from your profile.");
        }
      })
      .catch(() => setProfileLimits(null));
  }, [user]);

  async function saveIssuesToProfile(ids) {
    try {
      await addLimitations(user.id, ids);
      setProfileLimits((prev) => [...new Set([...(prev ?? []), ...ids])]);
      setLimitsNote("Saved to your profile.");
    } catch {
      setLimitsNote("Couldn't save to your profile. Please try again.");
    }
  }

  // Equipment setting, remembered in localStorage (no account needed) and
  // copied to the user's profile when logged in.
  const [gymPreset, setGymPreset] = useState("full");
  const [customGear, setCustomGear] = useState(GYM_PRESETS.find((p) => p.id === "home").gear);
  const [gymCollapsed, setGymCollapsed] = useState(false);
  const [gymChosen, setGymChosen] = useState(false); // has the user actually picked one?
  const gymEdited = useRef(false); // changed by the user on this page (not just loaded)

  function applyGym(setting) {
    setGymPreset(setting.preset);
    if (setting.custom.length || setting.preset === "custom") setCustomGear(setting.custom);
    setGymChosen(true);
    setGymCollapsed(true); // they've picked before: show the one-line summary
  }

  useEffect(() => {
    const saved = readLocalGym();
    if (saved) applyGym(saved);
  }, []);

  // Logged in: use the account's saved setting (unless they've already changed it here).
  useEffect(() => {
    if (!user) return;
    syncGymOnLogin(user.id).then((setting) => {
      if (setting && !gymEdited.current) applyGym(setting);
    });
  }, [user]);

  // Store a setting once one is chosen. Runs only when the equipment changes,
  // not when someone logs in or out (logging out clears it). The account is only
  // updated when the user changes it here, never just because a page loaded.
  const userRef = useRef(user);
  userRef.current = user;
  useEffect(() => {
    if (!gymChosen) return;
    const setting = { preset: gymPreset, custom: customGear };
    writeLocalGym(setting);
    if (userRef.current && gymEdited.current) saveGymToProfile(userRef.current.id, setting);
  }, [gymPreset, customGear, gymChosen]);

  const preset = GYM_PRESETS.find((p) => p.id === gymPreset);
  const gear = preset.gear ?? customGear;
  const gymSummary = preset.id === "custom" ? `Custom (${customGear.length} items)` : preset.label;

  // Results update live if the equipment setting changes after searching.
  const results = useMemo(
    () =>
      query
        ? getRecommendations(query.exerciseId, query.issueIds, gear, 5, (id) =>
            summarize(rankFeedback, id, query.issueIds).net
          )
        : null,
    [query, gear, rankFeedback]
  );

  useEffect(() => setShowAll(false), [query, gear]);

  // Mark alternatives that are already in Saved swaps for this search.
  useEffect(() => {
    setSaveStates({});
    if (!user || !query) return;
    savedAlternativeIds(query.exerciseId, query.issueIds).then((ids) =>
      setSaveStates(Object.fromEntries(ids.map((id) => [id, "saved"])))
    );
  }, [user, query]);

  async function handleSave(alt) {
    const swap = {
      originalId: query.exerciseId,
      alternativeId: alt.exercise.id,
      issueIds: query.issueIds,
      stress: alt.worst,
      rating: alt.worstRating.key,
    };
    if (!user) {
      // Logged-out users can search freely; they only need an account to save.
      setPendingSave(swap);
      router.push("/login");
      return;
    }
    setSaveStates((s) => ({ ...s, [alt.exercise.id]: "saving" }));
    try {
      await saveSwap(swap);
      setSaveStates((s) => ({ ...s, [alt.exercise.id]: "saved" }));
    } catch {
      setSaveStates((s) => ({ ...s, [alt.exercise.id]: "error" }));
    }
  }

  function pickPreset(id) {
    gymEdited.current = true;
    setGymPreset(id);
    setGymChosen(true);
    if (id !== "custom") setGymCollapsed(true);
  }

  function toggleGear(id) {
    gymEdited.current = true;
    setGymChosen(true);
    setCustomGear((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function toggleIssue(id) {
    issuesTouched.current = true;
    setLimitsNote("");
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
    setRankFeedback(fb.feedback); // new search: apply the latest ratings
    fb.clearNotes(); // and clear "It'll move higher next time" from the last search
    setRunId((n) => n + 1);
    setFormCollapsed(true);
    setGymCollapsed(true);
    if (!gymChosen) gymEdited.current = true; // searching with the default counts as choosing it
    setGymChosen(true);
    setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  }

  const multi = results && results.issues.length > 1;
  const list = results ? (showAll ? results.withAll : results.alternatives) : [];
  // "Best swap" is the top of the list shown (so nothing below it has a better
  // joint rating), and only when it's easier on the joints than the original.
  const best = list[0] && ratingRank(list[0]) < ratingRank(results.original) ? list[0] : null;
  const alreadyFriendly = results && ratingRank(results.original) === 0;
  const others = best ? list.filter((a) => a.exercise.id !== best.exercise.id) : list;
  const firstRank = best ? 2 : 1;
  const feedbackFor = (alt) => ({
    user,
    ready,
    issueIds: query.issueIds,
    summary: fb.summaryFor(alt.exercise.id, query.issueIds),
    busy: !!fb.busy[alt.exercise.id],
    note: fb.notes[alt.exercise.id],
    onRate: (value) => fb.rate(alt.exercise.id, query.issueIds, value),
  });

  return (
    <>
      <AppHeader />

      <main className="container">
        <div ref={formRef} className="form-anchor">
          {!(formCollapsed && query) && (
            <p className="search-intro">
              Pick your planned lift and what&apos;s bothering you. Get joint-friendlier swaps that train the same muscles.
            </p>
          )}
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
                {user && profileLimits && (() => {
                  const unsaved = issueIds.filter((id) => !profileLimits.includes(id));
                  return (
                    <p className="profile-hint">
                      {limitsNote && <span>{limitsNote} </span>}
                      {unsaved.length > 0 ? (
                        <button type="button" className="link-button" onClick={() => saveIssuesToProfile(unsaved)}>
                          Save {unsaved.length === 1 ? ISSUES.find((i) => i.id === unsaved[0]).label.toLowerCase() : `${unsaved.length} issues`} to my profile
                        </button>
                      ) : (
                        profileLimits.length > 0 && <Link href="/profile">Manage on Profile</Link>
                      )}
                    </p>
                  );
                })()}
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
                <CompareCard
                  item={best}
                  eyebrow="Best swap"
                  showIssueNames={multi}
                  saveState={saveStates[best.exercise.id]}
                  onSave={() => handleSave(best)}
                  feedback={feedbackFor(best)}
                />
              ) : (
                <div className="compare-card compare-empty" role="status">
                  {alreadyFriendly ? (
                    <>
                      <span className="eyebrow">No swap needed</span>
                      <p>
                        Your lift is already joint-friendly for this.
                        {others.length > 0 && " Similar options are below if you want variety."}
                      </p>
                    </>
                  ) : (
                    <>
                      <span className="eyebrow">No better swap</span>
                      <p>No joint-friendlier option with your equipment. Try changing your equipment or reducing the load.</p>
                    </>
                  )}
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
                    saveState={saveStates[alt.exercise.id]}
                    onSave={() => handleSave(alt)}
                    feedback={feedbackFor(alt)}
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
