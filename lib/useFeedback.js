"use client";

import { useEffect, useRef, useState } from "react";
import { clearRating, feedbackKey, loadFeedback, rateSwap, summarize } from "./feedback";

// Loads the logged-in user's swap feedback and handles thumbs up / down taps.
// messages(value) gives the note shown under the buttons after a change
// (value: 1, -1, or 0 for removed).
export function useFeedback(user, messages) {
  const [feedback, setFeedbackState] = useState({});
  const latest = useRef({}); // always the newest feedback, even between renders
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState({}); // exerciseId -> true while saving
  const [notes, setNotes] = useState({}); // exerciseId -> note text

  // Change only the given keys (value undefined = remove), keeping every other
  // card's rating as it is right now.
  function setKeys(values) {
    const updated = { ...latest.current };
    for (const [key, value] of Object.entries(values)) {
      if (value === undefined) delete updated[key];
      else updated[key] = value;
    }
    latest.current = updated;
    setFeedbackState(updated);
  }

  useEffect(() => {
    latest.current = {};
    setFeedbackState({});
    setNotes({});
    setLoaded(false);
    if (!user) return;
    loadFeedback()
      .then((f) => {
        latest.current = f;
        setFeedbackState(f);
        setLoaded(true);
      })
      .catch((err) => {
        console.error("Couldn't load swap feedback:", err);
        setLoaded(true);
      });
  }, [user]);

  // Tap a thumb: rate the exercise for every issue in issueIds, or remove the
  // rating if that thumb is already on for all of them.
  async function rate(exerciseId, issueIds, value) {
    const keys = issueIds.map((id) => feedbackKey(exerciseId, id));
    const previous = Object.fromEntries(keys.map((k) => [k, latest.current[k]]));
    const next = summarize(latest.current, exerciseId, issueIds).state === value ? 0 : value;

    setKeys(Object.fromEntries(keys.map((k) => [k, next || undefined]))); // show it right away
    setBusy((b) => ({ ...b, [exerciseId]: true }));
    try {
      if (next) await rateSwap(user.id, exerciseId, issueIds, next);
      else await clearRating(exerciseId, issueIds);
      setNotes((n) => ({ ...n, [exerciseId]: messages(next) }));
    } catch (err) {
      console.error("Couldn't save swap feedback:", err);
      setKeys(previous); // undo just this card's change
      setNotes((n) => ({ ...n, [exerciseId]: "Couldn't save your rating. Please try again." }));
    }
    setBusy((b) => ({ ...b, [exerciseId]: false }));
  }

  const summaryFor = (exerciseId, issueIds) => summarize(feedback, exerciseId, issueIds);
  // Drop the "It'll move higher next time" notes (e.g. when a new search runs).
  const clearNotes = () => setNotes({});

  return { feedback, loaded, busy, notes, rate, summaryFor, clearNotes };
}
