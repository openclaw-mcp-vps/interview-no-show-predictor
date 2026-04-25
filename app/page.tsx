import Link from "next/link";
import { Activity, AlarmClockCheck, BarChart3, CalendarClock, ShieldCheck } from "lucide-react";

const problems = [
  {
    title: "Remote interview volatility",
    copy: "Distributed hiring pipelines have more timezone mismatches and weaker accountability, increasing no-show risk without warning."
  },
  {
    title: "Recruiter calendar waste",
    copy: "When a candidate drops at the last minute, recruiters and interviewers lose a fully blocked slot and momentum stalls."
  },
  {
    title: "Slow manual triage",
    copy: "Teams usually react after a miss happens instead of proactively preparing a backup plan before interview day."
  }
];

const solutions = [
  {
    icon: Activity,
    title: "Behavior-based risk scoring",
    copy: "Analyze response speed, schedule churn, prior attendance history, and reminder acknowledgment to estimate no-show probability."
  },
  {
    icon: BarChart3,
    title: "Team-level trend visibility",
    copy: "Track daily and weekly risk trends across candidates so recruiters can prioritize confirmations where they matter most."
  },
  {
    icon: CalendarClock,
    title: "Backup scheduling playbooks",
    copy: "Get concrete backup actions for high-risk interviews, including staggered candidate queues and standby interviewer plans."
  },
  {
    icon: AlarmClockCheck,
    title: "Fast candidate intake",
    copy: "Capture new candidate details in under two minutes with structured inputs designed for recruiter workflows."
  }
];

const faqs = [
  {
    q: "How is access controlled after payment?",
    a: "The app uses a secure access cookie. After Stripe confirms a purchase, your team verifies the purchase email once to activate dashboard access in the browser."
  },
  {
    q: "Is this useful for small recruiting teams?",
    a: "Yes. Even one or two avoided no-shows per month typically saves more time than the subscription cost for lean teams."
  },
  {
    q: "Do we need engineering support to use it?",
    a: "No. Recruiters can work directly in the dashboard, run predictions, and act on backup strategies without technical setup."
  },
  {
    q: "Can we use this for in-person interviews too?",
    a: "Yes. The risk model includes factors that apply to both in-person and remote interviews, and you can tune workflows accordingly."
  }
];

export default function HomePage() {
  return (
    <main className="mx-auto max-w-6xl px-4 pb-20 pt-8 sm:px-6 lg:px-8">
      <header className="rounded-3xl border border-white/10 bg-[color:var(--bg-elevated)]/90 p-6 sm:p-10">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[color:var(--accent)]/40 bg-[color:var(--accent)]/15 px-3 py-1 text-sm text-[color:var(--accent)]">
          <ShieldCheck className="h-4 w-4" />
          Predict candidate no-shows before they happen
        </div>
        <h1 className="max-w-3xl text-3xl font-semibold tracking-tight sm:text-5xl">
          Keep interview pipelines moving with early no-show risk alerts.
        </h1>
        <p className="mt-5 max-w-2xl text-base text-[color:var(--muted)] sm:text-lg">
          Interview No-Show Predictor helps HR teams reduce wasted interview blocks by scoring attendance risk and recommending backup scheduling strategies before the meeting starts.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
          <a
            href={process.env.NEXT_PUBLIC_STRIPE_PAYMENT_LINK}
            className="inline-flex items-center justify-center rounded-xl bg-[color:var(--accent)] px-5 py-3 font-medium text-white transition hover:bg-[color:var(--accent-strong)]"
          >
            Start for $14/mo
          </a>
          <Link
            href="/dashboard"
            className="inline-flex items-center justify-center rounded-xl border border-white/20 bg-white/5 px-5 py-3 font-medium text-[color:var(--text)] transition hover:bg-white/10"
          >
            Open Dashboard
          </Link>
        </div>
      </header>

      <section className="mt-14">
        <h2 className="text-2xl font-semibold sm:text-3xl">The problem HR teams keep absorbing</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {problems.map((problem) => (
            <article
              key={problem.title}
              className="rounded-2xl border border-white/10 bg-black/20 p-5"
            >
              <h3 className="text-lg font-semibold">{problem.title}</h3>
              <p className="mt-2 text-sm text-[color:var(--muted)]">{problem.copy}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-14">
        <h2 className="text-2xl font-semibold sm:text-3xl">How the platform solves it</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {solutions.map((solution) => {
            const Icon = solution.icon;
            return (
              <article
                key={solution.title}
                className="rounded-2xl border border-white/10 bg-[color:var(--bg-elevated)] p-5"
              >
                <div className="inline-flex rounded-lg bg-[color:var(--accent)]/15 p-2 text-[color:var(--accent)]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-3 text-lg font-semibold">{solution.title}</h3>
                <p className="mt-2 text-sm text-[color:var(--muted)]">{solution.copy}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="mt-14 rounded-3xl border border-[color:var(--accent)]/30 bg-gradient-to-br from-[color:var(--bg-elevated)] to-[color:var(--bg-soft)] p-6 sm:p-10">
        <h2 className="text-2xl font-semibold sm:text-3xl">Simple pricing for recruiting teams</h2>
        <p className="mt-3 max-w-2xl text-[color:var(--muted)]">
          One plan, no seats maze. Ideal for HR managers and recruiters who want to cut interview no-show waste quickly.
        </p>
        <div className="mt-6 max-w-md rounded-2xl border border-white/10 bg-black/30 p-5">
          <p className="text-sm uppercase tracking-[0.2em] text-[color:var(--muted)]">No-Show Predictor</p>
          <p className="mt-2 text-4xl font-semibold">$14<span className="text-lg text-[color:var(--muted)]">/month</span></p>
          <ul className="mt-4 space-y-2 text-sm text-[color:var(--muted)]">
            <li>- Candidate risk predictions with explainable factors</li>
            <li>- Backup scheduling strategy recommendations</li>
            <li>- Recruiter dashboard with trend monitoring</li>
            <li>- Purchase-based paywall access for your team</li>
          </ul>
          <a
            href={process.env.NEXT_PUBLIC_STRIPE_PAYMENT_LINK}
            className="mt-5 inline-flex w-full items-center justify-center rounded-xl bg-[color:var(--accent)] px-4 py-3 font-medium text-white transition hover:bg-[color:var(--accent-strong)]"
          >
            Buy Now
          </a>
        </div>
      </section>

      <section className="mt-14">
        <h2 className="text-2xl font-semibold sm:text-3xl">FAQ</h2>
        <div className="mt-6 space-y-3">
          {faqs.map((faq) => (
            <article key={faq.q} className="rounded-2xl border border-white/10 bg-black/20 p-5">
              <h3 className="text-base font-semibold">{faq.q}</h3>
              <p className="mt-2 text-sm text-[color:var(--muted)]">{faq.a}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
