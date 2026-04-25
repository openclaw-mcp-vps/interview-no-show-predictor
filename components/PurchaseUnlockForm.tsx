"use client";

import { useState } from "react";

export default function PurchaseUnlockForm() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    const response = await fetch("/api/access/verify", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ email })
    });

    const payload = (await response.json().catch(() => null)) as { error?: string } | null;

    if (!response.ok) {
      setError(payload?.error ?? "Verification failed. Try again.");
      setLoading(false);
      return;
    }

    setSuccess("Access verified. Redirecting to dashboard...");
    setTimeout(() => {
      window.location.href = "/dashboard";
    }, 600);
    setLoading(false);
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-3">
      <label className="grid gap-1 text-sm">
        Purchase email
        <input
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@company.com"
          className="rounded-lg border border-white/15 bg-black/30 px-3 py-2"
        />
      </label>

      {error ? <p className="text-sm text-[color:var(--bad)]">{error}</p> : null}
      {success ? <p className="text-sm text-[color:var(--good)]">{success}</p> : null}

      <button
        type="submit"
        disabled={loading}
        className="inline-flex items-center justify-center rounded-xl bg-[color:var(--accent)] px-4 py-2.5 font-medium text-white transition hover:bg-[color:var(--accent-strong)] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? "Verifying..." : "Verify and Unlock"}
      </button>
    </form>
  );
}
