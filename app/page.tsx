import Link from "next/link";
import { Logo, Wordmark } from "@/components/ui";
import { demoMode } from "@/lib/demo";

const steps = [
  {
    n: "1",
    title: "Add the customer",
    body: "A name and a phone number is enough. That is the whole entry — no account for them to create.",
  },
  {
    n: "2",
    title: "Log it in one tap",
    body: "“Bought two bags of rice on tab” is a credit. “Paid half” is a payment. The balance updates itself.",
  },
  {
    n: "3",
    title: "Share the balance link",
    body: "Send the customer a private link. They see their own balance and history — nothing else, ever.",
  },
];

const pains = [
  {
    title: "Balance arguments, settled",
    body: "“I already paid you last month.” The history speaks for you — every entry, dated, on both phones.",
  },
  {
    title: "No more lost pages",
    body: "The paper book lives in the shop. Rain, fire, and fidgety hands are not your backup plan.",
  },
  {
    title: "Trust you can show",
    body: "Customers check their own balance without asking. Less arguing at the counter, more loyalty at the till.",
  },
];

export default function Home() {
  return (
    <div className="flex-1">
      {/* Nav */}
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-5">
        <span className="flex items-center gap-2.5">
          <Logo className="h-9 w-9" />
          <Wordmark />
        </span>
        <nav className="flex items-center gap-2">
          <Link
            href="/login"
            className="rounded-xl px-4 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-100"
          >
            Sign in
          </Link>
          <Link
            href="/signup"
            className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
          >
            Get started
          </Link>
        </nav>
      </header>

      {/* Hero */}
      <section className="mx-auto grid w-full max-w-5xl items-center gap-10 px-4 pb-16 pt-8 md:grid-cols-[1.1fr_0.9fr] md:pt-14">
        <div>
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
            <span className="h-1.5 w-1.5 rounded-full bg-gold-500" />
            For small shops that keep a shop book
          </p>
          <h1 className="text-4xl font-bold leading-tight tracking-tight text-stone-900 sm:text-5xl">
            Your shop book,
            <br />
            finally <span className="text-brand-600">off the paper.</span>
          </h1>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-stone-600">
            Track who owes you what — and let every customer check their own
            balance from a private link. Set up in two minutes, free to start.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            {demoMode ? (
              <Link
                href="/dashboard"
                className="rounded-xl bg-brand-600 px-6 py-3 text-base font-semibold text-white shadow-sm hover:bg-brand-700"
              >
                Try the live demo →
              </Link>
            ) : (
              <Link
                href="/signup"
                className="rounded-xl bg-brand-600 px-6 py-3 text-base font-semibold text-white shadow-sm hover:bg-brand-700"
              >
                Create your shop book — free
              </Link>
            )}
            <a
              href="#how"
              className="rounded-xl px-5 py-3 text-base font-semibold text-stone-700 hover:bg-stone-100"
            >
              See how it works
            </a>
          </div>
          <p className="mt-4 text-sm text-stone-500">
            No card needed · Built on AWS Amplify · Your data stays yours
          </p>
        </div>

        {/* Sample balance card (pure markup, mirrors the real customer page) */}
        <div className="relative mx-auto w-full max-w-sm">
          <div className="absolute -inset-4 -rotate-2 rounded-3xl bg-brand-100/70" />
          <div className="relative rotate-1 rounded-2xl border border-stone-200 bg-white p-6 shadow-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Logo className="h-8 w-8" />
                <div className="leading-tight">
                  <p className="text-sm font-bold text-stone-900">Mama Nkechi’s Store</p>
                  <p className="text-xs text-stone-500">your balance</p>
                </div>
              </div>
              <span className="rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700">
                owes
              </span>
            </div>
            <p className="mt-5 text-4xl font-bold tracking-tight text-stone-900">
              ₦12,500
            </p>
            <div className="mt-5 space-y-2.5 border-t border-stone-100 pt-4">
              {[
                { label: "2 bags of rice, 1 oil", amt: "₦12,500", sign: "+" },
                { label: "Paid at the counter", amt: "₦5,000", sign: "−" },
              ].map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between text-sm"
                >
                  <span className="text-stone-600">{row.label}</span>
                  <span
                    className={`font-semibold ${
                      row.sign === "+" ? "text-red-600" : "text-brand-600"
                    }`}
                  >
                    {row.sign}
                    {row.amt}
                  </span>
                </div>
              ))}
            </div>
            <p className="mt-5 text-center text-xs text-stone-400">
              Shared securely via ShopBook
            </p>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="bg-white py-16">
        <div className="mx-auto max-w-5xl px-4">
          <h2 className="text-center text-3xl font-bold tracking-tight text-stone-900">
            How it works
          </h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {steps.map((s) => (
              <div
                key={s.n}
                className="rounded-2xl border border-stone-200 bg-cream p-6"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-600 text-sm font-bold text-white">
                  {s.n}
                </span>
                <h3 className="mt-4 text-lg font-semibold text-stone-900">
                  {s.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">
                  {s.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why */}
      <section className="py-16">
        <div className="mx-auto max-w-5xl px-4">
          <h2 className="text-center text-3xl font-bold tracking-tight text-stone-900">
            Built for the real counter
          </h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {pains.map((p) => (
              <div key={p.title} className="rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-stone-900">{p.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">
                  {p.body}
                </p>
              </div>
            ))}
          </div>
          <div className="mt-12 text-center">
            <Link
              href="/signup"
              className="inline-block rounded-xl bg-brand-600 px-8 py-3.5 text-base font-semibold text-white shadow-sm hover:bg-brand-700"
            >
              Start your shop book
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-stone-200 bg-white py-8">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 px-4 text-sm text-stone-500 sm:flex-row">
          <span className="flex items-center gap-2">
            <Logo className="h-5 w-5" />
            ShopBook
          </span>
          <span>
            Built with AWS Amplify · Amplify Your Ideas Hackathon, Dec 2026
          </span>
        </div>
      </footer>
    </div>
  );
}
