// Muscle group for each exercise, based on its first primary muscle.
const GROUP_OF = {
  quads: "Quads",
  glutes: "Glutes",
  hamstrings: "Hamstrings & lower back",
  lowerBack: "Hamstrings & lower back",
  calves: "Calves",
  chest: "Chest",
  frontDelts: "Shoulders",
  sideDelts: "Shoulders",
  rearDelts: "Shoulders",
  lats: "Back",
  upperBack: "Back",
  biceps: "Biceps",
  triceps: "Triceps",
  core: "Core",
};

export const GROUP_ORDER = [
  "Quads",
  "Glutes",
  "Hamstrings & lower back",
  "Calves",
  "Chest",
  "Shoulders",
  "Back",
  "Biceps",
  "Triceps",
  "Core",
];

export function muscleGroupOf(exercise) {
  return GROUP_OF[exercise.primary[0]];
}
