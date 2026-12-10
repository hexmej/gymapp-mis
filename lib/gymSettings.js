import { GEAR, GYM_PRESETS } from "../data/exercises";
import { supabase } from "./supabase";

// The equipment setting lives in localStorage so it works without an account.
// Once logged in, the account's saved setting wins; the browser's choice is only
// copied to the account if the account doesn't have one yet (e.g. right after
// signing up). Logging out clears it so the next person starts fresh.
export const GEAR_KEY = "4everlift-equipment";
const GEAR_IDS = new Set(GEAR.map((g) => g.id));

function clean(setting) {
  if (!setting || !GYM_PRESETS.some((p) => p.id === setting.preset)) return null;
  const custom = Array.isArray(setting.custom) ? setting.custom.filter((g) => GEAR_IDS.has(g)) : [];
  return { preset: setting.preset, custom };
}

// Returns { preset, custom } if the user has picked a setting on this device, else null.
export function readLocalGym() {
  try {
    return clean(JSON.parse(localStorage.getItem(GEAR_KEY)));
  } catch {
    return null;
  }
}

export function writeLocalGym(setting) {
  try {
    localStorage.setItem(GEAR_KEY, JSON.stringify(setting));
  } catch {}
}

export function clearLocalGym() {
  try {
    localStorage.removeItem(GEAR_KEY);
  } catch {}
}

export async function saveGymToProfile(userId, setting) {
  if (!supabase || !userId || !setting) return;
  await supabase.from("profiles").upsert({
    id: userId,
    gym_preset: setting.preset,
    custom_gear: setting.custom,
    updated_at: new Date().toISOString(),
  });
}

async function loadProfileGym(userId) {
  const { data, error } = await supabase.from("profiles").select("gym_preset, custom_gear").eq("id", userId).maybeSingle();
  if (error) throw error;
  return clean(data && { preset: data.gym_preset, custom: data.custom_gear ?? [] });
}

// On log in / sign up. Returns the setting to use (or null if there's none yet).
// - The account has a saved setting: use it (and mirror it in this browser).
// - It doesn't: copy what was picked in this browser to the account, if anything.
export async function syncGymOnLogin(userId) {
  if (!supabase || !userId) return null;
  let fromProfile;
  try {
    fromProfile = await loadProfileGym(userId);
  } catch {
    return readLocalGym(); // can't reach the profile: keep what's here, change nothing
  }
  if (fromProfile) {
    writeLocalGym(fromProfile);
    return fromProfile;
  }
  const local = readLocalGym();
  if (local) await saveGymToProfile(userId, local);
  return local;
}
