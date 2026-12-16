"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { backend, backendConfigured } from "@/lib/backend";
import { demoMode } from "@/lib/demo";
import { Button, ErrorNote, Field, Spinner } from "@/components/ui";

function friendly(error: { code?: string; message?: string }): string {
  console.error("login error:", error);
  const m = (error.message ?? "").toLowerCase();
  if (m.includes("invalid") || m.includes("password") || m.includes("not found")) {
    return "That email and password don’t match. Try again, or reset your password.";
  }
  return "We couldn’t sign you in. Check your details and try again.";
}

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (demoMode) {
      setError("Demo mode — sign-in activates once the app is deployed. Explore the sample dashboard instead.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const { error } = await backend().auth.signIn.email({ email, password });
      if (error) {
        setError(friendly(error));
        return;
      }
      router.push("/dashboard");
    } catch {
      setError("Something went wrong reaching the shop. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight text-stone-900">
        Welcome back
      </h1>
      <p className="mt-1.5 text-sm text-stone-500">
        Sign in to open your shop book.
      </p>

      {!backendConfigured() && !demoMode ? (
        <p className="mt-6 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-sm text-amber-800">
          This local build is not connected to a backend yet. Deploy with
          <span className="font-mono text-xs"> aws amplifygen3 deploy</span> (or
          run <span className="font-mono text-xs">aws amplifygen3 local run</span>)
          to enable sign-in.
        </p>
      ) : (
        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <Field
            label="Email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
          <Field
            label="Password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Your password"
          />
          {error ? <ErrorNote message={error} /> : null}
          <Button type="submit" disabled={busy} className="w-full">
            {busy ? <Spinner label="Signing in…" /> : "Sign in"}
          </Button>
        </form>
      )}

      <p className="mt-6 text-center text-sm text-stone-500">
        New here?{" "}
        <Link href="/signup" className="font-semibold text-brand-700 hover:underline">
          Create your shop book
        </Link>
      </p>
    </div>
  );
}
