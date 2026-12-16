const ngn = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 2,
});

/** Format a Naira amount (number or PostgREST numeric string). */
export function money(value: number | string): string {
  const n = toNumber(value);
  return ngn.format(n);
}

export function toNumber(value: number | string | null | undefined): number {
  const n = typeof value === "string" ? Number(value) : (value ?? 0);
  return Number.isFinite(n) ? n : 0;
}

/** "15 Dec, 4:32 pm" */
export function when(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-NG", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

/** Dashboard stats: outstanding, advance, and 30-day credit/payment totals. */
export function computeStats(
  balances: { balance: string }[],
  transactions: { kind: string; amount: string; created_at: string }[],
) {
  const monthAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
  let outstanding = 0;
  let advance = 0;
  for (const b of balances) {
    const v = toNumber(b.balance);
    if (v > 0) outstanding += v;
    else advance += -v;
  }
  let credits30 = 0;
  let payments30 = 0;
  for (const t of transactions) {
    if (new Date(t.created_at).getTime() >= monthAgo) {
      if (t.kind === "credit") credits30 += toNumber(t.amount);
      else payments30 += toNumber(t.amount);
    }
  }
  return { outstanding, advance, credits30, payments30 };
}

/** Parse and validate a user-typed Naira amount. Returns null when invalid. */
export function parseAmount(input: string): number | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  const n = Number(trimmed.replace(/₦/g, "").replace(/,/g, ""));
  if (!Number.isFinite(n) || n <= 0) return null;
  return Math.round(n * 100) / 100;
}
