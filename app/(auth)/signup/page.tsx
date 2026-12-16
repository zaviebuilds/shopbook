"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { backend, backendConfigured } from "@/lib/backend";
import { demoMode } from "@/lib/demo";
import { Button, ErrorNote, Field, Spinner } from "@/components/ui";

function friendly(error: { code?: string; message?: string }): string {
  console.error("signup error:", error);
  const m = (error.message ?? "").toLowerCase();
  if (m.includes("taken") || m.includes("exist") || m.includes("registered")) {
    return "That email is already registered — sign in instead.";
  }
  return "We couldn’t create your account. Check your details and try again.";
}

export default function SignupPage() {
  const router = useRouter();
  const [shopName, setShopName] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (demoMode) {
      setError("Demo mode — sign-up activates once the app is deployed. Explore the sample dashboard instead.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const su = await backend().auth.signUp.email({ email, password, name });
      if (su.error) {
        setError(friendly(su.error));
        return;
      }
      // Sign-up usually starts the session; make sure, then create the shop row.
      const { data: sess } = await backend().auth.getSession();
      if (!sess.session) {
        const si = await backend().auth.signIn.email({ email, password });
        if (si.error) {
          setError(friendly(si.error));
          return;
        }
      }
      const ins = await backend().from("shops").insert({ name: shopName }).select();
      if (ins.error) {
        console.error("shop insert error:", ins.error);
        setError("Your account was created, but the shop could not be. Please sign in — we’ll set the shop up there.");
        router.push("/login");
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
        Create your shop book
      </h1>
      <p className="mt-1.5 text-sm text-stone-500">
        Free to start. Your paper book, upgraded.
      </p>

      {!backendConfigured() && !demoMode ? (
        <p className="mt-6 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-sm text-amber-800">
          This local build is not connected to a backend yet. Deploy with
          <span className="font-mono text-xs"> aws amplifygen3 deploy</span> (or
          run <span className="font-mono text-xs">aws amplifygen3 local run</span>)
          to enable sign-up.
        </p>
      ) : (
        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <Field
            label="Shop name"
            required
            value={shopName}
            onChange={(e) => setShopName(e.target.value)}
            placeholder="e.g. Mama Nkechi’s Store"
          />
          <Field
            label="Your name"
            required
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="The name on the shop book"
          />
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
            autoComplete="new-password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 8 characters"
          />
          {error ? <ErrorNote message={error} /> : null}
          <Button type="submit" disabled={busy} className="w-full">
            {busy ? <Spinner label="Setting up your shop…" /> : "Create my shop book"}
          </Button>
        </form>
      )}

      <p className="mt-6 text-center text-sm text-stone-500">
        Already have a shop book?{" "}
        <Link href="/login" className="font-semibold text-brand-700 hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
