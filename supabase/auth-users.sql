-- The auth users table — the durable record for every Quadly account.
-- Passwords are NEVER stored here in plaintext: the salt + scrypt hash
-- come straight from the auth backend (backend/src/routes/auth.js).

create table if not exists public.app_users (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  password_salt text not null,
  password_hash text not null,
  name text default '',
  college text default '',
  onboarded boolean not null default false,
  created_at timestamptz not null default now(),
  last_login_at timestamptz
);

alter table public.app_users enable row level security;

create index if not exists app_users_email_idx on public.app_users (email);
create index if not exists app_users_created_idx on public.app_users (created_at);
