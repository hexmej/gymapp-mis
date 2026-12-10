// 5-segment stress meter with the rating text label always shown next to it.
export default function StressMeter({ score, rating, issueLabel }) {
  return (
    <div className={`meter rate-${rating.key}`}>
      {issueLabel && <span className="meter-issue">{issueLabel}</span>}
      <span className="meter-bar" role="img" aria-label={`Stress ${score} of 5`}>
        {[1, 2, 3, 4, 5].map((n) => (
          <span key={n} className={`seg ${n <= score ? "seg-on" : ""}`} />
        ))}
      </span>
      <span className="meter-label">{rating.label}</span>
    </div>
  );
}
