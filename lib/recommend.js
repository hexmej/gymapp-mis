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

// How much one user's thumbs up/down moves an exercise (on the ~0–10 score scale).
const FEEDBACK_WEIGHT = 5;

// Pick the top `count` (order.adjusted), but never let a thumbs-down push an
// exercise out of the list it would otherwise be in (order.base): it just moves lower.
function pickTop(list, count, order) {
  const baseTop = [...list].sort(order.base).slice(0, count);
  const keepDown = baseTop.filter((a) => a.feedbackNet < 0);
  const rest = [...list].sort(order.adjusted).filter((a) => !keepDown.includes(a)).slice(0, Math.max(0, count - keepDown.length));
  return [...rest, ...keepDown].sort(order.adjusted);
}
// Ties are broken by joint stress, then by position in the data file, so the
// order is always the same (and matches the order before feedback existed).
const tieBreak = (a, b) => a.worst - b.worst || a.order - b.order;
const RATING_RANK = Object.fromEntries(RATINGS.map((r, i) => [r.key, i])); // green 0 … red 3

// How results are ordered. `adjusted` includes the user's thumbs up/down; `base` doesn't.
function ordering(multiIssue) {
  if (!multiIssue) {
    // One issue: muscle match and joint stress combined into one score.
    return {
      adjusted: (a, b) => b.score - a.score || tieBreak(a, b),
      base: (a, b) => b.baseScore - a.baseScore || tieBreak(a, b),
    };
  }
  // Several issues: worst rating across them first (joint-friendly before use
  // caution …), then muscle match. A full thumbs up/down moves an exercise one
  // rating level up/down.
  const level = (a, withFeedback) => RATING_RANK[a.worstRating.key] - (withFeedback ? a.feedbackNet : 0);
  const make = (withFeedback, extra = () => 0) => (a, b) =>
    level(a, withFeedback) - level(b, withFeedback) ||
    b.similarity - a.similarity ||
    (withFeedback ? b.score - a.score : b.baseScore - a.baseScore) ||
    extra(a, b) ||
    tieBreak(a, b);
  return { adjusted: make(true), base: make(false), adjustedThen: (extra) => make(true, extra) };
}

// gear = list of gear ids the user has (see GEAR in the data file).
// feedbackNet(exerciseId) = the user's average rating for the selected issues (-1..1), optional.
// Returns the best alternatives the user can do, plus the ones they'd need
// more equipment for (used by "Show all").
export function getRecommendations(exerciseId, issueIds, gear, count = 5, feedbackNet = () => 0) {
  const original = EXERCISES.find((e) => e.id === exerciseId);
  const issues = ISSUES.filter((i) => issueIds.includes(i.id));
  const order = ordering(issues.length > 1);

  const ranked = EXERCISES.filter((e) => e.id !== original.id)
    .map((e, order) => {
      const similarity = muscleSimilarity(original, e);
      const d = describe(e, issues);
      // Reward muscle match, penalize joint stress for the selected issues.
      const baseScore = similarity * 10 - d.worst * 1.5 - d.avg * 0.5;
      // The user's own thumbs up/down moves it higher or lower for these issues.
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
  const withAll = [...alternatives, ...needGear].sort(
    issues.length > 1
      ? order.adjustedThen(hasGearFirst)
      : (a, b) => b.score - a.score || a.worst - b.worst || hasGearFirst(a, b) || a.order - b.order
  );

  return {
    original: { ...describe(original, issues), missing: missingGear(original, gear) },
    alternatives,
    withAll,
    hiddenCount: needGear.length,
    issues,
  };
}
