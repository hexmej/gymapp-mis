"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import AppHeader from "../components/AppHeader";
import { GYM_PRESETS, ISSUES } from "../../data/exercises";
import { supabaseConfigured } from "../../lib/supabase";
import { useAuth } from "../../lib/useAuth";
import { readLocalGym } from "../../lib/gymSettings";
import { addLimitations, getLimitations, removeLimitation } from "../../lib/limitations";

const ISSUE_LABEL = Object.fromEntries(ISSUES.map((i) => [i.id, i.label]));
const dateText = (iso) => new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });

export default function ProfilePage() {
  const { user, ready } = useAuth();
  const [limits, setLimits] = useState(null); // [{ issue_id, created_at }]
  const [toAdd, setToAdd] = useState([]);
  const [busy, setBusy] = useState(null); // issue id being removed, or "add"
  const [error, setError] = useState("");
  const [message, setMessage] = useState(null); // { text, undoId? }
  const [gymLabel, setGymLabel] = useState("");

  useEffect(() => {
    const gym = readLocalGym();
    const preset = GYM_PRESETS.find((p) => p.id === gym?.preset);
    setGymLabel(preset ? (preset.id === "custom" ? `Custom (${gym.custom.length} items)` : preset.label) : "Not set yet");
  }, []);

  async function load() {
    try {
      setLimits(await getLimitations());
    } catch {
      setError("Couldn't load your limitations. If you just set up 4everLift, run supabase/profile_limitations.sql in Supabase.");
    }
  }

  useEffect(() => {
    if (user) load();
  }, [user]);

  const savedIds = limits?.map((l) => l.issue_id) ?? [];
  const available = ISSUES.filter((i) => !savedIds.includes(i.id));

  async function handleAdd() {
    setBusy("add");
    setError("");
    try {
      await addLimitations(user.id, toAdd);
      const labels = toAdd.map((id) => ISSUE_LABEL[id]).join(", ");
      setToAdd([]);
      await load();
      setMessage({ text: `Saved to your profile: ${labels}. They'll be selected automatically when you search.` });
    } catch {
      setError("Couldn't save. Please try again.");
    }
    setBusy(null);
  }

  async function handleRemove(issueId) {
    setBusy(issueId);
    setError("");
    try {
      await removeLimitation(issueId);
      setLimits((list) => list.filter((l) => l.issue_id !== issueId));
      setMessage({
        text: `${ISSUE_LABEL[issueId]} removed. Glad it's healed! Future searches won't include it.`,
        undoId: issueId,
      });
    } catch {
      setError("Couldn't remove that limitation. Please try again.");
    }
    setBusy(null);
  }

  async function handleUndo(issueId) {
    setMessage(null);
    try {
      await addLimitations(user.id, [issueId]);
      await load();
      setMessage({ text: `${ISSUE_LABEL[issueId]} added back to your profile.` });
    } catch {
      setError("Couldn't undo. Please add it again below.");
    }
  }

  return (
    <>
      <AppHeader />
      <main className="container">
        <div className="page-head">
          <h2>Profile</h2>
        </div>

        {!supabaseConfigured ? (
          <div className="panel empty">
            <p>Supabase isn't set up yet. Add your project URL and anon key to .env.local, then restart the dev server.</p>
          </div>
        ) : !ready ? null : !user ? (
          <div className="panel empty">
            <p>Log in to save your issues and limitations to your profile.</p>
            <Link href="/login" className="button button-link">
              Log in
            </Link>
          </div>
        ) : (
          <>
            <div className="panel profile-account">
              <p>
                <span className="muted">Signed in as</span> <strong>{user.email}</strong>
              </p>
              <p>
                <span className="muted">Training at</span> <strong>{gymLabel}</strong>
                <span aria-hidden="true"> · </span>
                <Link href="/">Change on Search</Link>
              </p>
            </div>

            {message && (
              <div className="notice notice-row" role="status">
                <span>{message.text}</span>
                {message.undoId && (
                  <button type="button" className="link-button" onClick={() => handleUndo(message.undoId)}>
                    Undo
                  </button>
                )}
              </div>
            )}
            {error && (
              <div className="error" role="alert">
                <p>{error}</p>
              </div>
            )}

            <section className="panel">
              <h3 className="panel-title">Your limitations</h3>
              <p className="field-hint">These are selected automatically every time you search.</p>
              {limits === null ? (
                <p className="muted">Loading…</p>
              ) : limits.length === 0 ? (
                <p className="muted">No limitations saved. Add any you're dealing with below.</p>
              ) : (
                <ul className="limit-list">
                  {limits.map((l) => (
                    <li key={l.issue_id} className="limit-item">
                      <div>
                        <strong>{ISSUE_LABEL[l.issue_id] ?? l.issue_id}</strong>
                        <span className="limit-date">Added {dateText(l.created_at)}</span>
                      </div>
                      <button
                        type="button"
                        className="healed-button"
                        onClick={() => handleRemove(l.issue_id)}
                        disabled={busy === l.issue_id}
                        aria-label={`Mark ${ISSUE_LABEL[l.issue_id]} as healed and remove it`}
                      >
                        <svg viewBox="0 0 16 16" aria-hidden="true">
                          <path d="m3.5 8.5 3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        {busy === l.issue_id ? "Removing…" : "Healed – remove"}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {limits !== null && available.length > 0 && (
              <section className="panel">
                <h3 className="panel-title">Add a limitation</h3>
                <div className="chips">
                  {available.map((issue) => {
                    const on = toAdd.includes(issue.id);
                    return (
                      <button
                        key={issue.id}
                        type="button"
                        className={`chip ${on ? "chip-on" : ""}`}
                        aria-pressed={on}
                        onClick={() => setToAdd((list) => (on ? list.filter((x) => x !== issue.id) : [...list, issue.id]))}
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
                <button type="button" className="button" onClick={handleAdd} disabled={!toAdd.length || busy === "add"}>
                  {busy === "add" ? "Saving…" : toAdd.length ? `Save ${toAdd.length} to profile` : "Pick limitations to save"}
                </button>
              </section>
            )}
          </>
        )}
      </main>
    </>
  );
}
