import { supabase } from "./supabase";

// Swap feedback: thumbs up (1) or down (-1) per exercise, per issue, per user.
// Row level security in Supabase limits every query to the logged-in user's rows.

export const feedbackKey = (exerciseId, issueId) => `${exerciseId}|${issueId}`;

// Returns { "exerciseId|issueId": 1 | -1 } for the logged-in user.
export async function loadFeedback() {
  const { data, error } = await supabase.from("swap_feedback").select("exercise_id, issue_id, rating");
  if (error) throw error;
  return Object.fromEntries(data.map((r) => [feedbackKey(r.exercise_id, r.issue_id), r.rating]));
}

// Rate an exercise for each of the given issues.
export async function rateSwap(userId, exerciseId, issueIds, rating) {
  const now = new Date().toISOString();
  const rows = issueIds.map((issue_id) => ({ user_id: userId, exercise_id: exerciseId, issue_id, rating, updated_at: now }));
  const { error } = await supabase.from("swap_feedback").upsert(rows, { onConflict: "user_id,exercise_id,issue_id" });
  if (error) throw error;
}

export async function clearRating(exerciseId, issueIds) {
  const { error } = await supabase.from("swap_feedback").delete().eq("exercise_id", exerciseId).in("issue_id", issueIds);
  if (error) throw error;
}

// Sum up the user's ratings of one exercise across the given issues.
// state: 1 / -1 when every issue has that rating, otherwise null (unrated or mixed).
export function summarize(feedback, exerciseId, issueIds) {
  const values = issueIds.map((id) => feedback?.[feedbackKey(exerciseId, id)] ?? 0);
  const up = issueIds.filter((_, i) => values[i] === 1);
  const down = issueIds.filter((_, i) => values[i] === -1);
  const state = up.length === issueIds.length ? 1 : down.length === issueIds.length ? -1 : null;
  // Average across issues: +1 = worked for every issue, -1 = didn't work for any.
  const net = issueIds.length ? values.reduce((a, b) => a + b, 0) / issueIds.length : 0;
  return { up, down, state, net };
}
