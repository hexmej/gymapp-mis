// Local exercise database.
// stress: 0 (no stress) to 5 (very high stress) for each joint/area.
// primary = main target muscles, secondary = assisting muscles.
// equipment = Barbell, Dumbbell, Machine (incl. cable), Band or Bodyweight.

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
};

export const EXERCISES = [
  // ---------- Squat / single-leg ----------
  { id: "back-squat", name: "Barbell Back Squat", equipment: "Barbell", category: "Legs – Squat", primary: ["quads", "glutes"], secondary: ["adductors", "lowerBack", "core"], stress: { lowerBack: 4, knees: 4, hips: 3, shoulders: 3, elbows: 1, wrists: 2 } },
  { id: "front-squat", name: "Barbell Front Squat", equipment: "Barbell", category: "Legs – Squat", primary: ["quads", "glutes"], secondary: ["core", "upperBack"], stress: { lowerBack: 3, knees: 4, hips: 3, shoulders: 2, elbows: 2, wrists: 4 } },
  { id: "safety-bar-squat", name: "Safety Bar Squat", equipment: "Barbell", category: "Legs – Squat", primary: ["quads", "glutes"], secondary: ["upperBack", "core"], stress: { lowerBack: 3, knees: 3, hips: 3, shoulders: 1, elbows: 0, wrists: 0 } },
  { id: "goblet-squat", name: "Goblet Squat", equipment: "Dumbbell", category: "Legs – Squat", primary: ["quads", "glutes"], secondary: ["core", "adductors"], stress: { lowerBack: 2, knees: 3, hips: 2, shoulders: 1, elbows: 1, wrists: 1 } },
  { id: "belt-squat", name: "Belt Squat", equipment: "Machine", category: "Legs – Squat", primary: ["quads", "glutes"], secondary: ["adductors"], stress: { lowerBack: 0, knees: 3, hips: 2, shoulders: 0, elbows: 0, wrists: 0 } },
  { id: "leg-press", name: "Leg Press", equipment: "Machine", category: "Legs – Squat", primary: ["quads", "glutes"], secondary: ["adductors", "hamstrings"], stress: { lowerBack: 2, knees: 3, hips: 2, shoulders: 0, elbows: 0, wrists: 0 } },
  { id: "spanish-squat", name: "Spanish Squat (band)", equipment: "Band", category: "Legs – Squat", primary: ["quads"], secondary: ["glutes"], stress: { lowerBack: 0, knees: 1, hips: 1, shoulders: 0, elbows: 0, wrists: 0 } },
  { id: "leg-extension", name: "Leg Extension", equipment: "Machine", category: "Legs – Squat", primary: ["quads"], secondary: [], stress: { lowerBack: 0, knees: 4, hips: 0, shoulders: 0, elbows: 0, wrists: 0 } },
  { id: "bulgarian-split-squat", name: "Bulgarian Split Squat", equipment: "Dumbbell", category: "Legs – Single-leg", primary: ["quads", "glutes"], secondary: ["adductors", "hamstrings"], stress: { lowerBack: 1, knees: 3, hips: 3, shoulders: 0, elbows: 0, wrists: 1 } },
  { id: "reverse-lunge", name: "Dumbbell Reverse Lunge", equipment: "Dumbbell", category: "Legs – Single-leg", primary: ["quads", "glutes"], secondary: ["hamstrings", "adductors"], stress: { lowerBack: 1, knees: 2, hips: 2, shoulders: 0, elbows: 0, wrists: 1 } },
  { id: "step-up", name: "Dumbbell Step-Up", equipment: "Dumbbell", category: "Legs – Single-leg", primary: ["quads", "glutes"], secondary: ["hamstrings"], stress: { lowerBack: 1, knees: 2, hips: 2, shoulders: 0, elbows: 0, wrists: 1 } },

  // ---------- Hinge / posterior chain ----------
  { id: "deadlift", name: "Conventional Deadlift", equipment: "Barbell", category: "Legs – Hinge", primary: ["hamstrings", "glutes", "lowerBack"], secondary: ["quads", "traps", "upperBack", "forearms"], stress: { lowerBack: 5, knees: 2, hips: 3, shoulders: 1, elbows: 1, wrists: 2 } },
  { id: "romanian-deadlift", name: "Romanian Deadlift", equipment: "Barbell", category: "Legs – Hinge", primary: ["hamstrings", "glutes"], secondary: ["lowerBack", "forearms"], stress: { lowerBack: 4, knees: 1, hips: 3, shoulders: 1, elbows: 1, wrists: 2 } },
  { id: "trap-bar-deadlift", name: "Trap Bar Deadlift", equipment: "Barbell", category: "Legs – Hinge", primary: ["glutes", "quads", "hamstrings"], secondary: ["lowerBack", "traps", "forearms"], stress: { lowerBack: 3, knees: 3, hips: 2, shoulders: 1, elbows: 1, wrists: 1 } },
  { id: "hip-thrust", name: "Barbell Hip Thrust", equipment: "Barbell", category: "Legs – Hinge", primary: ["glutes"], secondary: ["hamstrings", "quads"], stress: { lowerBack: 1, knees: 1, hips: 2, shoulders: 0, elbows: 0, wrists: 0 } },
  { id: "glute-bridge", name: "Glute Bridge", equipment: "Bodyweight", category: "Legs – Hinge", primary: ["glutes"], secondary: ["hamstrings"], stress: { lowerBack: 0, knees: 1, hips: 1, shoulders: 0, elbows: 0, wrists: 0 } },
  { id: "cable-pull-through", name: "Cable Pull-Through", equipment: "Machine", category: "Legs – Hinge", primary: ["glutes", "hamstrings"], secondary: ["core"], stress: { lowerBack: 1, knees: 0, hips: 2, shoulders: 1, elbows: 1, wrists: 1 } },
  { id: "back-extension", name: "45° Back Extension", equipment: "Machine", category: "Legs – Hinge", primary: ["lowerBack", "glutes", "hamstrings"], secondary: [], stress: { lowerBack: 3, knees: 0, hips: 2, shoulders: 0, elbows: 0, wrists: 0 } },
  { id: "lying-leg-curl", name: "Lying Leg Curl", equipment: "Machine", category: "Legs – Hinge", primary: ["hamstrings"], secondary: [], stress: { lowerBack: 1, knees: 2, hips: 0, shoulders: 0, elbows: 0, wrists: 0 } },

  // ---------- Push ----------
  { id: "bench-press", name: "Barbell Bench Press", equipment: "Barbell", category: "Push", primary: ["chest", "triceps", "frontDelts"], secondary: [], stress: { lowerBack: 1, knees: 0, hips: 0, shoulders: 4, elbows: 3, wrists: 3 } },
  { id: "db-bench-press", name: "Dumbbell Bench Press", equipment: "Dumbbell", category: "Push", primary: ["chest", "triceps", "frontDelts"], secondary: [], stress: { lowerBack: 1, knees: 0, hips: 0, shoulders: 3, elbows: 2, wrists: 2 } },
  { id: "incline-db-press", name: "Incline Dumbbell Press", equipment: "Dumbbell", category: "Push", primary: ["chest", "frontDelts", "triceps"], secondary: [], stress: { lowerBack: 1, knees: 0, hips: 0, shoulders: 3, elbows: 2, wrists: 2 } },
  { id: "db-floor-press", name: "Dumbbell Floor Press (neutral grip)", equipment: "Dumbbell", category: "Push", primary: ["chest", "triceps"], secondary: ["frontDelts"], stress: { lowerBack: 0, knees: 0, hips: 0, shoulders: 1, elbows: 2, wrists: 1 } },
  { id: "machine-chest-press", name: "Machine Chest Press", equipment: "Machine", category: "Push", primary: ["chest", "triceps", "frontDelts"], secondary: [], stress: { lowerBack: 0, knees: 0, hips: 0, shoulders: 2, elbows: 2, wrists: 1 } },
  { id: "push-up", name: "Push-Up", equipment: "Bodyweight", category: "Push", primary: ["chest", "triceps", "frontDelts"], secondary: ["core"], stress: { lowerBack: 1, knees: 0, hips: 0, shoulders: 2, elbows: 2, wrists: 4 } },
  { id: "cable-fly", name: "Cable Fly", equipment: "Machine", category: "Push", primary: ["chest"], secondary: ["frontDelts"], stress: { lowerBack: 0, knees: 0, hips: 0, shoulders: 2, elbows: 1, wrists: 1 } },
  { id: "dips", name: "Parallel Bar Dips", equipment: "Bodyweight", category: "Push", primary: ["chest", "triceps", "frontDelts"], secondary: [], stress: { lowerBack: 0, knees: 0, hips: 0, shoulders: 5, elbows: 4, wrists: 3 } },
  { id: "overhead-press", name: "Barbell Overhead Press", equipment: "Barbell", category: "Push", primary: ["frontDelts", "sideDelts", "triceps"], secondary: ["upperBack", "core"], stress: { lowerBack: 4, knees: 0, hips: 1, shoulders: 5, elbows: 3, wrists: 3 } },
  { id: "db-shoulder-press", name: "Seated Dumbbell Shoulder Press", equipment: "Dumbbell", category: "Push", primary: ["frontDelts", "sideDelts", "triceps"], secondary: [], stress: { lowerBack: 2, knees: 0, hips: 0, shoulders: 4, elbows: 2, wrists: 2 } },
  { id: "landmine-press", name: "Half-Kneeling Landmine Press", equipment: "Barbell", category: "Push", primary: ["frontDelts", "chest", "triceps"], secondary: ["core", "sideDelts"], stress: { lowerBack: 1, knees: 1, hips: 1, shoulders: 1, elbows: 2, wrists: 2 } },
  { id: "lateral-raise", name: "Dumbbell Lateral Raise", equipment: "Dumbbell", category: "Push", primary: ["sideDelts"], secondary: ["traps"], stress: { lowerBack: 0, knees: 0, hips: 0, shoulders: 2, elbows: 1, wrists: 1 } },
  { id: "cable-lateral-raise", name: "Cable Lateral Raise", equipment: "Machine", category: "Push", primary: ["sideDelts"], secondary: ["traps"], stress: { lowerBack: 0, knees: 0, hips: 0, shoulders: 1, elbows: 1, wrists: 1 } },

  // ---------- Pull ----------
  { id: "pull-up", name: "Pull-Up", equipment: "Bodyweight", category: "Pull", primary: ["lats", "biceps"], secondary: ["upperBack", "forearms", "rearDelts"], stress: { lowerBack: 1, knees: 0, hips: 0, shoulders: 3, elbows: 3, wrists: 2 } },
  { id: "lat-pulldown", name: "Lat Pulldown", equipment: "Machine", category: "Pull", primary: ["lats", "biceps"], secondary: ["upperBack", "rearDelts"], stress: { lowerBack: 0, knees: 0, hips: 0, shoulders: 2, elbows: 2, wrists: 1 } },
  { id: "barbell-row", name: "Barbell Bent-Over Row", equipment: "Barbell", category: "Pull", primary: ["upperBack", "lats"], secondary: ["biceps", "rearDelts", "lowerBack", "forearms"], stress: { lowerBack: 4, knees: 1, hips: 2, shoulders: 2, elbows: 2, wrists: 2 } },
  { id: "chest-supported-row", name: "Chest-Supported Dumbbell Row", equipment: "Dumbbell", category: "Pull", primary: ["upperBack", "lats"], secondary: ["biceps", "rearDelts"], stress: { lowerBack: 0, knees: 0, hips: 0, shoulders: 1, elbows: 1, wrists: 1 } },
  { id: "seated-cable-row", name: "Seated Cable Row", equipment: "Machine", category: "Pull", primary: ["upperBack", "lats"], secondary: ["biceps", "rearDelts"], stress: { lowerBack: 2, knees: 0, hips: 1, shoulders: 1, elbows: 1, wrists: 1 } },
  { id: "face-pull", name: "Cable Face Pull", equipment: "Machine", category: "Pull", primary: ["rearDelts", "upperBack"], secondary: ["traps"], stress: { lowerBack: 0, knees: 0, hips: 0, shoulders: 1, elbows: 1, wrists: 1 } },

  // ---------- Arms ----------
  { id: "barbell-curl", name: "Barbell Curl", equipment: "Barbell", category: "Arms", primary: ["biceps"], secondary: ["forearms"], stress: { lowerBack: 1, knees: 0, hips: 0, shoulders: 1, elbows: 3, wrists: 4 } },
  { id: "hammer-curl", name: "Dumbbell Hammer Curl", equipment: "Dumbbell", category: "Arms", primary: ["biceps", "forearms"], secondary: [], stress: { lowerBack: 0, knees: 0, hips: 0, shoulders: 0, elbows: 2, wrists: 1 } },
  { id: "skull-crusher", name: "EZ-Bar Skull Crusher", equipment: "Barbell", category: "Arms", primary: ["triceps"], secondary: [], stress: { lowerBack: 0, knees: 0, hips: 0, shoulders: 2, elbows: 5, wrists: 3 } },
  { id: "triceps-pushdown", name: "Rope Triceps Pushdown", equipment: "Machine", category: "Arms", primary: ["triceps"], secondary: [], stress: { lowerBack: 0, knees: 0, hips: 0, shoulders: 0, elbows: 2, wrists: 1 } },

  // ---------- Core ----------
  { id: "plank", name: "Forearm Plank", equipment: "Bodyweight", category: "Core", primary: ["core"], secondary: [], stress: { lowerBack: 1, knees: 0, hips: 0, shoulders: 2, elbows: 1, wrists: 0 } },
  { id: "dead-bug", name: "Dead Bug", equipment: "Bodyweight", category: "Core", primary: ["core"], secondary: [], stress: { lowerBack: 0, knees: 0, hips: 1, shoulders: 0, elbows: 0, wrists: 0 } },
  { id: "pallof-press", name: "Pallof Press", equipment: "Machine", category: "Core", primary: ["core"], secondary: [], stress: { lowerBack: 0, knees: 0, hips: 0, shoulders: 1, elbows: 1, wrists: 1 } },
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
};
