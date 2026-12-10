import { supabase } from "./supabase";

// A swap the user wants to keep: original exercise -> alternative, for the selected issues.
// swap = { originalId, alternativeId, issueIds, stress, rating }
const PENDING_KEY = "4everlift-pending-save";

function toRow(swap) {
  return {
    original_id: swap.originalId,
    alternative_id: swap.alternativeId,
    issue_ids: [...swap.issueIds].sort(),
    stress: swap.stress,
    rating: swap.rating,
  };
}

// Returns "saved", "exists" (already saved earlier) or throws.
export async function saveSwap(swap) {
  const { error } = await supabase.from("saved_swaps").insert(toRow(swap));
  if (!error) return "saved";
  if (error.code === "23505") return "exists"; // unique violation
  throw error;
}

export async function listSwaps() {
  const { data, error } = await supabase.from("saved_swaps").select("*").order("created_at", { ascending: false });
  if (error) throw error;
  return data;
}

export async function deleteSwap(id) {
  const { error } = await supabase.from("saved_swaps").delete().eq("id", id);
  if (error) throw error;
}

// Alternatives already saved for this exact search (same original and issues).
export async function savedAlternativeIds(originalId, issueIds) {
  const key = [...issueIds].sort().join(",");
  const { data, error } = await supabase
    .from("saved_swaps")
    .select("alternative_id, issue_ids")
    .eq("original_id", originalId);
  if (error) return [];
  return data.filter((r) => [...r.issue_ids].sort().join(",") === key).map((r) => r.alternative_id);
}

// Logged-out users: remember the swap they tried to save until they log in.
export function setPendingSave(swap) {
  try {
    sessionStorage.setItem(PENDING_KEY, JSON.stringify(swap));
  } catch {}
}

export function takePendingSave() {
  try {
    const value = JSON.parse(sessionStorage.getItem(PENDING_KEY));
    sessionStorage.removeItem(PENDING_KEY);
    return value;
  } catch {
    return null;
  }
}
