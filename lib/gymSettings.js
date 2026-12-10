import { GEAR, GYM_PRESETS } from "../data/exercises";
import { supabase } from "./supabase";

// The equipment setting lives in localStorage so it works without an account,
// and is copied to the user's profile once they log in.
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

export async function saveGymToProfile(userId, setting) {
  if (!supabase || !userId || !setting) return;
  await supabase.from("profiles").upsert({
    id: userId,
    gym_preset: setting.preset,
    custom_gear: setting.custom,
    updated_at: new Date().toISOString(),
  });
}

// On log in / sign up: carry over what was picked on this device to the profile.
// If nothing was picked here yet, use the setting stored on the profile instead.
export async function syncGymOnLogin(userId) {
  if (!supabase || !userId) return;
  const local = readLocalGym();
  if (local) {
    await saveGymToProfile(userId, local);
    return;
  }
  const { data } = await supabase.from("profiles").select("gym_preset, custom_gear").eq("id", userId).maybeSingle();
  const fromProfile = clean(data && { preset: data.gym_preset, custom: data.custom_gear });
  if (fromProfile) writeLocalGym(fromProfile);
}
