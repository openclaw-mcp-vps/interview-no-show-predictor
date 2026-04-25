"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { candidateInputSchema, type CandidateInput, type CandidateRecord } from "@/lib/types";

type CandidateFormProps = {
  onCreated: (record: CandidateRecord) => void;
};

export default function CandidateForm({ onCreated }: CandidateFormProps) {
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<CandidateInput>({
    resolver: zodResolver(candidateInputSchema),
    defaultValues: {
      fullName: "",
      roleTitle: "",
      interviewDate: "",
      responseTimeHours: 8,
      rescheduleCount: 0,
      priorNoShows: 0,
      timezoneMismatchHours: 0,
      reminderConfirmed: true,
      remoteRole: true,
      portfolioSubmitted: true,
      weekendInterview: false
    }
  });

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null);

    const response = await fetch("/api/candidates", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(values)
    });

    const payload = (await response.json().catch(() => null)) as
      | { candidate: CandidateRecord }
      | { error: string }
      | null;

    if (!response.ok || !payload || !("candidate" in payload)) {
      setServerError(
        payload && "error" in payload
          ? payload.error
          : "Prediction request failed. Review inputs and try again."
      );
      return;
    }

    onCreated(payload.candidate);
    reset({
      ...values,
      fullName: "",
      roleTitle: "",
      interviewDate: "",
      rescheduleCount: 0,
      priorNoShows: 0,
      timezoneMismatchHours: 0
    });
  });

  return (
    <form onSubmit={onSubmit} className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1 text-sm">
          Candidate Name
          <input
            {...register("fullName")}
            placeholder="Jordan Lee"
            className="rounded-lg border border-white/15 bg-black/30 px-3 py-2"
          />
          {errors.fullName ? (
            <span className="text-xs text-[color:var(--bad)]">{errors.fullName.message}</span>
          ) : null}
        </label>

        <label className="grid gap-1 text-sm">
          Role Title
          <input
            {...register("roleTitle")}
            placeholder="Senior Frontend Engineer"
            className="rounded-lg border border-white/15 bg-black/30 px-3 py-2"
          />
          {errors.roleTitle ? (
            <span className="text-xs text-[color:var(--bad)]">{errors.roleTitle.message}</span>
          ) : null}
        </label>
      </div>

      <label className="grid gap-1 text-sm">
        Interview Date and Time
        <input
          type="datetime-local"
          {...register("interviewDate")}
          className="rounded-lg border border-white/15 bg-black/30 px-3 py-2"
        />
        {errors.interviewDate ? (
          <span className="text-xs text-[color:var(--bad)]">{errors.interviewDate.message}</span>
        ) : null}
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1 text-sm">
          Candidate Response Time (hours)
          <input
            type="number"
            min={0}
            step={1}
            {...register("responseTimeHours", { valueAsNumber: true })}
            className="rounded-lg border border-white/15 bg-black/30 px-3 py-2"
          />
          {errors.responseTimeHours ? (
            <span className="text-xs text-[color:var(--bad)]">{errors.responseTimeHours.message}</span>
          ) : null}
        </label>

        <label className="grid gap-1 text-sm">
          Reschedule Count
          <input
            type="number"
            min={0}
            step={1}
            {...register("rescheduleCount", { valueAsNumber: true })}
            className="rounded-lg border border-white/15 bg-black/30 px-3 py-2"
          />
          {errors.rescheduleCount ? (
            <span className="text-xs text-[color:var(--bad)]">{errors.rescheduleCount.message}</span>
          ) : null}
        </label>

        <label className="grid gap-1 text-sm">
          Prior No-Shows
          <input
            type="number"
            min={0}
            step={1}
            {...register("priorNoShows", { valueAsNumber: true })}
            className="rounded-lg border border-white/15 bg-black/30 px-3 py-2"
          />
          {errors.priorNoShows ? (
            <span className="text-xs text-[color:var(--bad)]">{errors.priorNoShows.message}</span>
          ) : null}
        </label>

        <label className="grid gap-1 text-sm">
          Timezone Mismatch (hours)
          <input
            type="number"
            min={0}
            step={1}
            {...register("timezoneMismatchHours", { valueAsNumber: true })}
            className="rounded-lg border border-white/15 bg-black/30 px-3 py-2"
          />
          {errors.timezoneMismatchHours ? (
            <span className="text-xs text-[color:var(--bad)]">{errors.timezoneMismatchHours.message}</span>
          ) : null}
        </label>
      </div>

      <div className="grid gap-2 rounded-xl border border-white/10 bg-black/20 p-4 text-sm sm:grid-cols-2">
        <label className="inline-flex items-center gap-2">
          <input type="checkbox" {...register("reminderConfirmed")} className="h-4 w-4" />
          Reminder confirmed by candidate
        </label>
        <label className="inline-flex items-center gap-2">
          <input type="checkbox" {...register("remoteRole")} className="h-4 w-4" />
          Remote role interview
        </label>
        <label className="inline-flex items-center gap-2">
          <input type="checkbox" {...register("portfolioSubmitted")} className="h-4 w-4" />
          Portfolio/assignment submitted
        </label>
        <label className="inline-flex items-center gap-2">
          <input type="checkbox" {...register("weekendInterview")} className="h-4 w-4" />
          Interview on weekend or off-hours
        </label>
      </div>

      {serverError ? <p className="text-sm text-[color:var(--bad)]">{serverError}</p> : null}

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex items-center justify-center rounded-xl bg-[color:var(--accent)] px-4 py-3 font-medium text-white transition hover:bg-[color:var(--accent-strong)] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? "Scoring candidate..." : "Generate No-Show Prediction"}
      </button>
    </form>
  );
}
