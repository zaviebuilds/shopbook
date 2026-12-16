import type { ComponentProps } from "react";
import Link from "next/link";

/* ---------------------------------- Logo ---------------------------------- */

export function Logo({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect x="4" y="6" width="40" height="36" rx="8" fill="#0a6b4a" />
      <path
        d="M24 14c-3.5-2.2-8-2.6-12-1.4v18.8c4-1.2 8.5-.8 12 1.4 3.5-2.2 8-2.6 12-1.4V12.6c-4-1.2-8.5-.8-12 1.4Z"
        fill="#faf8f4"
      />
      <path d="M24 14v18.8" stroke="#0a6b4a" strokeWidth="2" strokeLinecap="round" />
      <text
        x="14.5"
        y="27.5"
        fontSize="11"
        fontWeight="700"
        fill="#0a6b4a"
        fontFamily="Georgia, serif"
      >
        ₦
      </text>
    </svg>
  );
}

export function Wordmark({ light = false }: { light?: boolean }) {
  return (
    <span
      className={`text-lg font-bold tracking-tight ${
        light ? "text-white" : "text-stone-900"
      }`}
    >
      Shop<span className={light ? "text-gold-400" : "text-brand-600"}>Book</span>
    </span>
  );
}

/* --------------------------------- Buttons -------------------------------- */

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

const buttonStyles: Record<ButtonVariant, string> = {
  primary:
    "bg-brand-600 text-white hover:bg-brand-700 active:bg-brand-800 shadow-sm disabled:bg-stone-300",
  secondary:
    "bg-white text-stone-800 border border-stone-300 hover:bg-stone-50 active:bg-stone-100 disabled:opacity-50",
  ghost: "text-brand-700 hover:bg-brand-50 active:bg-brand-100 disabled:opacity-50",
  danger:
    "bg-white text-red-700 border border-red-200 hover:bg-red-50 active:bg-red-100 disabled:opacity-50",
};

export function Button({
  variant = "primary",
  className = "",
  ...props
}: ComponentProps<"button"> & { variant?: ButtonVariant }) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${buttonStyles[variant]} ${className}`}
      {...props}
    />
  );
}

/* ---------------------------------- Forms --------------------------------- */

export function Field({
  label,
  hint,
  ...props
}: ComponentProps<"input"> & { label: string; hint?: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-stone-700">
        {label}
      </span>
      <input
        className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
        {...props}
      />
      {hint ? (
        <span className="mt-1 block text-xs text-stone-500">{hint}</span>
      ) : null}
    </label>
  );
}

export function TextArea({
  label,
  ...props
}: ComponentProps<"textarea"> & { label: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-stone-700">
        {label}
      </span>
      <textarea
        className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
        rows={3}
        {...props}
      />
    </label>
  );
}

/* --------------------------------- Feedback -------------------------------- */

export function ErrorNote({ message }: { message: string }) {
  return (
    <p
      role="alert"
      className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
    >
      {message}
    </p>
  );
}

export function Spinner({ label }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-2 text-sm text-stone-500">
      <svg
        className="h-4 w-4 animate-spin text-brand-600"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <circle
          className="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="4"
        />
        <path
          className="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
        />
      </svg>
      {label}
    </span>
  );
}

/* ---------------------------------- Cards ---------------------------------- */

export function Card({
  className = "",
  ...props
}: ComponentProps<"div">) {
  return (
    <div
      className={`rounded-2xl border border-stone-200 bg-white shadow-sm ${className}`}
      {...props}
    />
  );
}

export function BalancePill({ value }: { value: number }) {
  if (value > 0) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700">
        <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
        owes you
      </span>
    );
  }
  if (value < 0) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700">
        <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
        in advance
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-stone-100 px-2.5 py-1 text-xs font-semibold text-stone-500">
      <span className="h-1.5 w-1.5 rounded-full bg-stone-400" />
      settled
    </span>
  );
}

/* --------------------------------- Top bar --------------------------------- */

export function DemoBanner() {
  return (
    <div className="border-b border-gold-400/40 bg-gold-100 px-4 py-2 text-center text-xs font-medium text-stone-700">
      Demo mode — you’re viewing fictional sample data. Sign-in and your own
      shop book activate after deployment.
    </div>
  );
}

export function TopBar({
  shopName,
  onSignOut,
}: {
  shopName?: string;
  onSignOut?: () => void;
}) {
  return (
    <header className="border-b border-stone-200 bg-white/80 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link href="/dashboard" className="flex items-center gap-2.5">
          <Logo className="h-8 w-8" />
          <span className="flex flex-col leading-tight">
            <Wordmark />
            {shopName ? (
              <span className="text-xs text-stone-500">{shopName}</span>
            ) : null}
          </span>
        </Link>
        {onSignOut ? (
          <Button variant="ghost" onClick={onSignOut}>
            Sign out
          </Button>
        ) : null}
      </div>
    </header>
  );
}
