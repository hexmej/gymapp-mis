// Local exercise database.
// stress: 0 (no stress) to 5 (very high stress) for each joint/area.
//   ankles = load on the ankle joint (used for Ankle pain).
//   ankleMobility = how far the knee must travel past the toes (Limited ankle mobility).
// primary = main target muscles, secondary = assisting muscles.
// equipment = display tag: Barbell, Dumbbell, Kettlebell, Machine (incl. cable), Band or Bodyweight.
// requires = ALL gear needed to do the exercise (ids from GEAR below).

// Gear a user can have. "Cable machine" also covers selectorized upper-body machines.
export const GEAR = [
  { id: "barbell", label: "Barbell" },
  { id: "rack", label: "Squat rack" },
  { id: "bench", label: "Bench" },
  { id: "dumbbells", label: "Dumbbells" },
  { id: "kettlebells", label: "Kettlebells" },
  { id: "cable", label: "Cable machine" },
  { id: "legMachines", label: "Leg machines" },
  { id: "beltSquat", label: "Belt squat" },
  { id: "pullupBar", label: "Pull-up bar" },
  { id: "dipBars", label: "Dip bars" },
  { id: "bands", label: "Bands" },
  { id: "bodyweight", label: "Bodyweight" },
];

// "Where are you training?" presets. Custom uses the user's own checkboxes.
export const GYM_PRESETS = [
  { id: "full", label: "Full gym", note: "All equipment", gear: GEAR.map((g) => g.id) },
  { id: "home", label: "Home gym", note: "Dumbbells, bench, bands & more", gear: ["dumbbells", "bench", "pullupBar", "bands", "kettlebells", "bodyweight"] },
  { id: "bodyweight", label: "Bodyweight only", note: "No equipment", gear: ["bodyweight"] },
  { id: "custom", label: "Custom", note: "Pick your gear", gear: null },
];

export const MUSCLES = {
  quads: "Quads",
  glutes: "Glutes",
  hamstrings: "Hamstrings",
  adductors: "Adductors",
  lowerBack: "Lower back",
  core: "Core",
  chest: "Chest",
  frontDelts: "Front delts",
  sideDelts: "Side delts",
  rearDelts: "Rear delts",
  triceps: "Triceps",
  biceps: "Biceps",
  lats: "Lats",
  upperBack: "Upper back",
  traps: "Traps",
  forearms: "Forearms",
  calves: "Calves",
};

