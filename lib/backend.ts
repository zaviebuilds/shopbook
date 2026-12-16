import { createClient } from "@aws-amplifygen3/backend-client-js";

type Client = ReturnType<typeof createClient>;

let client: Client | undefined;

/**
 * True when this build was inlined with a backend URL + publishable key
 * (i.e. deployed by Amplify, or running under `aws amplifygen3 local run`).
 */
export function backendConfigured(): boolean {
  return Boolean(
    process.env.AMPLIFY_BACKEND_URL &&
      process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY,
  );
}

/**
 * One client for the whole app: Data API (`/rest`) and sign-in (`/auth`).
 * Until a user signs in it acts as `anon`; after sign-in it sends the user's
 * JWT, so the row-level security policies apply per user.
 *
 * Call only from browser code ('use client' effects/handlers) — never while
 * the page renders on the server (the client holds no browser session there).
 */
export function backend(): Client {
  if (!client) {
    const url = process.env.AMPLIFY_BACKEND_URL;
    const key = process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY;
    if (!url || !key) {
      throw new Error(
        "ShopBook is not connected to a backend in this build. Deploy it with Amplify (aws amplifygen3 deploy) and reload.",
      );
    }
    client = createClient(url, key);
  }
  return client;
}
