import { EXERCISES, ISSUES } from "../data/exercises";

// Color-coded rating bands, based on a 0–5 stress score.
export const RATINGS = [
  { key: "green", label: "Joint-friendly", min: 0, max: 1 },
  { key: "yellow", label: "Use caution", min: 2, max: 2 },
  { key: "orange", label: "Moderate stress", min: 3, max: 3 },
  { key: "red", label: "Likely aggravating", min: 4, max: 5 },
];

export function ratingFor(score) {
  return RATINGS.find((r) => score >= r.min && score <= r.max) ?? RATINGS[3];
}

// Stress for one issue = highest stress among the joints that issue cares about.
export function stressForIssue(exercise, issue) {
  return Math.max(...issue.joints.map((j) => exercise.stress[j]));
}

// How well a candidate covers the original exercise's primary muscles (0–1).
// Full credit if the muscle is primary in the candidate, half if secondary.
function muscleSimilarity(original, candidate) {
  let total = 0;
  for (const m of original.primary) {
    if (candidate.primary.includes(m)) total += 1;
    else if (candidate.secondary.includes(m)) total += 0.5;
  }
  return total / original.primary.length;
}

function matchLabel(similarity) {
  if (similarity >= 0.9) return "High";
  if (similarity >= 0.5) return "Medium";
  return "Low";
}

function describe(exercise, issues) {
  const ratings = issues.map((issue) => {
    const score = stressForIssue(exercise, issue);
    return { issue, score, rating: ratingFor(score) };
  });
  const scores = ratings.map((r) => r.score);
  const worst = Math.max(...scores);
  const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
  return { exercise, ratings, worst, avg, worstRating: ratingFor(worst) };
}

// Gear ids the exercise needs that the user doesn't have.
export function missingGear(exercise, gear) {
  return exercise.requires.filter((g) => !gear.includes(g));
}

// gear = list of gear ids the user has (see GEAR in the data file).
// Returns the best alternatives the user can do, plus the ones they'd need
// more equipment for (used by "Show all").
export function getRecommendations(exerciseId, issueIds, gear, count = 5) {
  const original = EXERCISES.find((e) => e.id === exerciseId);
  const issues = ISSUES.filter((i) => issueIds.includes(i.id));

  const ranked = EXERCISES.filter((e) => e.id !== original.id)
    .map((e) => {
      const similarity = muscleSimilarity(original, e);
      const d = describe(e, issues);
      // Reward muscle match, penalize joint stress for the selected issues.
      const score = similarity * 10 - d.worst * 1.5 - d.avg * 0.5;
      return { ...d, similarity, match: matchLabel(similarity), score, missing: missingGear(e, gear) };
    })
    .filter((a) => a.similarity > 0)
    .sort((a, b) => b.score - a.score || a.worst - b.worst);

  const alternatives = ranked.filter((a) => a.missing.length === 0).slice(0, count);
  // Fill the remaining slots with the best options that need other equipment.
  const needGear = ranked.filter((a) => a.missing.length > 0).slice(0, count - alternatives.length);
  const withAll = [...alternatives, ...needGear].sort((a, b) => b.score - a.score || a.worst - b.worst);

  return {
    original: { ...describe(original, issues), missing: missingGear(original, gear) },
    alternatives,
    withAll,
    hiddenCount: needGear.length,
    issues,
  };
}