export const EXERCISES = [
  // ---------- Squat / single-leg ----------
  { id: "back-squat", name: "Barbell Back Squat", equipment: "Barbell", requires: ["barbell", "rack"], category: "Legs – Squat", primary: ["quads", "glutes"], secondary: ["adductors", "lowerBack", "core"], stress: { lowerBack: 4, knees: 4, hips: 3, shoulders: 3, elbows: 1, wrists: 2, ankles: 4, ankleMobility: 3 } },
  { id: "front-squat", name: "Barbell Front Squat", equipment: "Barbell", requires: ["barbell", "rack"], category: "Legs – Squat", primary: ["quads", "glutes"], secondary: ["core", "upperBack"], stress: { lowerBack: 3, knees: 4, hips: 3, shoulders: 2, elbows: 2, wrists: 4, ankles: 4, ankleMobility: 5 } },
  { id: "safety-bar-squat", name: "Safety Bar Squat", equipment: "Barbell", requires: ["barbell", "rack"], category: "Legs – Squat", primary: ["quads", "glutes"], secondary: ["upperBack", "core"], stress: { lowerBack: 3, knees: 3, hips: 3, shoulders: 1, elbows: 0, wrists: 0, ankles: 4, ankleMobility: 4 } },
  { id: "box-squat", name: "Box Squat", equipment: "Barbell", requires: ["barbell", "rack", "bench"], category: "Legs – Squat", primary: ["quads", "glutes"], secondary: ["hamstrings", "adductors", "lowerBack"], stress: { lowerBack: 3, knees: 2, hips: 3, shoulders: 3, elbows: 1, wrists: 2, ankles: 2, ankleMobility: 1 } },
  { id: "goblet-squat", name: "Goblet Squat", equipment: "Dumbbell", requires: ["dumbbells"], category: "Legs – Squat", primary: ["quads", "glutes"], secondary: ["core", "adductors"], stress: { lowerBack: 2, knees: 3, hips: 2, shoulders: 1, elbows: 1, wrists: 1, ankles: 4, ankleMobility: 4 } },
  { id: "heel-elevated-goblet-squat", name: "Heel-Elevated Goblet Squat", equipment: "Dumbbell", requires: ["dumbbells"], category: "Legs – Squat", primary: ["quads", "glutes"], secondary: ["core", "adductors"], stress: { lowerBack: 2, knees: 3, hips: 2, shoulders: 1, elbows: 1, wrists: 1, ankles: 2, ankleMobility: 1 } },
  { id: "belt-squat", name: "Belt Squat", equipment: "Machine", requires: ["beltSquat"], category: "Legs – Squat", primary: ["quads", "glutes"], secondary: ["adductors"], stress: { lowerBack: 0, knees: 3, hips: 2, shoulders: 0, elbows: 0, wrists: 0, ankles: 3, ankleMobility: 3 } },
  { id: "leg-press", name: "Leg Press", equipment: "Machine", requires: ["legMachines"], category: "Legs – Squat", primary: ["quads", "glutes"], secondary: ["adductors", "hamstrings"], stress: { lowerBack: 2, knees: 3, hips: 2, shoulders: 0, elbows: 0, wrists: 0, ankles: 2, ankleMobility: 2 } },
  { id: "leg-press-high-feet", name: "Leg Press (high foot placement)", equipment: "Machine", requires: ["legMachines"], category: "Legs – Squat", primary: ["glutes", "quads"], secondary: ["hamstrings", "adductors"], stress: { lowerBack: 2, knees: 2, hips: 3, shoulders: 0, elbows: 0, wrists: 0, ankles: 1, ankleMobility: 0 } },
  { id: "hack-squat", name: "Hack Squat", equipment: "Machine", requires: ["legMachines"], category: "Legs – Squat", primary: ["quads", "glutes"], secondary: ["adductors"], stress: { lowerBack: 1, knees: 4, hips: 2, shoulders: 1, elbows: 0, wrists: 0, ankles: 3, ankleMobility: 4 } },
  { id: "spanish-squat", name: "Spanish Squat (band)", equipment: "Band", requires: ["bands"], category: "Legs – Squat", primary: ["quads"], secondary: ["glutes"], stress: { lowerBack: 0, knees: 1, hips: 1, shoulders: 0, elbows: 0, wrists: 0, ankles: 2, ankleMobility: 1 } },
  { id: "leg-extension", name: "Leg Extension", equipment: "Machine", requires: ["legMachines"], category: "Legs – Squat", primary: ["quads"], secondary: [], stress: { lowerBack: 0, knees: 4, hips: 0, shoulders: 0, elbows: 0, wrists: 0, ankles: 0, ankleMobility: 0 } },
  { id: "bulgarian-split-squat", name: "Bulgarian Split Squat", equipment: "Dumbbell", requires: ["dumbbells", "bench"], category: "Legs – Single-leg", primary: ["quads", "glutes"], secondary: ["adductors", "hamstrings"], stress: { lowerBack: 1, knees: 3, hips: 3, shoulders: 0, elbows: 0, wrists: 1, ankles: 4, ankleMobility: 4 } },
  { id: "reverse-lunge", name: "Dumbbell Reverse Lunge", equipment: "Dumbbell", requires: ["dumbbells"], category: "Legs – Single-leg", primary: ["quads", "glutes"], secondary: ["hamstrings", "adductors"], stress: { lowerBack: 1, knees: 2, hips: 2, shoulders: 0, elbows: 0, wrists: 1, ankles: 4, ankleMobility: 2 } },
  { id: "step-up", name: "Dumbbell Step-Up", equipment: "Dumbbell", requires: ["dumbbells", "bench"], category: "Legs – Single-leg", primary: ["quads", "glutes"], secondary: ["hamstrings"], stress: { lowerBack: 1, knees: 2, hips: 2, shoulders: 0, elbows: 0, wrists: 1, ankles: 4, ankleMobility: 3 } },

  // ---------- Hinge / posterior chain ----------
  { id: "deadlift", name: "Conventional Deadlift", equipment: "Barbell", requires: ["barbell"], category: "Legs – Hinge", primary: ["hamstrings", "glutes", "lowerBack"], secondary: ["quads", "traps", "upperBack", "forearms"], stress: { lowerBack: 5, knees: 2, hips: 3, shoulders: 1, elbows: 1, wrists: 2, ankles: 2, ankleMobility: 1 } },
  { id: "romanian-deadlift", name: "Romanian Deadlift", equipment: "Barbell", requires: ["barbell"], category: "Legs – Hinge", primary: ["hamstrings", "glutes"], secondary: ["lowerBack", "forearms"], stress: { lowerBack: 4, knees: 1, hips: 3, shoulders: 1, elbows: 1, wrists: 2, ankles: 1, ankleMobility: 0 } },
  { id: "trap-bar-deadlift", name: "Trap Bar Deadlift", equipment: "Barbell", requires: ["barbell"], category: "Legs – Hinge", primary: ["glutes", "quads", "hamstrings"], secondary: ["lowerBack", "traps", "forearms"], stress: { lowerBack: 3, knees: 3, hips: 2, shoulders: 1, elbows: 1, wrists: 1, ankles: 2, ankleMobility: 2 } },
  { id: "hip-thrust", name: "Barbell Hip Thrust", equipment: "Barbell", requires: ["barbell", "bench"], category: "Legs – Hinge", primary: ["glutes"], secondary: ["hamstrings", "quads"], stress: { lowerBack: 1, knees: 1, hips: 2, shoulders: 0, elbows: 0, wrists: 0, ankles: 1, ankleMobility: 0 } },
  { id: "glute-bridge", name: "Glute Bridge", equipment: "Bodyweight", requires: ["bodyweight"], category: "Legs – Hinge", primary: ["glutes"], secondary: ["hamstrings"], stress: { lowerBack: 0, knees: 1, hips: 1, shoulders: 0, elbows: 0, wrists: 0, ankles: 0, ankleMobility: 0 } },
  { id: "cable-pull-through", name: "Cable Pull-Through", equipment: "Machine", requires: ["cable"], category: "Legs – Hinge", primary: ["glutes", "hamstrings"], secondary: ["core"], stress: { lowerBack: 1, knees: 0, hips: 2, shoulders: 1, elbows: 1, wrists: 1, ankles: 1, ankleMobility: 0 } },
  { id: "back-extension", name: "45° Back Extension", equipment: "Machine", requires: ["legMachines"], category: "Legs – Hinge", primary: ["lowerBack", "glutes", "hamstrings"], secondary: [], stress: { lowerBack: 3, knees: 0, hips: 2, shoulders: 0, elbows: 0, wrists: 0, ankles: 1, ankleMobility: 0 } },
  { id: "lying-leg-curl", name: "Lying Leg Curl", equipment: "Machine", requires: ["legMachines"], category: "Legs – Hinge", primary: ["hamstrings"], secondary: [], stress: { lowerBack: 1, knees: 2, hips: 0, shoulders: 0, elbows: 0, wrists: 0, ankles: 0, ankleMobility: 0 } },
  { id: "seated-leg-curl", name: "Seated Leg Curl", equipment: "Machine", requires: ["legMachines"], category: "Legs – Hinge", primary: ["hamstrings"], secondary: [], stress: { lowerBack: 0, knees: 2, hips: 1, shoulders: 0, elbows: 0, wrists: 0, ankles: 0, ankleMobility: 0 } },
  
  // ---------- Calves ----------
  { id: "standing-calf-raise", name: "Standing Calf Raise", equipment: "Machine", requires: ["legMachines"], category: "Legs – Calves", primary: ["calves"], secondary: [], stress: { lowerBack: 2, knees: 1, hips: 0, shoulders: 1, elbows: 0, wrists: 0, ankles: 4, ankleMobility: 2 } },
  { id: "seated-calf-raise", name: "Seated Calf Raise", equipment: "Machine", requires: ["legMachines"], category: "Legs – Calves", primary: ["calves"], secondary: [], stress: { lowerBack: 0, knees: 0, hips: 0, shoulders: 0, elbows: 0, wrists: 0, ankles: 1, ankleMobility: 1 } },

  // ---------- Push ----------
  { id: "bench-press", name: "Barbell Bench Press", equipment: "Barbell", requires: ["barbell", "bench", "rack"], category: "Push", primary: ["chest", "triceps", "frontDelts"], secondary: [], stress: { lowerBack: 1, knees: 0, hips: 0, shoulders: 4, elbows: 3, wrists: 3, ankles: 0, ankleMobility: 0 } },
  { id: "db-bench-press", name: "Dumbbell Bench Press", equipment: "Dumbbell", requires: ["dumbbells", "bench"], category: "Push", primary: ["chest", "triceps", "frontDelts"], secondary: [], stress: { lowerBack: 1, knees: 0, hips: 0, shoulders: 3, elbows: 2, wrists: 2, ankles: 0, ankleMobility: 0 } },
  { id: "incline-db-press", name: "Incline Dumbbell Press", equipment: "Dumbbell", requires: ["dumbbells", "bench"], category: "Push", primary: ["chest", "frontDelts", "triceps"], secondary: [], stress: { lowerBack: 1, knees: 0, hips: 0, shoulders: 3, elbows: 2, wrists: 2, ankles: 0, ankleMobility: 0 } },
  { id: "db-floor-press", name: "Dumbbell Floor Press (neutral grip)", equipment: "Dumbbell", requires: ["dumbbells"], category: "Push", primary: ["chest", "triceps"], secondary: ["frontDelts"], stress: { lowerBack: 0, knees: 0, hips: 0, shoulders: 1, elbows: 2, wrists: 1, ankles: 0, ankleMobility: 0 } },
  { id: "machine-chest-press", name: "Machine Chest Press", equipment: "Machine", requires: ["cable"], category: "Push", primary: ["chest", "triceps", "frontDelts"], secondary: [], stress: { lowerBack: 0, knees: 0, hips: 0, shoulders: 2, elbows: 2, wrists: 1, ankles: 0, ankleMobility: 0 } },
  { id: "push-up", name: "Push-Up", equipment: "Bodyweight", requires: ["bodyweight"], category: "Push", primary: ["chest", "triceps", "frontDelts"], secondary: ["core"], stress: { lowerBack: 1, knees: 0, hips: 0, shoulders: 2, elbows: 2, wrists: 4, ankles: 1, ankleMobility: 0 } },
  { id: "cable-fly", name: "Cable Fly", equipment: "Machine", requires: ["cable"], category: "Push", primary: ["chest"], secondary: ["frontDelts"], stress: { lowerBack: 0, knees: 0, hips: 0, shoulders: 2, elbows: 1, wrists: 1, ankles: 0, ankleMobility: 0 } },
  { id: "dips", name: "Parallel Bar Dips", equipment: "Bodyweight", requires: ["dipBars"], category: "Push", primary: ["chest", "triceps", "frontDelts"], secondary: [], stress: { lowerBack: 0, knees: 0, hips: 0, shoulders: 5, elbows: 4, wrists: 3, ankles: 0, ankleMobility: 0 } },
  { id: "overhead-press", name: "Barbell Overhead Press", equipment: "Barbell", requires: ["barbell", "rack"], category: "Push", primary: ["frontDelts", "sideDelts", "triceps"], secondary: ["upperBack", "core"], stress: { lowerBack: 4, knees: 0, hips: 1, shoulders: 5, elbows: 3, wrists: 3, ankles: 1, ankleMobility: 0 } },
  { id: "db-shoulder-press", name: "Seated Dumbbell Shoulder Press", equipment: "Dumbbell", requires: ["dumbbells", "bench"], category: "Push", primary: ["frontDelts", "sideDelts", "triceps"], secondary: [], stress: { lowerBack: 2, knees: 0, hips: 0, shoulders: 4, elbows: 2, wrists: 2, ankles: 0, ankleMobility: 0 } },
  { id: "landmine-press", name: "Half-Kneeling Landmine Press", equipment: "Barbell", requires: ["barbell"], category: "Push", primary: ["frontDelts", "chest", "triceps"], secondary: ["core", "sideDelts"], stress: { lowerBack: 1, knees: 1, hips: 1, shoulders: 1, elbows: 2, wrists: 2, ankles: 1, ankleMobility: 0 } },
  { id: "lateral-raise", name: "Dumbbell Lateral Raise", equipment: "Dumbbell", requires: ["dumbbells"], category: "Push", primary: ["sideDelts"], secondary: ["traps"], stress: { lowerBack: 0, knees: 0, hips: 0, shoulders: 2, elbows: 1, wrists: 1, ankles: 0, ankleMobility: 0 } },
  { id: "cable-lateral-raise", name: "Cable Lateral Raise", equipment: "Machine", requires: ["cable"], category: "Push", primary: ["sideDelts"], secondary: ["traps"], stress: { lowerBack: 0, knees: 0, hips: 0, shoulders: 1, elbows: 1, wrists: 1, ankles: 0, ankleMobility: 0 } },

  // ---------- Pull ----------
  { id: "pull-up", name: "Pull-Up", equipment: "Bodyweight", requires: ["pullupBar"], category: "Pull", primary: ["lats", "biceps"], secondary: ["upperBack", "forearms", "rearDelts"], stress: { lowerBack: 1, knees: 0, hips: 0, shoulders: 3, elbows: 3, wrists: 2, ankles: 0, ankleMobility: 0 } },
  { id: "neutral-grip-pull-up", name: "Neutral-Grip Pull-Up", equipment: "Bodyweight", requires: ["pullupBar"], category: "Pull", primary: ["lats", "biceps"], secondary: ["upperBack", "forearms", "rearDelts"], stress: { lowerBack: 1, knees: 0, hips: 0, shoulders: 2, elbows: 2, wrists: 1, ankles: 0, ankleMobility: 0 } },
  { id: "lat-pulldown", name: "Lat Pulldown", equipment: "Machine", requires: ["cable"], category: "Pull", primary: ["lats", "biceps"], secondary: ["upperBack", "rearDelts"], stress: { lowerBack: 0, knees: 0, hips: 0, shoulders: 2, elbows: 2, wrists: 1, ankles: 0, ankleMobility: 0 } },
  { id: "neutral-grip-lat-pulldown", name: "Neutral-Grip Lat Pulldown", equipment: "Machine", requires: ["cable"], category: "Pull", primary: ["lats", "biceps"], secondary: ["upperBack", "rearDelts"], stress: { lowerBack: 0, knees: 0, hips: 0, shoulders: 1, elbows: 1, wrists: 1, ankles: 0, ankleMobility: 0 } },
  { id: "barbell-row", name: "Barbell Bent-Over Row", equipment: "Barbell", requires: ["barbell"], category: "Pull", primary: ["upperBack", "lats"], secondary: ["biceps", "rearDelts", "lowerBack", "forearms"], stress: { lowerBack: 4, knees: 1, hips: 2, shoulders: 2, elbows: 2, wrists: 2, ankles: 1, ankleMobility: 0 } },
  { id: "chest-supported-row", name: "Chest-Supported Dumbbell Row", equipment: "Dumbbell", requires: ["dumbbells", "bench"], category: "Pull", primary: ["upperBack", "lats"], secondary: ["biceps", "rearDelts"], stress: { lowerBack: 0, knees: 0, hips: 0, shoulders: 1, elbows: 1, wrists: 1, ankles: 0, ankleMobility: 0 } },
  { id: "seated-cable-row", name: "Seated Cable Row", equipment: "Machine", requires: ["cable"], category: "Pull", primary: ["upperBack", "lats"], secondary: ["biceps", "rearDelts"], stress: { lowerBack: 2, knees: 0, hips: 1, shoulders: 1, elbows: 1, wrists: 1, ankles: 0, ankleMobility: 0 } },
  { id: "single-arm-cable-row", name: "Single-Arm Cable Row", equipment: "Machine", requires: ["cable"], category: "Pull", primary: ["lats", "upperBack"], secondary: ["biceps", "rearDelts", "core"], stress: { lowerBack: 1, knees: 0, hips: 1, shoulders: 1, elbows: 1, wrists: 1, ankles: 1, ankleMobility: 0 } },
  { id: "chest-supported-machine-row", name: "Chest-Supported Machine Row", equipment: "Machine", requires: ["cable"], category: "Pull", primary: ["upperBack", "lats"], secondary: ["biceps", "rearDelts"], stress: { lowerBack: 0, knees: 0, hips: 0, shoulders: 1, elbows: 1, wrists: 1, ankles: 0, ankleMobility: 0 } },
  { id: "face-pull", name: "Cable Face Pull", equipment: "Machine", requires: ["cable"], category: "Pull", primary: ["rearDelts", "upperBack"], secondary: ["traps"], stress: { lowerBack: 0, knees: 0, hips: 0, shoulders: 1, elbows: 1, wrists: 1, ankles: 0, ankleMobility: 0 } },

  // ---------- Arms ----------
  { id: "barbell-curl", name: "Barbell Curl", equipment: "Barbell", requires: ["barbell"], category: "Arms", primary: ["biceps"], secondary: ["forearms"], stress: { lowerBack: 1, knees: 0, hips: 0, shoulders: 1, elbows: 3, wrists: 4, ankles: 0, ankleMobility: 0 } },
  { id: "hammer-curl", name: "Dumbbell Hammer Curl", equipment: "Dumbbell", requires: ["dumbbells"], category: "Arms", primary: ["biceps", "forearms"], secondary: [], stress: { lowerBack: 0, knees: 0, hips: 0, shoulders: 0, elbows: 2, wrists: 1, ankles: 0, ankleMobility: 0 } },
  { id: "skull-crusher", name: "EZ-Bar Skull Crusher", equipment: "Barbell", requires: ["barbell", "bench"], category: "Arms", primary: ["triceps"], secondary: [], stress: { lowerBack: 0, knees: 0, hips: 0, shoulders: 2, elbows: 5, wrists: 3, ankles: 0, ankleMobility: 0 } },
  { id: "triceps-pushdown", name: "Rope Triceps Pushdown", equipment: "Machine", requires: ["cable"], category: "Arms", primary: ["triceps"], secondary: [], stress: { lowerBack: 0, knees: 0, hips: 0, shoulders: 0, elbows: 2, wrists: 1, ankles: 0, ankleMobility: 0 } },

  // ---------- Core ----------
  { id: "plank", name: "Forearm Plank", equipment: "Bodyweight", requires: ["bodyweight"], category: "Core", primary: ["core"], secondary: [], stress: { lowerBack: 1, knees: 0, hips: 0, shoulders: 2, elbows: 1, wrists: 0, ankles: 1, ankleMobility: 0 } },
  { id: "dead-bug", name: "Dead Bug", equipment: "Bodyweight", requires: ["bodyweight"], category: "Core", primary: ["core"], secondary: [], stress: { lowerBack: 0, knees: 0, hips: 1, shoulders: 0, elbows: 0, wrists: 0, ankles: 0, ankleMobility: 0 } },
  { id: "pallof-press", name: "Pallof Press", equipment: "Machine", requires: ["cable"], category: "Core", primary: ["core"], secondary: [], stress: { lowerBack: 0, knees: 0, hips: 0, shoulders: 1, elbows: 1, wrists: 1, ankles: 0, ankleMobility: 0 } },

  // ---------- Home & bodyweight friendly ----------
  { id: "bodyweight-squat", name: "Bodyweight Squat", equipment: "Bodyweight", requires: ["bodyweight"], category: "Legs – Squat", primary: ["quads", "glutes"], secondary: ["core"], stress: { lowerBack: 1, knees: 2, hips: 2, shoulders: 0, elbows: 0, wrists: 0, ankles: 3, ankleMobility: 3 } },
  { id: "bodyweight-split-squat", name: "Bodyweight Split Squat", equipment: "Bodyweight", requires: ["bodyweight"], category: "Legs – Single-leg", primary: ["quads", "glutes"], secondary: ["adductors", "hamstrings"], stress: { lowerBack: 0, knees: 2, hips: 2, shoulders: 0, elbows: 0, wrists: 0, ankles: 3, ankleMobility: 3 } },
  { id: "wall-sit", name: "Wall Sit", equipment: "Bodyweight", requires: ["bodyweight"], category: "Legs – Squat", primary: ["quads"], secondary: ["glutes"], stress: { lowerBack: 0, knees: 2, hips: 1, shoulders: 0, elbows: 0, wrists: 0, ankles: 2, ankleMobility: 1 } },
  { id: "single-leg-glute-bridge", name: "Single-Leg Glute Bridge", equipment: "Bodyweight", requires: ["bodyweight"], category: "Legs – Hinge", primary: ["glutes"], secondary: ["hamstrings"], stress: { lowerBack: 1, knees: 1, hips: 1, shoulders: 0, elbows: 0, wrists: 0, ankles: 1, ankleMobility: 0 } },
  { id: "frog-pump", name: "Frog Pump", equipment: "Bodyweight", requires: ["bodyweight"], category: "Legs – Hinge", primary: ["glutes"], secondary: ["adductors"], stress: { lowerBack: 0, knees: 0, hips: 1, shoulders: 0, elbows: 0, wrists: 0, ankles: 0, ankleMobility: 0 } },
  { id: "kb-swing", name: "Kettlebell Swing", equipment: "Kettlebell", requires: ["kettlebells"], category: "Legs – Hinge", primary: ["glutes", "hamstrings"], secondary: ["lowerBack", "core"], stress: { lowerBack: 3, knees: 1, hips: 3, shoulders: 2, elbows: 1, wrists: 2, ankles: 2, ankleMobility: 1 } },
  { id: "db-romanian-deadlift", name: "Dumbbell Romanian Deadlift", equipment: "Dumbbell", requires: ["dumbbells"], category: "Legs – Hinge", primary: ["hamstrings", "glutes"], secondary: ["lowerBack", "forearms"], stress: { lowerBack: 3, knees: 1, hips: 3, shoulders: 1, elbows: 1, wrists: 1, ankles: 1, ankleMobility: 0 } },
  { id: "single-leg-rdl", name: "Bodyweight Single-Leg RDL", equipment: "Bodyweight", requires: ["bodyweight"], category: "Legs – Hinge", primary: ["hamstrings", "glutes"], secondary: ["core"], stress: { lowerBack: 1, knees: 1, hips: 2, shoulders: 0, elbows: 0, wrists: 0, ankles: 3, ankleMobility: 1 } },
  { id: "sliding-leg-curl", name: "Sliding Leg Curl (towel)", equipment: "Bodyweight", requires: ["bodyweight"], category: "Legs – Hinge", primary: ["hamstrings"], secondary: ["glutes"], stress: { lowerBack: 1, knees: 2, hips: 1, shoulders: 0, elbows: 0, wrists: 0, ankles: 1, ankleMobility: 0 } },
  { id: "superman", name: "Superman Hold", equipment: "Bodyweight", requires: ["bodyweight"], category: "Legs – Hinge", primary: ["lowerBack", "glutes"], secondary: ["upperBack"], stress: { lowerBack: 2, knees: 0, hips: 1, shoulders: 1, elbows: 0, wrists: 0, ankles: 0, ankleMobility: 0 } },
  { id: "incline-push-up", name: "Incline Push-Up", equipment: "Bodyweight", requires: ["bodyweight"], category: "Push", primary: ["chest", "triceps", "frontDelts"], secondary: ["core"], stress: { lowerBack: 0, knees: 0, hips: 0, shoulders: 1, elbows: 1, wrists: 3, ankles: 1, ankleMobility: 0 } },
  { id: "diamond-push-up", name: "Diamond Push-Up", equipment: "Bodyweight", requires: ["bodyweight"], category: "Arms", primary: ["triceps", "chest"], secondary: ["frontDelts", "core"], stress: { lowerBack: 1, knees: 0, hips: 0, shoulders: 2, elbows: 3, wrists: 4, ankles: 1, ankleMobility: 0 } },
  { id: "pike-push-up", name: "Pike Push-Up", equipment: "Bodyweight", requires: ["bodyweight"], category: "Push", primary: ["frontDelts", "triceps"], secondary: ["sideDelts", "upperBack"], stress: { lowerBack: 0, knees: 0, hips: 1, shoulders: 4, elbows: 3, wrists: 4, ankles: 1, ankleMobility: 1 } },
  { id: "band-lateral-raise", name: "Band Lateral Raise", equipment: "Band", requires: ["bands"], category: "Push", primary: ["sideDelts"], secondary: ["traps"], stress: { lowerBack: 0, knees: 0, hips: 0, shoulders: 1, elbows: 1, wrists: 1, ankles: 0, ankleMobility: 0 } },
  { id: "doorframe-lateral-raise", name: "Isometric Doorframe Lateral Raise", equipment: "Bodyweight", requires: ["bodyweight"], category: "Push", primary: ["sideDelts"], secondary: ["traps"], stress: { lowerBack: 0, knees: 0, hips: 0, shoulders: 1, elbows: 0, wrists: 0, ankles: 0, ankleMobility: 0 } },
  { id: "prone-ytw", name: "Prone Y-T-W Raise", equipment: "Bodyweight", requires: ["bodyweight"], category: "Pull", primary: ["rearDelts", "upperBack"], secondary: ["traps"], stress: { lowerBack: 0, knees: 0, hips: 0, shoulders: 1, elbows: 0, wrists: 0, ankles: 0, ankleMobility: 0 } },
  { id: "band-face-pull", name: "Band Face Pull", equipment: "Band", requires: ["bands"], category: "Pull", primary: ["rearDelts", "upperBack"], secondary: ["traps"], stress: { lowerBack: 0, knees: 0, hips: 0, shoulders: 1, elbows: 1, wrists: 1, ankles: 0, ankleMobility: 0 } },
  { id: "towel-door-row", name: "Towel Door Row", equipment: "Bodyweight", requires: ["bodyweight"], category: "Pull", primary: ["upperBack", "lats"], secondary: ["biceps", "rearDelts"], stress: { lowerBack: 0, knees: 0, hips: 0, shoulders: 1, elbows: 1, wrists: 1, ankles: 1, ankleMobility: 0 } },
  { id: "inverted-table-row", name: "Inverted Table Row", equipment: "Bodyweight", requires: ["bodyweight"], category: "Pull", primary: ["upperBack", "lats"], secondary: ["biceps", "rearDelts", "core"], stress: { lowerBack: 1, knees: 0, hips: 1, shoulders: 1, elbows: 2, wrists: 1, ankles: 0, ankleMobility: 0 } },
  { id: "chin-up", name: "Chin-Up", equipment: "Bodyweight", requires: ["pullupBar"], category: "Pull", primary: ["biceps", "lats"], secondary: ["upperBack", "forearms"], stress: { lowerBack: 1, knees: 0, hips: 0, shoulders: 2, elbows: 3, wrists: 2, ankles: 0, ankleMobility: 0 } },
  { id: "towel-curl", name: "Isometric Towel Curl", equipment: "Bodyweight", requires: ["bodyweight"], category: "Arms", primary: ["biceps"], secondary: ["forearms"], stress: { lowerBack: 0, knees: 0, hips: 0, shoulders: 0, elbows: 1, wrists: 1, ankles: 0, ankleMobility: 0 } },
  { id: "inverted-chin-row", name: "Underhand Inverted Table Row", equipment: "Bodyweight", requires: ["bodyweight"], category: "Arms", primary: ["biceps", "lats"], secondary: ["upperBack"], stress: { lowerBack: 1, knees: 0, hips: 1, shoulders: 1, elbows: 2, wrists: 2, ankles: 0, ankleMobility: 0 } },
  { id: "bench-dip", name: "Bench Dip (chair)", equipment: "Bodyweight", requires: ["bodyweight"], category: "Arms", primary: ["triceps"], secondary: ["chest", "frontDelts"], stress: { lowerBack: 0, knees: 0, hips: 0, shoulders: 4, elbows: 3, wrists: 3, ankles: 0, ankleMobility: 0 } },
  { id: "band-pushdown", name: "Band Triceps Pushdown", equipment: "Band", requires: ["bands"], category: "Arms", primary: ["triceps"], secondary: [], stress: { lowerBack: 0, knees: 0, hips: 0, shoulders: 0, elbows: 2, wrists: 1, ankles: 0, ankleMobility: 0 } },
  { id: "db-overhead-extension", name: "Dumbbell Overhead Triceps Extension", equipment: "Dumbbell", requires: ["dumbbells"], category: "Arms", primary: ["triceps"], secondary: [], stress: { lowerBack: 0, knees: 0, hips: 0, shoulders: 3, elbows: 4, wrists: 2, ankles: 0, ankleMobility: 0 } },
  { id: "side-plank", name: "Side Plank", equipment: "Bodyweight", requires: ["bodyweight"], category: "Core", primary: ["core"], secondary: [], stress: { lowerBack: 1, knees: 0, hips: 1, shoulders: 2, elbows: 1, wrists: 0, ankles: 1, ankleMobility: 0 } },
  { id: "band-pallof-press", name: "Band Pallof Press", equipment: "Band", requires: ["bands"], category: "Core", primary: ["core"], secondary: [], stress: { lowerBack: 0, knees: 0, hips: 0, shoulders: 1, elbows: 1, wrists: 1, ankles: 0, ankleMobility: 0 } },
];

