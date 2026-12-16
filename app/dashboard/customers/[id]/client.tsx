"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { backend, backendConfigured } from "@/lib/backend";
import type { Customer, Transaction, TransactionKind } from "@/lib/types";
import { money, parseAmount, toNumber, when } from "@/lib/format";
import { demoCustomerFor, demoMode, demoShopName } from "@/lib/demo";
import {
  BalancePill,
  Button,
  Card,
  DemoBanner,
  ErrorNote,
  Field,
  Spinner,
  TopBar,
} from "@/components/ui";

export default function CustomerDetailClient({ id }: { id: number }) {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [shopName, setShopName] = useState<string | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);

  // form state
  const [kind, setKind] = useState<TransactionKind>("credit");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [copied, setCopied] = useState(false);

  const load = useCallback(async () => {
    if (demoMode) {
      const { customer: c, transactions: t } = demoCustomerFor(id);
      setShopName(demoShopName);
      setCustomer(c);
      setTransactions(t);
      setReady(true);
      return;
    }
    if (!backendConfigured()) {
      setReady(true);
      return;
    }
    const { data: sess } = await backend().auth.getSession();
    if (!sess.session) {
      router.replace("/login");
      return;
    }
    const [shops, c, tx] = await Promise.all([
      backend().from("shops").select("*").limit(1).maybeSingle(),
      backend().from("customers").select("*").eq("id", id).maybeSingle(),
      backend()
        .from("transactions")
        .select("*")
        .eq("customer_id", id)
        .order("created_at", { ascending: false }),
    ]);
    if (c.error || tx.error) {
      console.error("customer load:", c.error, tx.error);
      setLoadError("We couldn’t load this customer. Please refresh.");
      setReady(true);
      return;
    }
    setShopName(shops.data?.name ?? null);
    setCustomer(c.data ?? null);
    setTransactions(tx.data ?? []);
    setReady(true);
  }, [id, router]);

  useEffect(() => {
    load();
  }, [load]);

  async function signOut() {
    await backend().auth.signOut();
    router.push("/");
  }

  async function addTransaction(e: React.FormEvent) {
    e.preventDefault();
    if (!customer) return;
    if (demoMode) {
      setFormError("Demo mode — recording transactions activates after deployment.");
      return;
    }
    const value = parseAmount(amount);
    if (!value) {
      setFormError("Enter an amount above zero, in naira.");
      return;
    }
    setBusy(true);
    setFormError(null);
    const { error } = await backend().from("transactions").insert({
      customer_id: customer.id,
      shop_id: customer.shop_id,
      kind,
      amount: value,
      note: note.trim() || null,
    });
    setBusy(false);
    if (error) {
      console.error("insert transaction:", error);
      setFormError("We couldn’t record that. Please try again.");
      return;
    }
    setAmount("");
    setNote("");
    await load();
  }

  async function deleteTransaction(t: Transaction) {
    if (demoMode) return;
    const label =
      t.kind === "credit"
        ? `the ${money(t.amount)} credit`
        : `the ${money(t.amount)} payment`;
    if (!window.confirm(`Delete ${label}${t.note ? ` (“${t.note}”)` : ""}?`)) {
      return;
    }
    const { error } = await backend()
      .from("transactions")
      .delete()
      .eq("id", t.id);
    if (error) {
      console.error("delete transaction:", error);
      return;
    }
    setTransactions((prev) => prev.filter((x) => x.id !== t.id));
  }

  const balance = transactions.reduce(
    (sum, t) =>
      sum + (t.kind === "credit" ? toNumber(t.amount) : -toNumber(t.amount)),
    0,
  );

  const link = customer?.share_token
    ? `${typeof window !== "undefined" ? window.location.origin : ""}/c/${customer.share_token}`
    : null;

  async function copyLink() {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  async function regenerateLink() {
    if (demoMode) {
      window.alert("Demo mode — regenerating links activates after deployment.");
      return;
    }
    if (!customer) return;
    if (
      !window.confirm(
        "Regenerate the balance link? The old link will stop working immediately.",
      )
    ) {
      return;
    }
    const { data, error } = await backend()
      .from("customers")
      .update({ share_token: crypto.randomUUID() })
      .eq("id", customer.id)
      .select();
    if (error) {
      console.error("regenerate link:", error);
      return;
    }
    setCustomer(data?.[0] ?? customer);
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

  if (!ready) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <Spinner label="Loading…" />
      </div>
    );
  }

  if (loadError || !customer) {
    return (
      <div className="flex-1">
        <TopBar shopName={shopName ?? undefined} onSignOut={signOut} />
        <main className="mx-auto w-full max-w-lg px-4 py-8">
          {loadError ? (
            <Card className="p-8 text-center">
              <p className="text-sm text-stone-600">{loadError}</p>
            </Card>
          ) : (
            <p className="text-sm text-stone-600">
              This customer doesn’t exist (or belongs to another shop).
            </p>
          )}
          <Link href="/dashboard" className="mt-4 inline-block text-sm font-semibold text-brand-700 hover:underline">
            ← Back to dashboard
          </Link>
        </main>
      </div>
    );
  }

  return (
    <div className="flex-1">
      {demoMode ? <DemoBanner /> : null}
      <TopBar shopName={shopName ?? undefined} onSignOut={demoMode ? undefined : signOut} />
      <main className="mx-auto w-full max-w-3xl px-4 py-8">
        <Link
          href="/dashboard"
          className="text-sm font-semibold text-brand-700 hover:underline"
        >
          ← Back to dashboard
        </Link>

        {/* Balance header */}
        <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-stone-900">
              {customer.name}
            </h1>
            <p className="mt-1 text-sm text-stone-500">
              {customer.phone ?? "no phone"}
              {customer.note ? ` · ${customer.note}` : ""}
            </p>
          </div>
          <div className="text-right">
            <BalancePill value={balance} />
            <p
              className={`mt-1 text-3xl font-bold tabular-nums ${
                balance > 0
                  ? "text-red-600"
                  : balance < 0
                    ? "text-brand-600"
                    : "text-stone-400"
              }`}
            >
              {money(Math.abs(balance))}
            </p>
          </div>
        </div>

        {/* Record a transaction */}
        <Card className="mt-6 p-5">
          <h2 className="text-base font-bold text-stone-900">
            Record a transaction
          </h2>
          <form onSubmit={addTransaction} className="mt-4 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setKind("credit")}
                className={`rounded-xl border-2 px-4 py-3 text-left transition-colors ${
                  kind === "credit"
                    ? "border-red-400 bg-red-50"
                    : "border-stone-200 bg-white hover:bg-stone-50"
                }`}
              >
                <span className="block text-sm font-bold text-stone-900">
                  + Credit
                </span>
                <span className="block text-xs text-stone-500">
                  bought on tab
                </span>
              </button>
              <button
                type="button"
                onClick={() => setKind("payment")}
                className={`rounded-xl border-2 px-4 py-3 text-left transition-colors ${
                  kind === "payment"
                    ? "border-brand-500 bg-brand-50"
                    : "border-stone-200 bg-white hover:bg-stone-50"
                }`}
              >
                <span className="block text-sm font-bold text-stone-900">
                  − Payment
                </span>
                <span className="block text-xs text-stone-500">
                  paid you back
                </span>
              </button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Amount (₦)"
                required
                inputMode="decimal"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="e.g. 12500"
              />
              <Field
                label="Note (optional)"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={kind === "credit" ? "e.g. 2 bags of rice" : "e.g. paid in cash"}
              />
            </div>
            {formError ? <ErrorNote message={formError} /> : null}
            <Button type="submit" disabled={busy} className="w-full sm:w-auto">
              {busy ? (
                <Spinner label="Recording…" />
              ) : kind === "credit" ? (
                "Add to their tab"
              ) : (
                "Record payment"
              )}
            </Button>
          </form>
        </Card>

        {/* Customer link */}
        <Card className="mt-6 p-5">
          <h2 className="text-base font-bold text-stone-900">
            Their balance link
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
            Send this to {customer.name.split(" ")[0]} — they’ll see only their
            own balance and history, no account needed.
          </p>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
            <code className="min-w-0 flex-1 truncate rounded-xl bg-stone-100 px-3.5 py-2.5 text-xs text-stone-700">
              {link ?? "no link yet"}
            </code>
            <div className="flex shrink-0 gap-2">
              <Button variant="secondary" onClick={copyLink} disabled={!link}>
                {copied ? "Copied!" : "Copy link"}
              </Button>
              <Button variant="danger" onClick={regenerateLink}>
                Regenerate
              </Button>
            </div>
          </div>
        </Card>

        {/* History */}
        <div className="mt-6">
          <h2 className="text-base font-bold text-stone-900">History</h2>
          {transactions.length === 0 ? (
            <Card className="mt-3 p-8 text-center text-sm text-stone-500">
              Nothing recorded yet. Log the first one above — future-you will
              thank present-you.
            </Card>
          ) : (
            <Card className="mt-3 divide-y divide-stone-100">
              {transactions.map((t) => (
                <div
                  key={t.id}
                  className="flex items-center justify-between gap-3 px-4 py-3 text-sm"
                >
                  <span className="min-w-0">
                    <span className="font-semibold text-stone-900">
                      {t.kind === "credit" ? "Credit" : "Payment"}
                    </span>
                    <span className="text-stone-500">
                      {t.note ? ` — ${t.note}` : ""}
                    </span>
                    <span className="mt-0.5 block text-xs text-stone-400">
                      {when(t.created_at)}
                    </span>
                  </span>
                  <span className="flex shrink-0 items-center gap-3">
                    <span
                      className={`font-bold tabular-nums ${
                        t.kind === "credit" ? "text-red-600" : "text-brand-600"
                      }`}
                    >
                      {t.kind === "credit" ? "+" : "−"}
                      {money(t.amount)}
                    </span>
                    <button
                      type="button"
                      onClick={() => deleteTransaction(t)}
                      aria-label="Delete entry"
                      className="rounded-lg px-2 py-1 text-xs text-stone-400 hover:bg-red-50 hover:text-red-600"
                    >
                      delete
                    </button>
                  </span>
                </div>
              ))}
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
