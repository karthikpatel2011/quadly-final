# Deploying the waitlist FREE — Vercel + Supabase (no card, no VPS)

Pre-launch, the only live surfaces are the landing/form page and the waitlist
API. That fits Vercel's free tier (static site + serverless functions) with
the waitlist table in the Supabase project you already have. Total cost: ₹0.

> The VPS path (DEPLOY.md) is for later — when the full platform with the
> file-backed engine goes live. Pre-launch, nothing needs a VPS.

## Step 1 — create the table in Supabase (2 minutes)

1. Open the Supabase project → **SQL Editor**.
2. Paste the contents of `supabase/waitlist.sql` → **Run**.
   (Creates the `waitlist` table with RLS locked — only the server can touch it.)

## Step 2 — copy two keys

Supabase → **Settings → API**:
- **Project URL** → this is `SUPABASE_URL`
- **service_role key** (keep it secret) → this is `SUPABASE_SECRET_KEY`

## Step 3 — deploy on Vercel (5 minutes)

1. Push this repo to GitHub (already pushed).
2. Vercel → **Add New → Project** → import `quadly-final`.
3. Vercel auto-reads `vercel.json` (build + SPA fallback + API routes).
4. **Environment Variables** (Production):
   - `SUPABASE_URL`
   - `SUPABASE_SECRET_KEY`
   - `WAITLIST_ONLY` = `true`
   - `WAITLIST_ADMIN_PASSWORD` = a strong generated value
5. **Deploy**.

## Step 4 — the domain

Vercel → Project → **Settings → Domains** → add `quadly.in` → point the DNS:
- A record `@` → `76.76.21.21` (Vercel), or follow their instructions.
HTTPS is automatic.

## Step 5 — verify before announcing

```
https://quadly.in/api/health              → {"status":"ok","waitlistOnly":true}
https://quadly.in/api/waitlist/count      → {"count":N}
https://quadly.in/api/auth/login (POST)   → 404
https://quadly.in/                        → the landing, Join waitlist buttons
https://quadly.in/join                    → the waitlist hero + form
```

Join with a real email → success + confetti + invite link → open the invite
→ join again → the referrer's count bumps. Then `/quadly-admin` → admin
password → entries + CSV.

## Every update

`git push` → Vercel redeploys automatically. No servers to touch.

## Keep Supabase awake

The free tier pauses a project after **7 days of inactivity**. A waitlist
with organic traffic never sleeps — but before launch week, add a keep-alive:
[cron-job.org](https://cron-job.org) (free) → GET
`https://quadly.in/api/waitlist/count` every 2 days. Or hit it yourself.

## What runs where

| Piece | Runs on | Cost |
| --- | --- | --- |
| Landing + form page (static build) | Vercel | free |
| Waitlist API (join, count, admin, CSV) | Vercel serverless functions (`/api`) | free |
| Waitlist data | Supabase Postgres | free |
| The full platform (behind the flag) | stays on disk, deployed later via DEPLOY.md | later |
