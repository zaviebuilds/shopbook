/**
 * ShopBook RLS / security check.
 *
 * Signs up two throwaway users (A, B), writes a shop + customer + credit as A,
 * then verifies the security model end-to-end through the Data API:
 *   1. B (authenticated) sees none of A's customers
 *   2. A's customer_balances view shows exactly A's rows, with the right balance
 *   3. anon (signed out) CANNOT read the customer_balances view
 *   4. anon CAN read the customer card with the share token — and only that customer
 *   5. anon with a bogus token gets nothing
 *
 * Run against the LOCAL stack or a PREVIEW deployment, never production.
 * It deletes its own rows; the two test users must be deleted afterwards
 * (emails are printed) via:
 *   aws amplifygen3 backend user delete --env <env> --email <email> --yes
 *
 * Usage:
 *   AMPLIFY_BACKEND_URL=... AMPLIFY_BACKEND_PUBLISHABLE_KEY=hpk_v1.local \
 *   CHECK_LOGIN_PASSWORD="$(openssl rand -base64 18)" node scripts/check-rls.mjs
 */
import { createClientFromEnv } from "@aws-amplifygen3/backend-client-js";

const password = process.env.CHECK_LOGIN_PASSWORD;
if (!password) {
  console.error("Set CHECK_LOGIN_PASSWORD (a throwaway test password).");
  process.exit(1);
}

async function user(tag) {
  const client = createClientFromEnv(); // in Node each client is its own session
  const email = `check-${tag}-${Date.now()}@example.com`;
  console.log("test user:", email); // remember it: delete it afterwards
  for (const r of [
    await client.auth.signUp.email({ email, password, name: tag }),
    await client.auth.signIn.email({ email, password }),
  ]) {
    if (r.error) throw new Error(`${tag} auth: ${r.error.code} ${r.error.message}`);
  }
  return client;
}

const a = await user("a");
const b = await user("b");
const anon = createClientFromEnv(); // signed-out client

const token = crypto.randomUUID();
let custId = null;
let shopId = null;

try {
  const shop = await a
    .from("shops")
    .insert({ name: "Check Shop A" })
    .select();
  if (shop.error || !shop.data?.[0])
    throw new Error(`shop insert: ${shop.error?.code} ${shop.error?.message}`);
  shopId = shop.data[0].id;

  const cust = await a
    .from("customers")
    .insert({ shop_id: shopId, name: "Check Customer", share_token: token })
    .select();
  if (cust.error || !cust.data?.[0])
    throw new Error(`customer insert: ${cust.error?.code} ${cust.error?.message}`);
  custId = cust.data[0].id;

  const tx = await a
    .from("transactions")
    .insert({ customer_id: custId, shop_id: shopId, kind: "credit", amount: 12500 })
    .select();
  if (tx.error || !tx.data?.[0])
    throw new Error(`tx insert: ${tx.error?.code} ${tx.error?.message}`);
  const txId = tx.data[0].id;

  // 1. B must not see A's customer
  const bRead = await b.from("customers").select("*").eq("id", custId);
  const bSees = (bRead.data ?? []).length;

  // 2. A's balances view: exactly one row, balance 12500
  const aBal = await a.from("customer_balances").select("*");
  const aRows = aBal.data ?? [];
  const aOk = aRows.length === 1 && Number(aRows[0].balance) === 12500;

  // 3. anon must be refused on the balances view (no grant → error, not [])
  const anonBal = await anon.from("customer_balances").select("*");
  const anonRefused = Boolean(anonBal.error);

  // 4. anon CAN read the card via the share token
  const cardRes = await anon.rpc("customer_card", { token });
  const cardRows = Array.isArray(cardRes.data)
    ? cardRes.data
    : cardRes.data
      ? [cardRes.data]
      : [];
  const card = cardRows[0];
  const cardOk =
    !cardRes.error &&
    card?.customer_name === "Check Customer" &&
    Number(card?.balance) === 12500 &&
    Array.isArray(card?.transactions) &&
    card.transactions.length === 1;

  // 5. bogus token → no rows
  const badRes = await anon.rpc("customer_card", { token: crypto.randomUUID() });
  const badRows = Array.isArray(badRes.data)
    ? badRes.data
    : badRes.data
      ? [badRes.data]
      : [];
  const badOk = !badRes.error && badRows.length === 0;

  const results = {
    "b sees none of a's customers": bSees === 0,
    "a sees own balance 12500": aOk,
    "anon refused on balances view": anonRefused,
    "anon reads card via share token": cardOk,
    "bogus token yields nothing": badOk,
  };
  for (const [name, ok] of Object.entries(results)) {
    console.log(`${ok ? "PASS" : "FAIL"}  ${name}`);
  }
  if (cardRes.error) console.error("card rpc error:", cardRes.error);
  if (anonBal.error) console.error("anon balances error (expected):", anonBal.error.code);

  // clean up the rows we created (by key — never unscoped deletes)
  await a.from("transactions").delete().eq("id", txId);
  await a.from("customers").delete().eq("id", custId);
  await a.from("shops").delete().eq("id", shopId);

  const allOk = Object.values(results).every(Boolean);
  console.log(allOk ? "\nOK — security model verified" : "\nFAIL — see above");
  process.exitCode = allOk ? 0 : 1;
} finally {
  // best-effort cleanup even on a throw mid-check
  if (custId) await a.from("customers").delete().eq("id", custId);
  if (shopId) await a.from("shops").delete().eq("id", shopId);
}
