"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AppHeader from "../components/AppHeader";
import { supabase, supabaseConfigured } from "../../lib/supabase";
import { useAuth } from "../../lib/useAuth";
import { syncGymOnLogin } from "../../lib/gymSettings";
import { saveSwap, takePendingSave } from "../../lib/swaps";

export default function LoginPage() {
  const router = useRouter();
  const { user, ready } = useAuth();
  const [mode, setMode] = useState("login"); // "login" | "signup"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [hasPending, setHasPending] = useState(false);

  useEffect(() => {
    try {
      setHasPending(Boolean(sessionStorage.getItem("4everlift-pending-save")));
    } catch {}
  }, []);

  // Already logged in (e.g. opened /login directly): go to Saved swaps.
  useEffect(() => {
    if (ready && user && !busy) router.replace("/saved");
  }, [ready, user, busy, router]);

  async function finishLogin(userId) {
    await syncGymOnLogin(userId);
    const pending = takePendingSave();
    if (pending) {
      try {
        await saveSwap(pending);
        router.replace("/saved?saved=1");
        return;
      } catch {
        router.replace("/saved?saved=0");
        return;
      }
    }
    router.replace("/");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (!email.trim() || !password) {
      setError("Enter your email and password.");
      return;
    }
    if (mode === "signup" && password.length < 6) {
      setError("Use a password with at least 6 characters.");
      return;
    }
    setBusy(true);
    const { data, error: authError } =
      mode === "login"
        ? await supabase.auth.signInWithPassword({ email: email.trim(), password })
        : await supabase.auth.signUp({ email: email.trim(), password });

    if (authError) {
      setError(authError.message);
      setBusy(false);
      return;
    }
    if (!data.session) {
      // Happens only if "Confirm email" is still turned on in Supabase.
      setError("Your account was created, but Supabase is asking for email confirmation. Turn off “Confirm email” in Supabase Auth settings, then log in.");
      setBusy(false);
      return;
    }
    await finishLogin(data.user.id);
  }

  return (
    <>
      <AppHeader />
      <main className="container narrow">
        <div className="panel auth">
          <h2>{mode === "login" ? "Log in" : "Create account"}</h2>
          <p className="auth-intro">
            {hasPending
              ? "Log in to save that swap. You'll find it on your Saved swaps page."
              : "Log in to save swaps and keep your equipment setting. Searching works without an account."}
          </p>

          {!supabaseConfigured ? (
            <div className="error" role="alert">
              <p>Supabase isn't set up yet. Add your project URL and anon key to .env.local, then restart the dev server.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate>
              <div className="auth-tabs" role="tablist" aria-label="Log in or sign up">
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === "login"}
                  className={`auth-tab ${mode === "login" ? "is-on" : ""}`}
                  onClick={() => {
                    setMode("login");
                    setError("");
                  }}
                >
                  Log in
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === "signup"}
                  className={`auth-tab ${mode === "signup" ? "is-on" : ""}`}
                  onClick={() => {
                    setMode("signup");
                    setError("");
                  }}
                >
                  Sign up
                </button>
              </div>

              <label className="label" htmlFor="email">
                Email
              </label>
              <input
                id="email"
                className="text-input"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />

              <label className="label label-spaced" htmlFor="password">
                Password
              </label>
              <input
                id="password"
                className="text-input"
                type="password"
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              {mode === "signup" && <p className="field-hint auth-hint">At least 6 characters.</p>}

              {error && (
                <div className="error" role="alert">
                  <p>{error}</p>
                </div>
              )}

              <button type="submit" className="button" disabled={busy}>
                {busy ? "Please wait…" : mode === "login" ? "Log in" : "Create account"}
              </button>
            </form>
          )}

          <p className="auth-back">
            <Link href="/">← Back to search</Link>
          </p>
        </div>
      </main>
    </>
  );
}
