# ShopBook

**The shop book, digitized.** A web app for small shops that keep a paper "shop book" of
customer credit: the shopkeeper logs who owes what in seconds, and every customer can check
their own balance and history from a private link — no account, no app install.

Built for the **AWS Amplify Your Ideas** hackathon (Dec 2026 – Jan 2027) — category
`#daily-life-enhancement`.

## What it does

- **Shopkeeper** signs up (email + password), gets a dashboard: outstanding total,
  per-customer balances, recent activity.
- **Customers** are added with a name and optional phone — no signup for them.
- **Transactions** are one-tap: *Credit* (bought on tab) or *Payment* (paid back), with a note.
- Every customer has a **private balance link** (`/c/<share-token>`). Opening it shows only
  that customer's balance and last 10 entries. The token is an unguessable UUID v4; it can be
  regenerated at any time, which kills the old link.

## Stack

| Layer | Tech |
|---|---|
| Frontend | Next.js 16 (App Router, TypeScript, Tailwind CSS v4) |
| Hosting | AWS Amplify Gen 3 (free Basic plan) |
| Database | Managed PostgreSQL 17 (via Amplify backend), schema in SQL migrations |
| Auth | Better Auth (email + password), run by Amplify |
| Data API | PostgREST-compatible, via `@aws-amplifygen3/backend-client-js` |

## Getting started

**Prerequisites**

- Node.js **22.12+** and npm 10+
- [AWS CLI v2](https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html)
  **2.35.0+**, signed in (`aws configure`)
- Docker or Finch (only for the local backend stack)
- Optional (recommended): the Amplify skill for your coding agent —
  `aws agent-toolkit add-skill --skill-name aws-amplify`

**Run**

```bash
git clone <this repo> && cd shopbook
npm ci
aws amplifygen3 local run        # starts backend (applies migrations) + dev server
```

`local run` prints the dev-server URL and the local backend endpoint
(`local.endpoint` in `amplify.local.json`). Sign-up/sign-in work against the local stack
(its publishable key is `hpk_v1.local`).

**Demo mode (no account, no backend):** build with `NEXT_PUBLIC_DEMO=1` to render the whole
product on fictional sample data — great for walkthroughs and sharing a clickable link:

```bash
NEXT_PUBLIC_DEMO=1 npm run build && npm start
```

Production builds run without the flag and never carry demo data.

## Deploying

`amplify.jsonc` and `migrations/` are committed. `.secrets/` is **never** committed.

```bash
aws amplifygen3 create --name shopbook        # first time only (creates the app)
aws amplifygen3 deploy                        # → preview URL
aws amplifygen3 deploy --env production       # → production URL (ask first; separate empty DB)
```

Every deployment of an app with a backend injects `AMPLIFY_BACKEND_URL` and
`AMPLIFY_BACKEND_PUBLISHABLE_KEY` into the build; `next.config.ts` inlines them into the
browser bundle (both are client-safe: the key only grants the `anon`/user roles, and
row-level security protects the data).

Verify a deployment:

```bash
aws amplifygen3 app get --app shopbook --output json     # Backend.Status == READY
aws amplifygen3 migration list                           # every migration "applied"
curl -sI https://<backend-url>/health                    # 200
```

## How access works (the short version)

- Tables `shops`, `customers`, `transactions` are **owner-only**: each row carries
  `owner_id` (default `auth.uid()`) and every RLS policy compares it against
  `(select auth.uid())`. Grants are for the `authenticated` role only.
- The dashboard reads a `customer_balances` view created with
  `security_invoker = true`, so it is owner-only exactly like the tables.
- The customer balance page makes **one** public call: the `customer_card(token)` RPC
  function (definer, in `public`, called at `/rest/rpc`). It returns only what is meant to
  be public to the holder of the share token — shop name, customer name, balance, last
  activity, last 10 entries. No grant on the tables themselves for `anon`.
- Schema changes are **new migration files** in `migrations/`
  (`aws amplifygen3 local migration create --description "..."`); applied files are never
  edited (checksum-tracked). Keep changes backward-compatible — rollback switches traffic,
  it does not undo migrations.

## Testing the security model

`scripts/check-rls.mjs` signs up two throwaway users, writes a shop/customer/credit as user A,
then verifies: B sees none of A's rows, signed-out `anon` cannot read the balances view, and
`anon` **can** read the customer card with the share token (and gets nothing with a bogus
token). It deletes its own rows; delete the two test users afterwards.

```bash
AMPLIFY_BACKEND_URL=<preview backend url> \
AMPLIFY_BACKEND_PUBLISHABLE_KEY=<preview key> \
CHECK_LOGIN_PASSWORD="$(openssl rand -base64 18)" \
node scripts/check-rls.mjs
```

(Pull the preview values from
`aws amplifygen3 deployment get -e preview --id <id> --output json` → `EnvironmentVariables`.)

Then delete the printed test users:

```bash
aws amplifygen3 backend user delete --env preview --email <email> --yes
```

## Project structure

```
app/
  page.tsx                  landing
  (auth)/login, signup      Better Auth sign-in / sign-up (+ shop row creation)
  dashboard/page.tsx        shopkeeper dashboard (balances, stats, recent activity)
  dashboard/customers/new   add a customer (creates the share token)
  dashboard/customers/[id]  customer detail: record credit/payment, share link, history
  c/[token]/page.tsx        public customer balance page (anon, via customer_card RPC)
components/ui.tsx           design-system primitives (logo, buttons, fields, cards)
lib/
  backend.ts                one client for Data API + auth (browser code only)
  types.ts                  row types (numeric/timestamptz arrive as strings)
  format.ts                 Naira formatting, amount parsing
migrations/                 the whole schema: tables, RLS policies, view, RPC
amplify.jsonc               Amplify Gen 3 app config (committed; source of truth for deploys)
scripts/check-rls.mjs       RLS/security check (see above)
```

## Operating notes

- **Cost:** $0/month on the Amplify Basic plan (no overage billing, no time limit).
- **Backend pause:** an unused backend pauses after 7 days and does not auto-resume —
  hit the app at least weekly (`aws amplifygen3 backend resume` revives it).
- **Region:** chosen at `create` time and fixed afterwards; we use a region with good
  latency to West Africa.
- **Secrets:** none in this repo. The only client-visible value is the publishable key,
  which is designed to be public.
