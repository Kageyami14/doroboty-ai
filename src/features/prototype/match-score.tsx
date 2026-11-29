/** Match Score is an LLM assessment of texts, not a probability: show the number without a quality colour. */
export function MatchScore({ score }: { score: number }) {
  return (
    <span className="match-score">
      <span className="match-score-value">{score}</span>
      <span className="match-score-label">Match Score · ocena tekstów</span>
    </span>
  );
}
