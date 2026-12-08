-- Use a disposable Supabase project. This table contains fictional public data only.
create table if not exists public.odk_demo_tickets (
  team text primary key,
  "open" integer not null check ("open" >= 0)
);
alter table public.odk_demo_tickets enable row level security;
revoke all on public.odk_demo_tickets from anon, authenticated;
grant select on public.odk_demo_tickets to anon, authenticated;
drop policy if exists "Read public fictional ticket fixture" on public.odk_demo_tickets;
create policy "Read public fictional ticket fixture"
  on public.odk_demo_tickets for select to anon, authenticated using (true);
insert into public.odk_demo_tickets (team, "open")
values ('Operations',18), ('Shipping',12), ('Billing',7)
on conflict (team) do update set "open" = excluded."open";
