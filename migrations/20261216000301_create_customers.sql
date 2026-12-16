-- create customers

create table public.customers (
  id          bigint generated always as identity primary key,
  shop_id     bigint not null references public.shops(id) on delete cascade,
  owner_id    text not null default auth.uid() references auth."user"(id) on delete cascade,
  name        text not null,
  phone       text,
  note        text,
  -- Share capability for the customer's public balance page (/c/<token>).
  -- Unguessable UUID v4; the table itself stays owner-only.
  share_token text unique,
  created_at  timestamptz not null default now()
);

create index customers_shop_idx on public.customers (shop_id);
create index customers_owner_idx on public.customers (owner_id);

alter table public.customers enable row level security;

create policy "customers_select_own" on public.customers for select
  to authenticated using ((select auth.uid()) = owner_id);
create policy "customers_insert_own" on public.customers for insert
  to authenticated with check ((select auth.uid()) = owner_id);
create policy "customers_update_own" on public.customers for update
  to authenticated using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
create policy "customers_delete_own" on public.customers for delete
  to authenticated using ((select auth.uid()) = owner_id);

grant select, insert, update, delete on public.customers to authenticated;
