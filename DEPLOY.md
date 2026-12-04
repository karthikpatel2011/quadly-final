# Deploying Quadly pre-launch (waitlist only)

The stack is one Node process (API + the built frontend) over file-backed
stores, fronted by a reverse proxy for HTTPS. No database server, no queues —
a 1–2 GB VPS is plenty for thousands of waitlist members.

> Why a VPS and not Vercel/Netlify for the API: the waitlist writes to
> `backend/data/*.json` on disk. Serverless functions have ephemeral disks —
> signups would vanish. Static-only hosts can't run the API at all.

## What you need

1. A VPS — Ubuntu 24.04, 1 vCPU / 2 GB (Hetzner CX22, DigitalOcean, Lightsail).
2. A domain — e.g. `quadly.in`, with an A record → the VPS IP.
3. This repo on GitHub (it already is).

## One-time server setup (Ubuntu)

```bash
# Node 20 + pm2 + Caddy (Caddy gives automatic HTTPS)
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs
sudo npm i -g pm2
sudo apt-get install -y debian-keyring debian-archive-keyring apt-transport-https curl
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | sudo gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' | sudo tee /etc/apt/sources.list.d/caddy-stable.list
sudo apt-get update && sudo apt-get install -y caddy

# the app
sudo mkdir -p /var/www && sudo chown $USER /var/www
cd /var/www
git clone https://github.com/karthikpatel2011/quadly-final.git quadly
cd quadly
```

## Environment (on the server only — never in git)

```bash
cd backend
cp .env.example .env
nano .env
```

Set, at minimum:

```
PORT=4000
WAITLIST_ONLY=true
WAITLIST_ADMIN_PASSWORD=<generate: openssl rand -hex 16>
# leave LLM_API_KEY unset — the waitlist doesn't need it
```

## Build + start

```bash
cd /var/www/quadly/frontend && npm ci && npm run build
cd /var/www/quadly && pm2 start ecosystem.config.cjs && pm2 save
pm2 startup   # follow the printed command — survives reboots
```

## Reverse proxy (Caddyfile — `/etc/caddy/Caddyfile`)

```
quadly.in {
    reverse_proxy localhost:4000
}
```

```bash
sudo systemctl reload caddy
```

Caddy terminates HTTPS automatically (Let's Encrypt) and proxies to the API,
which also serves the built frontend and the SPA fallback.

## Verify before announcing

```bash
curl -s https://quadly.in/api/health                      # {"status":"ok",...,"waitlistOnly":true}
curl -s https://quadly.in/api/waitlist/count              # live count
curl -s -X POST https://quadly.in/api/waitlist -H 'Content-Type: application/json' \
  -d '{"name":"T","email":"t@test.com","college":"C","gradYear":2028,"branch":"CSE","interest":"AI"}'
curl -s -o /dev/null -w '%{http_code}\n' https://quadly.in/api/auth/login   # 404 while WAITLIST_ONLY
curl -s https://quadly.in/ | head -5                      # the waitlist page HTML
```

Then in a browser: open the site, join with a real email, check the success
screen + invite link, open `/quadly-admin`, unlock with the admin password,
see the entry, download the CSV.

## Every update after this

```bash
cd /var/www/quadly && git pull
cd frontend && npm ci && npm run build
cd .. && pm2 restart quadly-api
```

## Backups — the waitlist file IS the business

```bash
# crontab -e  (on the server)
0 * * * * cp /var/www/quadly/backend/data/waitlist.json /root/backups/waitlist-$(date +\%Y\%m\%d-\%H).json
```

Keep at least a week of hourly copies. When the platform graduates to Supabase,
migrate this table first.

## Launch-day checklist

- [ ] `WAITLIST_ONLY=true` in the server's `backend/.env`
- [ ] `WAITLIST_ADMIN_PASSWORD` is a strong generated value, not the dev one
- [ ] `GET /api/auth/login` returns 404
- [ ] Joining works over **HTTPS** (the clipboard copy needs it)
- [ ] The count increments and survives a `pm2 restart quadly-api`
- [ ] A backup of `waitlist.json` exists
- [ ] OG preview renders (paste the URL into WhatsApp) — needs the DNS live
