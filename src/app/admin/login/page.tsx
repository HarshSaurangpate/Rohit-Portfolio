"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AlertCircle, ArrowLeft, Loader2, Lock } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid credentials.");
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-midnight px-5 py-12">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-text-secondary transition-colors hover:text-ice-blue"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Portfolio
        </Link>

        <div className="rounded-2xl border border-[rgba(149,172,192,0.18)] bg-dark-navy p-7 sm:p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[rgba(149,172,192,0.22)] bg-navy text-ice-blue">
              <Lock className="h-4 w-4" />
            </div>
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ice-blue">
                ROHIT® Studio CMS
              </p>
              <h1 className="font-display text-xl font-bold text-text-primary">
                Admin Sign In
              </h1>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-7 space-y-5">
            <div>
              <label
                htmlFor="admin-email"
                className="mb-2 block font-mono text-xs uppercase tracking-[0.12em] text-text-secondary"
              >
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="rohit@example.com"
                className="w-full rounded-xl border border-[rgba(149,172,192,0.18)] bg-midnight px-4 py-3 text-sm text-text-primary placeholder:text-text-muted focus:border-ice-blue focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="mb-2 block font-mono text-xs uppercase tracking-[0.12em] text-text-secondary"
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full rounded-xl border border-[rgba(149,172,192,0.18)] bg-midnight px-4 py-3 text-sm text-text-primary placeholder:text-text-muted focus:border-ice-blue focus:outline-none"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-red-400/35 bg-red-950/30 p-3.5 text-xs text-red-200"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-300" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-ice-blue px-6 py-3.5 font-mono text-xs font-medium uppercase tracking-[0.14em] text-midnight transition-colors hover:bg-text-primary disabled:opacity-60"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {loading ? "Authenticating..." : "Sign In to Studio"}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
