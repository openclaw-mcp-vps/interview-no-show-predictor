import { z } from "zod";

export const candidateInputSchema = z.object({
  fullName: z.string().min(2, "Candidate name must be at least 2 characters."),
  roleTitle: z.string().min(2, "Role title must be at least 2 characters."),
  interviewDate: z
    .string()
    .min(1, "Interview date is required.")
    .refine((value) => !Number.isNaN(new Date(value).getTime()), "Interview date is invalid."),
  responseTimeHours: z.coerce.number().min(0).max(240),
  rescheduleCount: z.coerce.number().int().min(0).max(20),
  priorNoShows: z.coerce.number().int().min(0).max(20),
  timezoneMismatchHours: z.coerce.number().int().min(0).max(24),
  reminderConfirmed: z.boolean(),
  remoteRole: z.boolean(),
  portfolioSubmitted: z.boolean(),
  weekendInterview: z.boolean()
});

export type CandidateInput = z.infer<typeof candidateInputSchema>;

export type BackupStrategy = {
  title: string;
  description: string;
  priority: "critical" | "recommended" | "optional";
  expectedImpact: string;
};

export type PredictionResult = {
  probability: number;
  riskLevel: "low" | "medium" | "high";
  confidence: number;
  reasons: string[];
  backupStrategies: BackupStrategy[];
};

export type CandidateRecord = CandidateInput & {
  id: string;
  createdAt: string;
  prediction: PredictionResult;
};

export type PurchaseRecord = {
  email: string;
  purchasedAt: string;
  source: "stripe";
  eventId: string;
};
