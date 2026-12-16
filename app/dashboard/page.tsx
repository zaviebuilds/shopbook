"use client";

import { useEffect, useMemo, useState } from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { backend, backendConfigured } from "@/lib/backend";
import type { CustomerBalance, Transaction } from "@/lib/types";
import { money, toNumber, when } from "@/lib/format";
import {
  BalancePill,
  Button,
  Card,
  Logo,
  Spinner,
  TopBar,
  Wordmark,
} from "@/components/ui";

export default function DashboardPage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [shopName, setShopName] = useState<string | null>(null);
  const [balances, setBalances] = useState<CustomerBalance[]>([]);
  const [recent, setRecent] = useState<Transaction[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (!backendConfigured()) {
        setReady(true);
        return;
      }
      try {
        const { data: sess } = await backend().auth.getSession();
        if (cancelled) return;
        if (!sess.session) {
          router.replace("/login");
          return;
        }
        const [shops, bal, tx] = await Promise.all([
          backend().from("shops").select("*").limit(1),
          backend().from("customer_balances").select("*").order("name", { ascending: true }),
          backend().from("transactions").select("*").order("created_at", { ascending: false }).limit(8),
        ]);
        if (cancelled) return;
        if (bal.error || tx.error) {
          console.error("dashboard load:", bal.error, tx.error);
          setLoadError("We couldn’t load your shop data. Please refresh.");
          setReady(true);
          return;
        }
        const balRows = bal.data ?? [];
        const txRows = tx.data ?? [];
        setShopName(shops.data?.[0]?.name ?? null);
        setBalances(balRows);
        setRecent(txRows);

        // Stats are computed here (after mount, in this effect) — not during render.
        const monthAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
        let outstanding = 0;
        let advance = 0;
        for (const b of balRows) {
          const v = toNumber(b.balance);
          if (v > 0) outstanding += v;
          else advance += -v;
        }
        let credits30 = 0;
        let payments30 = 0;
        for (const t of txRows) {
          if (new Date(t.created_at).getTime() >= monthAgo) {
            if (t.kind === "credit") credits30 += toNumber(t.amount);
            else payments30 += toNumber(t.amount);
          }
        }
        setStats({ outstanding, advance, credits30, payments30 });
        setReady(true);
      } catch (err) {
        if (!cancelled) {
          console.error("dashboard:", err);
          setLoadError("Something went wrong loading your shop. Please refresh.");
          setReady(true);
        }
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [router]);

  const [stats, setStats] = useState({
    outstanding: 0,
    advance: 0,
    credits30: 0,
    payments30: 0,
  });

  const nameById = useMemo(
    () => new Map(balances.map((b) => [b.id, b.name])),
    [balances],
  );

  if (!backendConfigured()) {
    return (
      <div className="flex flex-1 items-center justify-center px-4">
        <Card className="max-w-md p-8 text-center">
          <Logo className="mx-auto h-12 w-12" />
          <h1 className="mt-4 text-xl font-bold text-stone-900">
            Not connected to a backend
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-stone-600">
            This local build was made without Amplify’s backend variables.
            Deploy it with{" "}
            <span className="font-mono text-xs">aws amplifygen3 deploy</span> or
            run it with <span className="font-mono text-xs">aws amplifygen3 local run</span>{" "}
            to enable the shop book.
          </p>
        </Card>
      </div>
    );
  }

  async function signOut() {
    await backend().auth.signOut();
    router.push("/");
  }

  if (!ready) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3">
        <Spinner label="Opening your shop book…" />
      </div>
    );
  }

  return (
    <div className="flex-1">
      <TopBar shopName={shopName ?? undefined} onSignOut={signOut} />

      <main className="mx-auto w-full max-w-5xl px-4 py-8">
        {loadError ? (
          <Card className="mx-auto mt-16 max-w-md p-8 text-center">
            <p className="text-sm text-stone-600">{loadError}</p>
          </Card>
        ) : (
          <>
            {/* Stats */}
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <Card className="p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                  Outstanding
                </p>
                <p className="mt-1 text-2xl font-bold text-red-600">
                  {money(stats.outstanding)}
                </p>
                <p className="mt-0.5 text-xs text-stone-500">customers owe you</p>
              </Card>
              <Card className="p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                  In advance
                </p>
                <p className="mt-1 text-2xl font-bold text-brand-600">
                  {money(stats.advance)}
                </p>
                <p className="mt-0.5 text-xs text-stone-500">goods to hand over</p>
              </Card>
              <Card className="p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                  Credits · 30 days
                </p>
                <p className="mt-1 text-2xl font-bold text-stone-900">
                  {money(stats.credits30)}
                </p>
                <p className="mt-0.5 text-xs text-stone-500">tabbed this month</p>
              </Card>
              <Card className="p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                  Payments · 30 days
                </p>
                <p className="mt-1 text-2xl font-bold text-stone-900">
                  {money(stats.payments30)}
                </p>
                <p className="mt-0.5 text-xs text-stone-500">collected recently</p>
              </Card>
            </div>

            {/* Customers */}
            <div className="mt-8 flex items-center justify-between">
              <h2 className="text-lg font-bold text-stone-900">Customers</h2>
              <Link href="/dashboard/customers/new">
                <Button>+ Add customer</Button>
              </Link>
            </div>

            {balances.length === 0 ? (
              <Card className="mt-4 flex flex-col items-center p-10 text-center">
                <Wordmark />
                <p className="mt-3 max-w-sm text-sm leading-relaxed text-stone-600">
                  No customers yet. Add the first name in your book — the one
                  you always ask for change on.
                </p>
                <Link href="/dashboard/customers/new" className="mt-5">
                  <Button>Add your first customer</Button>
                </Link>
              </Card>
            ) : (
              <Card className="mt-4 divide-y divide-stone-100 overflow-hidden">
                {balances.map((b) => {
                  const v = toNumber(b.balance);
                  return (
                    <Link
                      key={b.id}
                      href={`/dashboard/customers/${b.id}`}
                      className="flex items-center justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-stone-50"
                    >
                      <span className="flex min-w-0 items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-700">
                          {b.name.charAt(0).toUpperCase()}
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-semibold text-stone-900">
                            {b.name}
                          </span>
                          <span className="block truncate text-xs text-stone-500">
                            {b.phone ?? "no phone"}
                          </span>
                        </span>
                      </span>
                      <span className="flex shrink-0 items-center gap-3">
                        <BalancePill value={v} />
                        <span
                          className={`text-sm font-bold tabular-nums ${
                            v > 0
                              ? "text-red-600"
                              : v < 0
                                ? "text-brand-600"
                                : "text-stone-400"
                          }`}
                        >
                          {money(Math.abs(v))}
                        </span>
                      </span>
                    </Link>
                  );
                })}
              </Card>
            )}

            {/* Recent activity */}
            {recent.length > 0 ? (
              <div className="mt-8">
                <h2 className="text-lg font-bold text-stone-900">
                  Recent activity
                </h2>
                <Card className="mt-4 divide-y divide-stone-100">
                  {recent.map((t) => (
                    <div
                      key={t.id}
                      className="flex items-center justify-between gap-3 px-4 py-3 text-sm"
                    >
                      <span className="min-w-0">
                        <span className="font-semibold text-stone-900">
                          {nameById.get(t.customer_id) ?? "Customer"}
                        </span>
                        <span className="text-stone-500">
                          {" "}
                          {t.kind === "credit" ? "tabbed" : "paid"}
                          {t.note ? ` — ${t.note}` : ""}
                        </span>
                        <span className="mt-0.5 block text-xs text-stone-400">
                          {when(t.created_at)}
                        </span>
                      </span>
                      <span
                        className={`shrink-0 font-bold tabular-nums ${
                          t.kind === "credit" ? "text-red-600" : "text-brand-600"
                        }`}
                      >
                        {t.kind === "credit" ? "+" : "−"}
                        {money(t.amount)}
                      </span>
                    </div>
                  ))}
                </Card>
              </div>
            ) : null}
          </>
        )}
      </main>
    </div>
  );
}
