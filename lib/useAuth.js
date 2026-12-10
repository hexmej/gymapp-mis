"use client";

import { useEffect, useState } from "react";
import { supabase } from "./supabase";

// Supabase sends an auth event (with a new user object) every time it refreshes
// the login token. Keep the same object unless it's actually a different user,
// so pages don't reload their data in the middle of what the user is doing.
const sameUser = (a, b) => a?.id === b?.id && a?.email === b?.email;

// Current Supabase user (null when logged out). `ready` turns true once checked.
export function useAuth() {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!supabase) {
      setReady(true);
      return;
    }
    const update = (next) => setUser((prev) => (sameUser(prev, next) ? prev : next));
    supabase.auth.getSession().then(({ data }) => {
      update(data.session?.user ?? null);
      setReady(true);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      update(session?.user ?? null);
      setReady(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  return { user, ready };
}
