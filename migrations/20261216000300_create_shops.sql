-- create shops

create table public.shops (
  id         bigint generated always as identity primary key,
  owner_id   text not null default auth.uid() references auth."user"(id) on delete cascade,
  name       text not null,
  created_at timestamptz not null default now()
);

create index shops_owner_idx on public.shops (owner_id);

-- New tables get RLS automatically; state it anyway, so the migration doesn't depend on that default.
alter table public.shops enable row level security;

create policy "shops_select_own" on public.shops for select
  to authenticated using ((select auth.uid()) = owner_id);
create policy "shops_insert_own" on public.shops for insert
  to authenticated with check ((select auth.uid()) = owner_id);
create policy "shops_update_own" on public.shops for update
  to authenticated using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
create policy "shops_delete_own" on public.shops for delete
  to authenticated using ((select auth.uid()) = owner_id);

-- The Data API reaches a table only after a grant; RLS then filters rows.
grant select, insert, update, delete on public.shops to authenticated;
