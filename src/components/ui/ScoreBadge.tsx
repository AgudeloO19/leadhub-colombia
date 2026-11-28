interface ScoreBadgeProps {
  readonly score: number;
  readonly size?: string;
}

export function scoreTone(score: number): "hot" | "warm" | "cool" {
  if (score >= 70) return "hot";
  if (score >= 45) return "warm";
  return "cool";
}

export function ScoreBadge({ score, size = "2.4rem" }: ScoreBadgeProps) {
  return (
    <span className={`score score-${scoreTone(score)}`} style={{ fontSize: size }} aria-label={`Puntaje ${score} de 100`}>
      {score}
    </span>
  );
}