// Each issue maps to the joint stress scores that matter for it.
export const ISSUES = [
  { id: "lower-back-pain", label: "Lower back pain", joints: ["lowerBack"] },
  { id: "knee-pain", label: "Knee pain", joints: ["knees"] },
  { id: "hip-pain", label: "Hip pain", joints: ["hips"] },
  { id: "shoulder-pain", label: "Shoulder pain", joints: ["shoulders"] },
  { id: "limited-shoulder-mobility", label: "Limited shoulder mobility", joints: ["shoulders"] },
  { id: "elbow-pain", label: "Elbow pain", joints: ["elbows"] },
  { id: "wrist-pain", label: "Wrist pain", joints: ["wrists"] },
  { id: "tight-hamstrings", label: "Tight hamstrings", joints: ["lowerBack", "hips"] },
  { id: "ankle-pain", label: "Ankle pain", joints: ["ankles"] },
  { id: "limited-ankle-mobility", label: "Limited ankle mobility", joints: ["ankleMobility"] },
];

// Simple rehab / mobility drills for each issue.
export const DRILLS = {
  "lower-back-pain": [
    { name: "Cat-Cow", dose: "10 slow reps", how: "On hands and knees, gently round then arch your back. Move within a pain-free range." },
    { name: "Bird Dog", dose: "2 × 8 per side", how: "On hands and knees, reach one arm and the opposite leg long. Keep your hips level, pause 2 seconds." },
  ],
  "knee-pain": [
    { name: "Terminal Knee Extension", dose: "2 × 15 per leg", how: "Loop a band behind your knee, step back to add tension, then straighten the knee fully and squeeze the quad." },
    { name: "Straight-Leg Raise", dose: "2 × 12 per leg", how: "Lying on your back, lock one knee straight and lift that leg to the height of the other bent knee." },
  ],
  "hip-pain": [
    { name: "90/90 Hip Switch", dose: "8 switches per side", how: "Sit with both knees bent at 90°. Rotate both knees to the other side slowly, staying tall." },
    { name: "Side-Lying Clamshell", dose: "2 × 15 per side", how: "Lie on your side, knees bent. Keep feet together and lift the top knee without rolling your hips back." },
  ],
  "shoulder-pain": [
    { name: "Band Pull-Apart", dose: "2 × 15", how: "Hold a light band at shoulder height and pull it apart by squeezing your shoulder blades together." },
    { name: "Side-Lying External Rotation", dose: "2 × 12 per side", how: "Lie on your side, elbow tucked at 90°. Rotate a light dumbbell up toward the ceiling, slowly lower." },
  ],
  "limited-shoulder-mobility": [
    { name: "Wall Slide", dose: "2 × 10", how: "Back and forearms against a wall, slide your arms overhead as far as you can without your low back arching." },
    { name: "Thread the Needle", dose: "6 per side", how: "On hands and knees, reach one arm under your body and rotate through your upper back, then open up to the ceiling." },
  ],
  "elbow-pain": [
    { name: "Eccentric Wrist Extension", dose: "3 × 12", how: "Forearm resting on your thigh, lower a light dumbbell slowly (3–4 seconds) with your palm facing down. Use the other hand to lift it back up." },
    { name: "Forearm Flexor Stretch", dose: "3 × 30 s", how: "Arm straight, palm up. Gently pull your fingers back with the other hand until you feel a mild stretch." },
  ],
  "wrist-pain": [
    { name: "Wrist Circles", dose: "10 each direction", how: "Make slow, controlled circles with your fists, using the biggest pain-free range you can." },
    { name: "Quadruped Wrist Rocks", dose: "2 × 10", how: "On hands and knees, gently rock your weight forward and back over your hands. Stay in a comfortable range." },
  ],
  "tight-hamstrings": [
    { name: "Active Leg Lowering", dose: "2 × 8 per leg", how: "Lying on your back with both legs up, slowly lower one leg to the floor while keeping the other straight up." },
    { name: "Hamstring Floss", dose: "2 × 10 per leg", how: "Seated on a bench, straighten one knee while looking up, then bend it while looking down. Keep it gentle and smooth." },
  ],
  "ankle-pain": [
    { name: "Ankle Circles", dose: "10 each direction", how: "Seated with your foot off the floor, draw slow circles with your toes, using the biggest pain-free range you can." },
    { name: "Ankle Alphabet", dose: "1–2 times per foot", how: "Seated, trace the letters A to Z in the air with your big toe. Keep the movement at the ankle and stay pain-free." },
  ],
  "limited-ankle-mobility": [
    { name: "Knee-to-Wall Ankle Rocks", dose: "2 × 10 per side", how: "Face a wall with your toes a few inches from it. Keeping your heel down, rock your knee forward over your second toe to touch the wall, then back. Move the foot back as it gets easier." },
    { name: "Banded Ankle Mobilization", dose: "2 × 10 per side", how: "Anchor a band low behind you and loop it around the front of your ankle. In a half-kneeling lunge, rock your front knee forward over your toes with your heel down." },
  ],
};
