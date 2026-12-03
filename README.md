# Quadly

A web app split into two completely independent applications:

| App      | Stack                                        | Folder     | Dev URL                  |
| -------- | -------------------------------------------- | ---------- | ------------------------ |
| Frontend | React 19 (JavaScript, no TypeScript) + Vite  | `frontend/`| http://localhost:5173    |
| Backend  | Node.js ≥ 20 + Express 5 (JavaScript, ESM)   | `backend/` | http://localhost:4000    |

The two apps never share code or configs — they only talk over HTTP. The frontend calls `/api/...` and the Vite dev proxy forwards those to the backend on port 4000. Health check: `GET /api/health`.

## Run it

```bash
# terminal 1 — backend
cd backend && npm install && npm run dev

# terminal 2 — frontend
cd frontend && npm install && npm run dev
```

## Docs

- `AGENTS.md` — operating rules + tech stack contract. Read first (humans and agents).
- `DESIGN.md` — design tokens and UI rules for the frontend.

## Pre-launch: WAITLIST_ONLY mode

Quadly is pre-launch. **The only public surface is the waitlist** — one switch in `backend/.env` controls it:

```bash
WAITLIST_ONLY=true    # default (even if missing): locked to the waitlist
WAITLIST_ADMIN_PASSWORD=<see backend/.env>   # unlocks the secret admin page
```

While it is `true`:

- The frontend boots from `/api/health`, sees `waitlistOnly: true`, and renders **only** the waitlist page — every URL, deep links included, shows it. No login, signup, or "get started" control exists anywhere.
- The backend mounts **only** `/api/health` and `/api/waitlist/*`; every other `/api` route (auth, onboarding, dashboard, …) answers **404**.
- The waitlist: hero ("Resume is dead. Show your proof."), three feature cards, a validated form (name, email, college, graduation year, branch, interest), a live signup count, duplicate-email rejection, a honeypot + per-IP rate limit, and a referral system — the success screen gives each member `/?ref=CODE` and every signup through a link moves the referrer up the list (entries live in `backend/data/waitlist.json`, one file per the storage pattern; the Supabase migration moves this table later).
- **Admin:** open `/quadly-admin` and unlock with `WAITLIST_ADMIN_PASSWORD` to see every entry and export a CSV.

To bring the full platform back, set `WAITLIST_ONLY=false` in `backend/.env` and restart the backend — the frontend follows on next load. Nothing was deleted: the old app, routes, and pages are all still on disk behind the gate.

## Landing page toolkit (`frontend/`)

- QA one section at a time: run `npm run dev`, open `http://localhost:5173/?section=<name>` (hero, workflow, narrative, save-hours, backed-cta, footer).
- `node scripts/shot.mjs "<url>" out.png [full=1|0] [width]` — Playwright screenshot.
- `node scripts/crop.mjs` / `node scripts/slice.mjs` — rebuild reference crops and strips; `node scripts/extract.mjs` / `extract2.mjs` — re-sample source colors.
- The reference design (`scripts/source.jpeg`) plus crops/strips live under `frontend/scripts/` for visual comparison only — it never ships in the app.
