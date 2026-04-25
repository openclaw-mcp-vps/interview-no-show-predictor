import type { BackupStrategy } from "@/lib/types";

type BackupSchedulerProps = {
  candidateName: string;
  strategies: BackupStrategy[];
};

const priorityClass: Record<BackupStrategy["priority"], string> = {
  critical: "text-[color:var(--bad)]",
  recommended: "text-[color:var(--warn)]",
  optional: "text-[color:var(--good)]"
};

export default function BackupScheduler({ candidateName, strategies }: BackupSchedulerProps) {
  return (
    <div className="space-y-3">
      {strategies.map((strategy) => (
        <article
          key={`${candidateName}-${strategy.title}`}
          className="rounded-xl border border-white/10 bg-black/20 p-4"
        >
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-base font-semibold">{strategy.title}</h3>
            <span className={`text-xs uppercase tracking-[0.12em] ${priorityClass[strategy.priority]}`}>
              {strategy.priority}
            </span>
          </div>
          <p className="mt-2 text-sm text-[color:var(--muted)]">{strategy.description}</p>
          <p className="mt-3 text-xs uppercase tracking-[0.12em] text-[color:var(--muted)]">
            Expected impact: {strategy.expectedImpact}
          </p>
        </article>
      ))}
    </div>
  );
}
