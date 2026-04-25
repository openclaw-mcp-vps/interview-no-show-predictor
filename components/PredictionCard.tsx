import type { PredictionResult } from "@/lib/types";

type PredictionCardProps = {
  candidateName: string;
  roleTitle: string;
  prediction: PredictionResult;
};

const riskTone: Record<PredictionResult["riskLevel"], string> = {
  low: "text-[color:var(--good)]",
  medium: "text-[color:var(--warn)]",
  high: "text-[color:var(--bad)]"
};

export default function PredictionCard({ candidateName, roleTitle, prediction }: PredictionCardProps) {
  const percent = Math.round(prediction.probability * 100);

  return (
    <article className="rounded-xl border border-white/10 bg-black/20 p-4">
      <p className="text-xs uppercase tracking-[0.14em] text-[color:var(--muted)]">Current Candidate</p>
      <h3 className="mt-2 text-xl font-semibold">{candidateName}</h3>
      <p className="text-sm text-[color:var(--muted)]">{roleTitle}</p>

      <div className="mt-4">
        <p className="text-sm text-[color:var(--muted)]">Predicted No-Show Probability</p>
        <p className={`text-4xl font-semibold ${riskTone[prediction.riskLevel]}`}>{percent}%</p>
        <p className={`text-sm capitalize ${riskTone[prediction.riskLevel]}`}>
          {prediction.riskLevel} risk ({Math.round(prediction.confidence * 100)}% confidence)
        </p>
      </div>

      <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full bg-[color:var(--accent)]"
          style={{ width: `${percent}%` }}
          aria-label="Risk percentage"
        />
      </div>

      <div className="mt-4">
        <p className="text-sm font-medium">Why this score:</p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-[color:var(--muted)]">
          {prediction.reasons.map((reason) => (
            <li key={reason}>{reason}</li>
          ))}
        </ul>
      </div>
    </article>
  );
}
