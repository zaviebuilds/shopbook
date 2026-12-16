/**
 * Row types for the Data API. PostgREST returns `numeric` and `timestamptz`
 * as strings, so amounts and balances are strings until formatted.
 */

export type Shop = {
  id: number;
  owner_id: string;
  name: string;
  created_at: string;
};

export type Customer = {
  id: number;
  shop_id: number;
  owner_id: string;
  name: string;
  phone: string | null;
  note: string | null;
  share_token: string | null;
  created_at: string;
};

/** Row of the `customer_balances` security-invoker view. */
export type CustomerBalance = {
  id: number;
  shop_id: number;
  owner_id: string;
  name: string;
  phone: string | null;
  share_token: string | null;
  created_at: string;
  balance: string;
};

export type TransactionKind = "credit" | "payment";

export type Transaction = {
  id: number;
  customer_id: number;
  shop_id: number;
  owner_id: string;
  kind: TransactionKind;
  amount: string;
  note: string | null;
  created_at: string;
};

/** Shape returned by the public `customer_card(token)` RPC (anon-accessible). */
export type CustomerCard = {
  customer_name: string;
  shop_name: string;
  balance: string;
  last_activity: string | null;
  transactions:
    | {
        kind: TransactionKind;
        amount: string;
        note: string | null;
        created_at: string;
      }[]
    | null;
};
