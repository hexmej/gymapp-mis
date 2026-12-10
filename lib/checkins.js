import { supabase } from "./supabase";

// Daily pain check-ins: score 0 (no pain) – 10 (worst pain) per issue per day.
// Row level security in Supabase limits every query to the logged-in user's rows.

export const HIGH_PAIN = 7; // at or above this, suggest seeing a professional
export const NOTE_MAX = 200;

// Today's date in the user's own time zone, as YYYY-MM-DD.
export function localToday() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function painLabel(score) {
  if (score === 0) return "No pain";
  if (score <= 3) return "Mild";
  if (score <= 6) return "Moderate";
  if (score <= 9) return "Severe";
  return "Worst pain";
}

// Band used for colors: low (0–3), mid (4–6), high (7–10).
export const painBand = (score) => (score >= HIGH_PAIN ? "high" : score >= 4 ? "mid" : "low");

export async function listCheckins() {
  const { data, error } = await supabase
    .from("pain_checkins")
    .select("issue_id, checkin_date, score, note")
    .order("checkin_date", { ascending: true });
  if (error) throw error;
  return data;
}

export async function checkinsOn(date) {
  const { data, error } = await supabase.from("pain_checkins").select("issue_id, score, note").eq("checkin_date", date);
  if (error) throw error;
  return data;
}

// Save today's check-in; a second check-in on the same day updates it.
// entries = [{ issueId, score, note }]
export async function saveCheckins(userId, date, entries) {
  const now = new Date().toISOString();
  const rows = entries.map((e) => ({
    user_id: userId,
    issue_id: e.issueId,
    checkin_date: date,
    score: e.score,
    note: e.note?.trim() ? e.note.trim().slice(0, NOTE_MAX) : null,
    updated_at: now,
  }));
  const { error } = await supabase.from("pain_checkins").upsert(rows, { onConflict: "user_id,issue_id,checkin_date" });
  if (error) throw error;
}

// Trend: latest score vs the average of up to 3 check-ins before it.
// A change of 1 point or more counts as up/down. Needs at least 2 check-ins.
export function trendOf(points) {
  if (points.length < 2) return null;
  const latest = points[points.length - 1].score;
  const prev = points.slice(-4, -1).map((p) => p.score);
  const avg = prev.reduce((a, b) => a + b, 0) / prev.length;
  const diff = latest - avg;
  if (diff >= 1) return "up";
  if (diff <= -1) return "down";
  return "steady";
}
