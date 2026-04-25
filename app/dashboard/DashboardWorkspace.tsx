"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import CandidateForm from "@/components/CandidateForm";
import PredictionCard from "@/components/PredictionCard";
import BackupScheduler from "@/components/BackupScheduler";
import type { CandidateRecord } from "@/lib/types";

function formatShortDate(iso: string) {
  const date = new Date(iso);
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export default function DashboardWorkspace() {
  const [records, setRecords] = useState<CandidateRecord[]>([]);
  const [activeRecord, setActiveRecord] = useState<CandidateRecord | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadRecords() {
      try {
        setLoadError(null);
        const response = await fetch("/api/candidates", { cache: "no-store" });
        const payload = (await response.json().catch(() => null)) as
          | { candidates: CandidateRecord[] }
          | { error: string }
          | null;

        if (!response.ok || !payload || !("candidates" in payload)) {
          throw new Error("Unable to load candidate history.");
        }

        if (isMounted) {
          setRecords(payload.candidates);
          setActiveRecord(payload.candidates[0] ?? null);
        }
      } catch (error) {
        if (isMounted) {
          setLoadError(
            error instanceof Error ? error.message : "Unable to load candidate history."
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void loadRecords();

    return () => {
      isMounted = false;
    };
  }, []);

  const avgRisk = useMemo(() => {
    if (!records.length) {
      return 0;
    }

    const total = records.reduce((sum, record) => sum + record.prediction.probability, 0);
    return Math.round((total / records.length) * 100);
  }, [records]);

  const highRiskCount = useMemo(
    () => records.filter((record) => record.prediction.riskLevel === "high").length,
    [records]
  );

  const chartData = useMemo(
    () =>
      records
        .slice()
        .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
        .map((record) => ({
          name: formatShortDate(record.createdAt),
          risk: Math.round(record.prediction.probability * 100)
        })),
    [records]
  );

  return (
    <main className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
      <header className="rounded-3xl border border-white/10 bg-[color:var(--bg-elevated)] p-6 sm:p-8">
        <h1 className="text-3xl font-semibold tracking-tight">Interview No-Show Risk Dashboard</h1>
        <p className="mt-2 max-w-3xl text-sm text-[color:var(--muted)] sm:text-base">
          Input candidate behavior signals, score attendance risk, and deploy backup scheduling before interview slots are lost.
        </p>
      </header>

      <section className="mt-6 grid gap-4 sm:grid-cols-3">
        <article className="rounded-2xl border border-white/10 bg-black/25 p-5">
          <p className="text-sm text-[color:var(--muted)]">Candidates Scored</p>
          <p className="mt-2 text-3xl font-semibold">{isLoading ? "-" : records.length}</p>
        </article>
        <article className="rounded-2xl border border-white/10 bg-black/25 p-5">
          <p className="text-sm text-[color:var(--muted)]">Average No-Show Risk</p>
          <p className="mt-2 text-3xl font-semibold">{isLoading ? "-" : `${avgRisk}%`}</p>
        </article>
        <article className="rounded-2xl border border-white/10 bg-black/25 p-5">
          <p className="text-sm text-[color:var(--muted)]">High Risk Interviews</p>
          <p className="mt-2 text-3xl font-semibold">{isLoading ? "-" : highRiskCount}</p>
        </article>
      </section>

      {loadError ? (
        <p className="mt-4 rounded-xl border border-[color:var(--bad)]/30 bg-[color:var(--bad)]/10 p-3 text-sm text-[color:var(--bad)]">
          {loadError}
        </p>
      ) : null}

      <section className="mt-6 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <article className="rounded-2xl border border-white/10 bg-[color:var(--bg-elevated)] p-5 sm:p-6">
          <h2 className="text-xl font-semibold">Score a Candidate</h2>
          <p className="mt-1 text-sm text-[color:var(--muted)]">
            Use real interview context to generate an explainable no-show probability.
          </p>
          <div className="mt-4">
            <CandidateForm
              onCreated={(record) => {
                setRecords((prev) => [record, ...prev]);
                setActiveRecord(record);
              }}
            />
          </div>
        </article>

        <article className="rounded-2xl border border-white/10 bg-[color:var(--bg-elevated)] p-5 sm:p-6">
          <h2 className="text-xl font-semibold">Latest Prediction</h2>
          <p className="mt-1 text-sm text-[color:var(--muted)]">
            The latest candidate score and contributing risk signals.
          </p>
          <div className="mt-4">
            {activeRecord ? (
              <PredictionCard
                candidateName={activeRecord.fullName}
                roleTitle={activeRecord.roleTitle}
                prediction={activeRecord.prediction}
              />
            ) : (
              <p className="rounded-xl border border-dashed border-white/20 bg-black/20 p-4 text-sm text-[color:var(--muted)]">
                Submit a candidate profile to see risk scoring details here.
              </p>
            )}
          </div>
        </article>
      </section>

      <section className="mt-6 grid gap-6 lg:grid-cols-[1fr_1fr]">
        <article className="rounded-2xl border border-white/10 bg-[color:var(--bg-elevated)] p-5 sm:p-6">
          <h2 className="text-xl font-semibold">Risk Trend</h2>
          <p className="mt-1 text-sm text-[color:var(--muted)]">
            Monitoring trend helps identify periods where confirmation efforts should increase.
          </p>
          <div className="mt-4 h-72 rounded-xl border border-white/10 bg-black/20 p-3">
            {chartData.length > 1 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(139,148,158,0.2)" />
                  <XAxis dataKey="name" stroke="#8b949e" tickLine={false} axisLine={false} />
                  <YAxis
                    stroke="#8b949e"
                    tickLine={false}
                    axisLine={false}
                    domain={[0, 100]}
                    unit="%"
                  />
                  <Tooltip
                    contentStyle={{
                      background: "#161b22",
                      border: "1px solid rgba(255,255,255,0.1)",
                      borderRadius: 12,
                      color: "#e6edf3"
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="risk"
                    stroke="#2f81f7"
                    strokeWidth={3}
                    dot={{ fill: "#2f81f7", r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-center text-sm text-[color:var(--muted)]">
                Add at least two candidates to visualize trend movement.
              </div>
            )}
          </div>
        </article>

        <article className="rounded-2xl border border-white/10 bg-[color:var(--bg-elevated)] p-5 sm:p-6">
          <h2 className="text-xl font-semibold">Backup Scheduler</h2>
          <p className="mt-1 text-sm text-[color:var(--muted)]">
            Recommended contingency actions based on the current highest-risk profile.
          </p>
          <div className="mt-4">
            {activeRecord ? (
              <BackupScheduler
                candidateName={activeRecord.fullName}
                strategies={activeRecord.prediction.backupStrategies}
              />
            ) : (
              <p className="rounded-xl border border-dashed border-white/20 bg-black/20 p-4 text-sm text-[color:var(--muted)]">
                Backup actions will appear after a candidate prediction is generated.
              </p>
            )}
          </div>
        </article>
      </section>
    </main>
  );
}
