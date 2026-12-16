"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { backend, backendConfigured } from "@/lib/backend";
import type { CustomerCard } from "@/lib/types";
import { money, toNumber, when } from "@/lib/format";
import { demoCard, demoMode } from "@/lib/demo";
import { Card, DemoBanner, Logo, Spinner } from "@/components/ui";

export default function CustomerCardClient({ token }: { token: string }) {
  const [ready, setReady] = useState(false);
  const [card, setCard] = useState<CustomerCard | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (demoMode) {
        setCard(demoCard);
        setReady(true);
        return;
      }
      if (!backendConfigured()) {
        setFailed(true);
        setReady(true);
        return;
      }
      // Public call: the anon role + the customer_card RPC, keyed by the share token.
      const { data, error } = await backend().rpc("customer_card", { token });
      if (cancelled) return;
      if (error) {
        console.error("customer_card rpc:", error);
        setFailed(true);
      } else {
        setCard((data as CustomerCard | null) ?? null);
        if (!data) setFailed(true);
      }
      setReady(true);
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [token]);

  if (!ready) {
    return (
      <div className="flex flex-1 items-center justify-center px-4">
        <Spinner label="Loading your balance…" />
      </div>
    );
  }

  if (failed || !card) {
    return (
      <div className="flex flex-1 items-center justify-center px-4">
        <Card className="max-w-sm p-8 text-center">
          <Logo className="mx-auto h-10 w-10" />
          <h1 className="mt-4 text-lg font-bold text-stone-900">
            This link is no longer active
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-stone-600">
            Ask the shopkeeper to send you a fresh balance link from their
            ShopBook.
          </p>
        </Card>
      </div>
    );
  }

  const balance = toNumber(card.balance);
  const txs = card.transactions ?? [];

  return (
    <div className="flex-1 px-4 py-10">
      {demoMode ? <DemoBanner /> : null}
      <div className="mx-auto w-full max-w-sm">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Logo className="h-9 w-9" />
              <div className="leading-tight">
                <p className="text-sm font-bold text-stone-900">
                  {card.shop_name}
                </p>
                <p className="text-xs text-stone-500">
                  {card.customer_name}’s balance
                </p>
              </div>
            </div>
            {balance > 0 ? (
              <span className="rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700">
                you owe
              </span>
            ) : balance < 0 ? (
              <span className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700">
                advance
              </span>
            ) : (
              <span className="rounded-full bg-stone-100 px-2.5 py-1 text-xs font-semibold text-stone-500">
                settled
              </span>
            )}
          </div>

          <p
            className={`mt-5 text-4xl font-bold tabular-nums tracking-tight ${
              balance > 0 ? "text-red-600" : balance < 0 ? "text-brand-600" : "text-stone-400"
            }`}
          >
            {money(Math.abs(balance))}
          </p>

          {txs.length > 0 ? (
            <div className="mt-6 space-y-2.5 border-t border-stone-100 pt-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-stone-400">
                Recent entries
              </p>
              {txs.map((t, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between gap-3 text-sm"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-stone-600">
                      {t.note || (t.kind === "credit" ? "On tab" : "Payment")}
                    </span>
                    <span className="text-xs text-stone-400">
                      {when(t.created_at)}
                    </span>
                  </span>
                  <span
                    className={`shrink-0 font-semibold tabular-nums ${
                      t.kind === "credit" ? "text-red-600" : "text-brand-600"
                    }`}
                  >
                    {t.kind === "credit" ? "+" : "−"}
                    {money(t.amount)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-6 border-t border-stone-100 pt-4 text-sm text-stone-500">
              No entries yet — your first tab will show up here.
            </p>
          )}

          {card.last_activity ? (
            <p className="mt-5 text-xs text-stone-400">
              Last updated {when(card.last_activity)}
            </p>
          ) : null}
        </Card>

        <p className="mt-4 text-center text-xs text-stone-400">
          Shared securely by {card.shop_name} via{" "}
          <Link href="/" className="font-semibold text-brand-700 hover:underline">
            ShopBook
          </Link>
          . Questions about your balance? Ask the shopkeeper directly.
        </p>
      </div>
    </div>
  );
}
