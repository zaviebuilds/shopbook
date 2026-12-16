-- customer balances view + public customer_card RPC

-- Balances for the shopkeeper's own customers. security_invoker makes the view
-- apply the caller's policies on the base tables, so it is owner-only just like
-- `customers` itself (no anon grant).
create view public.customer_balances with (security_invoker = true) as
  select
    c.id,
    c.shop_id,
    c.owner_id,
    c.name,
    c.phone,
    c.share_token,
    c.created_at,
    coalesce(
      (select sum(case when t.kind = 'credit' then t.amount else -t.amount end)
       from public.transactions t
       where t.customer_id = c.id),
      0
    ) as balance
  from public.customers c;

grant select on public.customer_balances to authenticated;

-- The customer's public balance page. The customers/transactions tables stay
-- owner-only; this definer function returns only what is meant to be public to
-- whoever holds the unguessable share token (capability URL, like a shared doc
-- link), reached via /rest/rpc with the anon role:
--   backend.rpc('customer_card', { token })
create function public.customer_card(token text)
returns table (
  customer_name text,
  shop_name     text,
  balance       numeric,
  last_activity timestamptz,
  transactions  jsonb
)
language sql stable security definer set search_path = ''
as $$
  select
    c.name,
    s.name,
    coalesce(
      (select sum(case when t.kind = 'credit' then t.amount else -t.amount end)
       from public.transactions t
       where t.customer_id = c.id),
      0
    ),
    (select max(t.created_at)
     from public.transactions t
     where t.customer_id = c.id),
    (select coalesce(jsonb_agg(row_to_json(x) order by x.created_at desc), '[]'::jsonb)
     from (
       select t.kind, t.amount, t.note, t.created_at
       from public.transactions t
       where t.customer_id = c.id
       order by t.created_at desc
       limit 10
     ) x)
  from public.customers c
  join public.shops s on s.id = c.shop_id
  where c.share_token = token;
$$;

revoke execute on function public.customer_card(text) from public, anon;
grant execute on function public.customer_card(text) to anon, authenticated;
