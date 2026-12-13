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

// How much one user's thumbs up/down moves an exercise within its rating level
// (on the 0–10 muscle-match scale: a full thumbs up is worth half a muscle match).
const FEEDBACK_WEIGHT = 5;

// Pick the top `count` (order.adjusted), but never let a thumbs-down push an
// exercise out of the list it would otherwise be in (order.base): it just moves lower.
function pickTop(list, count, order) {
  const baseTop = [...list].sort(order.base).slice(0, count);
  const keepDown = baseTop.filter((a) => a.feedbackNet < 0);
  const rest = [...list].sort(order.adjusted).filter((a) => !keepDown.includes(a)).slice(0, Math.max(0, count - keepDown.length));
  return [...rest, ...keepDown].sort(order.adjusted);
}

const RATING_RANK = Object.fromEntries(RATINGS.map((r, i) => [r.key, i])); // green 0 … red 3

// How results are ordered, for one issue or several:
//   1. joint rating (worst across the selected issues): Joint-friendly, Use caution,
//      Moderate stress, Likely aggravating. Feedback never moves an exercise across levels.
//   2. muscle match, adjusted by the user's thumbs up/down (only within the same rating);
//   3. ties: lower joint stress, then `extra`, then position in the data file.
// `adjusted` includes the user's thumbs up/down; `base` doesn't.
function ordering() {
  const make = (withFeedback, extra = () => 0) => (a, b) =>
    RATING_RANK[a.worstRating.key] - RATING_RANK[b.worstRating.key] ||
    (withFeedback ? b.score - a.score : b.baseScore - a.baseScore) ||
    b.similarity - a.similarity ||
    a.worst - b.worst ||
    a.avg - b.avg ||
    extra(a, b) ||
    a.order - b.order;
  return { adjusted: make(true), base: make(false), adjustedThen: (extra) => make(true, extra) };
}

// gear = list of gear ids the user has (see GEAR in the data file).
// feedbackNet(exerciseId) = the user's average rating for the selected issues (-1..1), optional.
// Returns the best alternatives the user can do, plus the ones they'd need
// more equipment for (used by "Show all").
export function getRecommendations(exerciseId, issueIds, gear, count = 5, feedbackNet = () => 0) {
  const original = EXERCISES.find((e) => e.id === exerciseId);
  const issues = ISSUES.filter((i) => issueIds.includes(i.id));
  const order = ordering();

  const ranked = EXERCISES.filter((e) => e.id !== original.id)
    .map((e, order) => {
      const similarity = muscleSimilarity(original, e);
      const d = describe(e, issues);
      // Muscle match on a 0–10 scale; joint rating is ranked separately, ahead of it.
      const baseScore = similarity * 10;
      // The user's own thumbs up/down moves it higher or lower within its rating level.
      const net = feedbackNet(e.id);
      const score = baseScore + net * FEEDBACK_WEIGHT;
      return { ...d, order, similarity, match: matchLabel(similarity), baseScore, feedbackNet: net, score, missing: missingGear(e, gear) };
    })
    .filter((a) => a.similarity > 0)
    .sort(order.adjusted);

  const alternatives = pickTop(ranked.filter((a) => a.missing.length === 0), count, order);
  // Fill the remaining slots with the best options that need other equipment.
  const needGear = pickTop(ranked.filter((a) => a.missing.length > 0), count - alternatives.length, order);
  // In ties, exercises the user has the equipment for come first.
  const hasGearFirst = (a, b) => (a.missing.length > 0) - (b.missing.length > 0);
  const withAll = [...alternatives, ...needGear].sort(order.adjustedThen(hasGearFirst));

  return {
    original: { ...describe(original, issues), missing: missingGear(original, gear) },
    alternatives,
    withAll,
    hiddenCount: needGear.length,
    issues,
  };
}
