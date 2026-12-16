-- create transactions

create table public.transactions (
  id          bigint generated always as identity primary key,
  customer_id bigint not null references public.customers(id) on delete cascade,
  shop_id     bigint not null references public.shops(id) on delete cascade,
  owner_id    text not null default auth.uid() references auth."user"(id) on delete cascade,
  kind        text not null check (kind in ('credit', 'payment')),
  amount      numeric(12, 2) not null check (amount > 0),
  note        text,
  created_at  timestamptz not null default now()
);

-- Most-read orderings: a customer's history (newest first) and a shop's feed.
create index transactions_customer_idx on public.transactions (customer_id, created_at desc);
create index transactions_shop_idx on public.transactions (shop_id, created_at desc);
create index transactions_owner_idx on public.transactions (owner_id);

alter table public.transactions enable row level security;

create policy "transactions_select_own" on public.transactions for select
  to authenticated using ((select auth.uid()) = owner_id);
create policy "transactions_insert_own" on public.transactions for insert
  to authenticated with check ((select auth.uid()) = owner_id);
create policy "transactions_update_own" on public.transactions for update
  to authenticated using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
create policy "transactions_delete_own" on public.transactions for delete
  to authenticated using ((select auth.uid()) = owner_id);

grant select, insert, update, delete on public.transactions to authenticated;
