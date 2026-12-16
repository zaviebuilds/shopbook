import type { Customer, CustomerBalance, CustomerCard, Transaction } from "./types";

/**
 * Demo mode: `NEXT_PUBLIC_DEMO=1` at build time.
 * Renders the whole product with fictional sample data and no backend,
 * so anyone can click through it (README documents how to run it).
 * Off by default; production builds never carry demo data.
 */
export const demoMode = process.env.NEXT_PUBLIC_DEMO === "1";

export const demoShopName = "Mama Nkechi’s Store";

// All names, numbers and transactions below are fictional.
export const demoCustomers: CustomerBalance[] = [
  {
    id: 101,
    shop_id: 1,
    owner_id: "demo",
    name: "Chinedu Okafor",
    phone: "0803 214 8890",
    share_token: "demo-chinedu",
    created_at: "2026-11-20T09:00:00.000Z",
    balance: "7500",
  },
  {
    id: 102,
    shop_id: 1,
    owner_id: "demo",
    name: "Amina Bello",
    phone: "0812 004 5567",
    share_token: "demo-amina",
    created_at: "2026-11-22T10:30:00.000Z",
    balance: "-3000",
  },
  {
    id: 103,
    shop_id: 1,
    owner_id: "demo",
    name: "Tunde Adeyemi",
    phone: null,
    share_token: "demo-tunde",
    created_at: "2026-11-25T15:45:00.000Z",
    balance: "0",
  },
  {
    id: 104,
    shop_id: 1,
    owner_id: "demo",
    name: "Mrs. Eze",
    phone: "0809 771 3345",
    share_token: "demo-eze",
    created_at: "2026-12-01T08:10:00.000Z",
    balance: "45000",
  },
];

export const demoTransactions: Transaction[] = [
  {
    id: 901,
    customer_id: 104,
    shop_id: 1,
    owner_id: "demo",
    kind: "credit",
    amount: "35000",
    note: "3 cement bags, rods & sharp sand",
    created_at: "2026-12-15T15:40:00.000Z",
  },
  {
    id: 902,
    customer_id: 101,
    shop_id: 1,
    owner_id: "demo",
    kind: "payment",
    amount: "5000",
    note: "paid at the counter",
    created_at: "2026-12-15T14:05:00.000Z",
  },
  {
    id: 903,
    customer_id: 101,
    shop_id: 1,
    owner_id: "demo",
    kind: "credit",
    amount: "12500",
    note: "2 bags of rice, 1 oil",
    created_at: "2026-12-14T18:22:00.000Z",
  },
  {
    id: 904,
    customer_id: 104,
    shop_id: 1,
    owner_id: "demo",
    kind: "payment",
    amount: "10000",
    note: "part payment",
    created_at: "2026-12-13T11:20:00.000Z",
  },
  {
    id: 905,
    customer_id: 102,
    shop_id: 1,
    owner_id: "demo",
    kind: "payment",
    amount: "3000",
    note: "topped up her account",
    created_at: "2026-12-13T10:12:00.000Z",
  },
  {
    id: 906,
    customer_id: 104,
    shop_id: 1,
    owner_id: "demo",
    kind: "credit",
    amount: "20000",
    note: "tiles for the new room",
    created_at: "2026-12-12T16:48:00.000Z",
  },
  {
    id: 907,
    customer_id: 103,
    shop_id: 1,
    owner_id: "demo",
    kind: "payment",
    amount: "8500",
    note: "settled last week’s tab",
    created_at: "2026-12-11T09:30:00.000Z",
  },
  {
    id: 908,
    customer_id: 103,
    shop_id: 1,
    owner_id: "demo",
    kind: "credit",
    amount: "8500",
    note: "provisions for the week",
    created_at: "2026-12-09T08:45:00.000Z",
  },
];

const demoCustomerRows: Customer[] = demoCustomers.map((b) => ({
  id: b.id,
  shop_id: b.shop_id,
  owner_id: b.owner_id,
  name: b.name,
  phone: b.phone,
  note: null,
  share_token: b.share_token,
  created_at: b.created_at,
}));

export function demoCustomerFor(id: number): {
  customer: Customer;
  transactions: Transaction[];
} {
  const customer =
    demoCustomerRows.find((c) => c.id === id) ?? demoCustomerRows[0];
  const transactions = demoTransactions.filter(
    (t) => t.customer_id === customer.id,
  );
  return { customer, transactions };
}

export const demoCard: CustomerCard = {
  customer_name: "Chinedu Okafor",
  shop_name: demoShopName,
  balance: "7500",
  last_activity: "2026-12-15T14:05:00.000Z",
  transactions: [
    {
      kind: "payment",
      amount: "5000",
      note: "paid at the counter",
      created_at: "2026-12-15T14:05:00.000Z",
    },
    {
      kind: "credit",
      amount: "12500",
      note: "2 bags of rice, 1 oil",
      created_at: "2026-12-14T18:22:00.000Z",
    },
  ],
};
