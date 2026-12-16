"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { backend, backendConfigured } from "@/lib/backend";
import type { Shop } from "@/lib/types";
import { demoMode, demoShopName } from "@/lib/demo";
import {
  Button,
  Card,
  DemoBanner,
  ErrorNote,
  Field,
  Spinner,
  TopBar,
} from "@/components/ui";

export default function NewCustomerPage() {
  const router = useRouter();
  const [shop, setShop] = useState<Shop | null>(null);
  const [checking, setChecking] = useState(true);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (demoMode) {
        setShop({
          id: 1,
          owner_id: "demo",
          name: demoShopName,
          created_at: "2026-12-01T00:00:00.000Z",
        });
        setChecking(false);
        return;
      }
      if (!backendConfigured()) {
        setChecking(false);
        return;
      }
      const { data: sess } = await backend().auth.getSession();
      if (cancelled) return;
      if (!sess.session) {
        router.replace("/login");
        return;
      }
      const s = await backend().from("shops").select("*").limit(1).maybeSingle();
      if (cancelled) return;
      setShop(s.data ?? null);
      setChecking(false);
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [router]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!shop) return;
    if (demoMode) {
      setError("Demo mode — adding customers activates after deployment.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const { data, error: insError } = await backend()
        .from("customers")
        .insert({
          shop_id: shop.id,
          name: name.trim(),
          phone: phone.trim() || null,
          note: note.trim() || null,
          share_token: crypto.randomUUID(),
        })
        .select();
      if (insError) {
        console.error("insert customer:", insError);
        setError("We couldn’t add that customer. Try again.");
        return;
      }
      router.push(`/dashboard/customers/${data?.[0]?.id}`);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (!backendConfigured() && !demoMode) {
    return (
      <div className="flex flex-1 items-center justify-center px-4">
        <Card className="max-w-md p-8 text-center text-sm text-stone-600">
          Not connected to a backend in this local build. Deploy with Amplify to
          use the shop book.
        </Card>
      </div>
    );
  }

  if (checking) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <Spinner label="Loading…" />
      </div>
    );
  }

  return (
    <div className="flex-1">
      {demoMode ? <DemoBanner /> : null}
      <TopBar shopName={shop?.name} />
      <main className="mx-auto w-full max-w-lg px-4 py-8">
        <Link
          href="/dashboard"
          className="text-sm font-semibold text-brand-700 hover:underline"
        >
          ← Back to dashboard
        </Link>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-stone-900">
          Add a customer
        </h1>
        <p className="mt-1.5 text-sm text-stone-500">
          A name is enough — the rest is for later.
        </p>

        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <Field
            label="Name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Chinedu O."
            autoFocus
          />
          <Field
            label="Phone (optional)"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="0803 000 0000"
          />
          <Field
            label="Note (optional)"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g. buys rice every Monday"
          />
          {error ? <ErrorNote message={error} /> : null}
          <div className="flex gap-3">
            <Button type="submit" disabled={busy} className="flex-1">
              {busy ? <Spinner label="Adding…" /> : "Add customer"}
            </Button>
            <Link href="/dashboard" className="shrink-0">
              <Button type="button" variant="secondary">
                Cancel
              </Button>
            </Link>
          </div>
        </form>
      </main>
    </div>
  );
}
