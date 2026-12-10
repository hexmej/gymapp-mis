// Stress meter with the rating text label always shown next to it.
// Joint-friendly ratings show a green check instead of a mostly empty meter.
export default function StressMeter({ score, rating, issueLabel }) {
  const friendly = rating.key === "green";
  return (
    <div className={`meter rate-${rating.key}`}>
      {issueLabel && <span className="meter-issue">{issueLabel}</span>}
      {friendly ? (
        <span className="meter-check" role="img" aria-label={`Stress ${score} of 5`}>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="m3.5 8.5 3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      ) : (
        <span className="meter-bar" role="img" aria-label={`Stress ${score} of 5`}>
          {[1, 2, 3, 4, 5].map((n) => (
            <span key={n} className={`seg ${n <= score ? "seg-on" : ""}`} />
          ))}
        </span>
      )}
      <span className="meter-label">{rating.label}</span>
    </div>
  );
}
