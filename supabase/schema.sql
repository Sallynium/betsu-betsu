-- ============================================================
-- QuickSplit — Run this entire file in the Supabase SQL editor
-- ============================================================

-- 1. Tables
create table if not exists members (
  id   int primary key,   -- 1–7, fixed
  name text not null      -- editable display name
);

create table if not exists bills (
  id         uuid primary key default gen_random_uuid(),
  title      text not null,
  total      numeric(10,2) not null check (total > 0),
  payer_id   int not null references members(id),
  created_at timestamptz not null default now()
);

create table if not exists bill_splits (
  id        uuid primary key default gen_random_uuid(),
  bill_id   uuid not null references bills(id) on delete cascade,
  member_id int  not null references members(id),
  amount    numeric(10,2) not null check (amount >= 0)
);

-- 2. Seed 7 fixed members (safe to re-run)
insert into members (id, name) values
  (1, 'A'), (2, 'B'), (3, 'C'), (4, 'D'),
  (5, 'E'), (6, 'F'), (7, 'G')
on conflict (id) do nothing;

-- 3. Enable Realtime on all three tables
alter publication supabase_realtime add table members;
alter publication supabase_realtime add table bills;
alter publication supabase_realtime add table bill_splits;
