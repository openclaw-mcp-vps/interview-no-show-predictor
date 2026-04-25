import type { BackupStrategy, CandidateInput, PredictionResult } from "@/lib/types";

function sigmoid(value: number) {
  return 1 / (1 + Math.exp(-value));
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function buildBackupStrategies(probability: number, reminderConfirmed: boolean): BackupStrategy[] {
  if (probability >= 0.65) {
    return [
      {
        title: "Activate standby candidate queue",
        description:
          "Pre-qualify one alternate candidate for the same role and place them on a 30-minute standby window around this interview slot.",
        priority: "critical",
        expectedImpact: "Reduces total slot loss by keeping interviewer utilization high"
      },
      {
        title: "Run two-step confirmation sequence",
        description:
          "Send a reminder email 24 hours prior and SMS/phone confirmation 90 minutes before the interview to force explicit attendance confirmation.",
        priority: "critical",
        expectedImpact: "Improves attendance response reliability before start time"
      },
      {
        title: "Float interviewer backup work",
        description:
          "Prepare a short asynchronous evaluation task so interviewers can switch instantly if the candidate misses the call.",
        priority: "recommended",
        expectedImpact: "Recovers blocked interviewer time during no-show events"
      }
    ];
  }

  if (probability >= 0.4) {
    return [
      {
        title: "Schedule reminder + backup hold",
        description:
          "Keep a 20-minute flexible hold after the interview start to absorb minor delays and avoid immediate cancellation churn.",
        priority: "recommended",
        expectedImpact: "Maintains interview completion rate during moderate uncertainty"
      },
      {
        title: "Prepare a same-day reschedule option",
        description:
          "Offer one pre-approved fallback slot within 24 hours so recruiters can recover quickly if attendance fails.",
        priority: "recommended",
        expectedImpact: "Cuts time-to-recovery when attendance risk materializes"
      },
      {
        title: "Prompt candidate confirmation",
        description:
          reminderConfirmed
            ? "Candidate already confirmed. Send a concise calendar reminder with interview logistics."
            : "Request explicit confirmation of timezone and meeting link by end of day.",
        priority: "optional",
        expectedImpact: "Improves scheduling clarity and attendance intent"
      }
    ];
  }

  return [
    {
      title: "Maintain standard reminder cadence",
      description:
        "Use the normal reminder sequence and keep existing schedule. No additional contingency action is currently required.",
      priority: "optional",
      expectedImpact: "Keeps process lightweight while preserving attendance confidence"
    },
    {
      title: "Monitor for new risk signals",
      description:
        "If response delays or reschedule requests increase, rerun the score to update backup planning before interview time.",
      priority: "optional",
      expectedImpact: "Ensures early intervention if candidate behavior shifts"
    }
  ];
}

export function predictNoShow(candidate: CandidateInput): PredictionResult {
  let score = -1.35;
  const reasons: string[] = [];

  if (candidate.responseTimeHours >= 24) {
    score += 1.15;
    reasons.push("Slow communication turnaround indicates weaker commitment before interview day.");
  } else if (candidate.responseTimeHours >= 12) {
    score += 0.75;
    reasons.push("Delayed responses increase uncertainty around interview attendance.");
  } else if (candidate.responseTimeHours <= 2) {
    score -= 0.25;
    reasons.push("Fast response cadence suggests strong interview intent.");
  }

  if (candidate.rescheduleCount > 0) {
    const penalty = clamp(candidate.rescheduleCount * 0.5, 0.5, 1.6);
    score += penalty;
    reasons.push("Multiple reschedule events are a leading signal for interview drop-off.");
  }

  if (candidate.priorNoShows > 0) {
    const penalty = clamp(candidate.priorNoShows * 1.1, 1.1, 2.4);
    score += penalty;
    reasons.push("Prior attendance misses heavily increase repeated no-show risk.");
  }

  if (candidate.timezoneMismatchHours >= 3) {
    score += 0.6;
    reasons.push("Large timezone mismatch increases scheduling friction and confusion risk.");
  }

  if (!candidate.reminderConfirmed) {
    score += 0.9;
    reasons.push("No explicit reminder confirmation means attendance intent is unverified.");
  } else {
    score -= 0.2;
    reasons.push("Candidate confirmed reminders, lowering late cancellation risk.");
  }

  if (candidate.remoteRole) {
    score += 0.3;
    reasons.push("Remote interview workflows statistically show higher no-show volatility.");
  }

  if (!candidate.portfolioSubmitted) {
    score += 0.35;
    reasons.push("Missing pre-work submission can indicate lower engagement with the process.");
  }

  if (candidate.weekendInterview) {
    score += 0.45;
    reasons.push("Off-hours interviews are more likely to be skipped or delayed.");
  }

  const interviewTimestamp = new Date(candidate.interviewDate).getTime();
  const now = Date.now();
  const hoursUntilInterview = (interviewTimestamp - now) / 3_600_000;

  if (hoursUntilInterview <= 24) {
    score += 0.4;
    reasons.push("Short-notice scheduling windows usually correlate with higher no-show probability.");
  } else if (hoursUntilInterview >= 14 * 24) {
    score += 0.2;
    reasons.push("Long gaps before interview time can reduce candidate engagement momentum.");
  }

  const probability = clamp(sigmoid(score), 0.03, 0.97);
  const riskLevel: PredictionResult["riskLevel"] =
    probability >= 0.65 ? "high" : probability >= 0.4 ? "medium" : "low";

  const signalCount = reasons.length;
  const confidence = clamp(0.55 + signalCount * 0.045, 0.58, 0.94);
  const backupStrategies = buildBackupStrategies(probability, candidate.reminderConfirmed);

  return {
    probability,
    riskLevel,
    confidence,
    reasons,
    backupStrategies
  };
}
