import { supabase } from "./supabase";

// The user's saved issues / limitations (ids from ISSUES in data/exercises.js).
// Row level security in Supabase limits every query to the logged-in user's rows.

export async function getLimitations() {
  const { data, error } = await supabase
    .from("user_limitations")
    .select("issue_id, created_at")
    .order("created_at", { ascending: true });
  if (error) throw error;
  return data;
}

export async function addLimitations(userId, issueIds) {
  if (!issueIds.length) return;
  const rows = issueIds.map((issue_id) => ({ user_id: userId, issue_id }));
  const { error } = await supabase
    .from("user_limitations")
    .upsert(rows, { onConflict: "user_id,issue_id", ignoreDuplicates: true });
  if (error) throw error;
}

export async function removeLimitation(issueId) {
  const { error } = await supabase.from("user_limitations").delete().eq("issue_id", issueId);
  if (error) throw error;
}
