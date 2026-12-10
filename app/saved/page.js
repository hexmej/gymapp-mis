"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import AppHeader from "../components/AppHeader";
import StressMeter from "../components/StressMeter";
import { EXERCISES, ISSUES, MUSCLES } from "../../data/exercises";
import { RATINGS } from "../../lib/recommend";
import { GROUP_ORDER, muscleGroupOf } from "../../lib/groups";
import { supabaseConfigured } from "../../lib/supabase";
import { useAuth } from "../../lib/useAuth";
import { deleteSwap, listSwaps } from "../../lib/swaps";

const EXERCISE = Object.fromEntries(EXERCISES.map((e) => [e.id, e]));
const ISSUE_LABEL = Object.fromEntries(ISSUES.map((i) => [i.id, i.label]));
const RATING = Object.fromEntries(RATINGS.map((r) => [r.key, r]));

function SwapCard({ swap, onDelete, deleting }) {
  const original = EXERCISE[swap.original_id];
  const alternative = EXERCISE[swap.alternative_id];
  const rating = RATING[swap.rating] ?? RATINGS[3];
  return (
    <li className={`card saved-card rate-${rating.key}`}>
      <div className="saved-swap">
        <span className="saved-from">{original?.name ?? swap.original_id}</span>
        <span className="saved-arrow" aria-hidden="true">
          →
        </span>
        <span className="sr-only">swapped for</span>
        <h3>{alternative?.name ?? swap.alternative_id}</h3>
      </div>
      {alternative && (
        <p className="meta">
          {alternative.primary.map((m) => MUSCLES[m]).join(", ")} · {alternative.equipment}
        </p>
      )}
      <p className="saved-issues">For: {swap.issue_ids.map((id) => ISSUE_LABEL[id] ?? id).join(", ")}</p>
      <div className="saved-foot">
        <div className="meters">
          <StressMeter score={swap.stress} rating={rating} />
        </div>
        <button
          type="button"
          className="delete-button"
          onClick={() => onDelete(swap)}
          disabled={deleting}
          aria-label={`Delete saved swap ${original?.name} to ${alternative?.name}`}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          {deleting ? "Deleting…" : "Delete"}
        </button>
      </div>
    </li>
  );
}

export default function SavedPage() {
  const { user, ready } = useAuth();
  const [swaps, setSwaps] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    const flag = new URLSearchParams(window.location.search).get("saved");
    if (flag === "1") setNotice("Swap saved.");
    if (flag === "0") setNotice("You're logged in, but that swap couldn't be saved. Please try saving it again.");
  }, []);

  useEffect(() => {
    if (!user) return;
    listSwaps()
      .then(setSwaps)
      .catch(() => setError("Couldn't load your saved swaps. Please try again."));
  }, [user]);

  async function handleDelete(swap) {
    setDeletingId(swap.id);
    try {
      await deleteSwap(swap.id);
      setSwaps((list) => list.filter((s) => s.id !== swap.id));
    } catch {
      setError("Couldn't delete that swap. Please try again.");
    }
    setDeletingId(null);
  }

  // Group by the muscle group of the original exercise.
  const groups = swaps
    ? GROUP_ORDER.map((name) => ({
        name,
        items: swaps.filter((s) => EXERCISE[s.original_id] && muscleGroupOf(EXERCISE[s.original_id]) === name),
      })).filter((g) => g.items.length)
    : [];

  return (
    <>
      <AppHeader />
      <main className="container">
        <div className="page-head">
          <h2>Saved swaps</h2>
          {swaps?.length > 0 && <span className="count-badge">{swaps.length}</span>}
        </div>

        {notice && (
          <p className="notice" role="status">
            {notice}
          </p>
        )}

        {!supabaseConfigured ? (
          <div className="panel empty">
            <p>Supabase isn't set up yet. Add your project URL and anon key to .env.local, then restart the dev server.</p>
          </div>
        ) : !ready ? null : !user ? (
          <div className="panel empty">
            <p>Log in to see the swaps you've saved.</p>
            <Link href="/login" className="button button-link">
              Log in
            </Link>
          </div>
        ) : error ? (
          <div className="error" role="alert">
            <p>{error}</p>
          </div>
        ) : swaps === null ? (
          <p className="muted">Loading…</p>
        ) : swaps.length === 0 ? (
          <div className="panel empty">
            <p>No saved swaps yet. Search for an exercise and tap Save on an alternative you like.</p>
            <Link href="/" className="button button-link">
              Find alternatives
            </Link>
          </div>
        ) : (
          groups.map((g) => (
            <section key={g.name} className="saved-group">
              <h3 className="drill-group-title">{g.name}</h3>
              <ul className="cards">
                {g.items.map((swap) => (
                  <SwapCard key={swap.id} swap={swap} onDelete={handleDelete} deleting={deletingId === swap.id} />
                ))}
              </ul>
            </section>
          ))
        )}
      </main>
    </>
  );
}
