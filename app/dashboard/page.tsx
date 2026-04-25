import Link from "next/link";
import { cookies } from "next/headers";
import DashboardWorkspace from "./DashboardWorkspace";
import PurchaseUnlockForm from "@/components/PurchaseUnlockForm";

export const metadata = {
  title: "Dashboard"
};

export default async function DashboardPage() {
  const cookieStore = await cookies();
  const hasAccess = cookieStore.get("ins_access")?.value === "active";

  if (!hasAccess) {
    return (
      <main className="mx-auto min-h-screen w-full max-w-3xl px-4 py-10 sm:px-6">
        <div className="rounded-3xl border border-white/10 bg-[color:var(--bg-elevated)] p-6 sm:p-10">
          <p className="inline-flex rounded-full border border-[color:var(--accent)]/40 bg-[color:var(--accent)]/15 px-3 py-1 text-xs font-medium uppercase tracking-[0.16em] text-[color:var(--accent)]">
            Paywalled Feature
          </p>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight">Unlock the interview risk dashboard</h1>
          <p className="mt-3 text-[color:var(--muted)]">
            Access requires a completed purchase. Use the hosted Stripe checkout, then verify the purchase email once to set your secure browser access cookie.
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <a
              href={process.env.NEXT_PUBLIC_STRIPE_PAYMENT_LINK}
              className="inline-flex items-center justify-center rounded-xl bg-[color:var(--accent)] px-5 py-3 font-medium text-white transition hover:bg-[color:var(--accent-strong)]"
            >
              Buy Access ($14/mo)
            </a>
            <Link
              href="/"
              className="inline-flex items-center justify-center rounded-xl border border-white/20 bg-white/5 px-5 py-3 font-medium text-[color:var(--text)] transition hover:bg-white/10"
            >
              Back to Landing Page
            </Link>
          </div>

          <div className="mt-8 rounded-2xl border border-white/10 bg-black/20 p-5">
            <h2 className="text-lg font-semibold">Verify purchase to unlock</h2>
            <p className="mt-2 text-sm text-[color:var(--muted)]">
              Enter the same email used in Stripe checkout. Once verified, this browser receives a 30-day access cookie.
            </p>
            <div className="mt-4">
              <PurchaseUnlockForm />
            </div>
          </div>
        </div>
      </main>
    );
  }

  return <DashboardWorkspace />;
}
