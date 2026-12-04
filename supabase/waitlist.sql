-- Waitlist table (pre-launch). Paste in Supabase → SQL Editor → Run.
-- RLS is ON with no policies: the public can never read it; only the
-- server (service key) writes and reads.

create table if not exists public.waitlist (
  id uuid primary key default gen_random_uuid(),
  join_number bigint generated always as identity,
  name text default '',
  email text unique not null,
  college text default '',
  grad_year int default 0,
  branch text default 'Other',
  interest text default '',
  referral_code text unique not null,
  referred_by text default '',
  referrals int default 0,
  created_at timestamptz not null default now()
);

alter table public.waitlist enable row level security;

create index if not exists waitlist_ref_code_idx on public.waitlist (referral_code);
create index if not exists waitlist_referred_by_idx on public.waitlist (referred_by);
