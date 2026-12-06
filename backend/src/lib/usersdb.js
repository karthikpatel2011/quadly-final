// User sync to Supabase — the durable record for every account. The JSON
// store (accounts.json) stays the runtime/session layer; this table is the
// clean user record in SQL. Best-effort: a sync failure NEVER blocks auth.
// Passwords ride as the salt + scrypt hash — plaintext never leaves the app.

const URL = process.env.SUPABASE_URL || '';
const KEY = process.env.SUPABASE_SECRET_KEY || '';

const HEADERS = {
  apikey: KEY,
  Authorization: `Bearer ${KEY}`,
  'Content-Type': 'application/json',
};

async function sync(path, options = {}) {
  if (!URL || !KEY) return false;
  try {
    const res = await fetch(`${URL}/rest/v1/${path}`, { headers: HEADERS, ...options });
    return res.ok;
  } catch {
    return false;
  }
}

// register: insert the auth record
export async function syncNewUser(account) {
  return sync('app_users', {
    method: 'POST',
    body: JSON.stringify({
      email: account.email,
      password_salt: account.salt,
      password_hash: account.passwordHash,
      onboarded: Boolean(account.onboarded),
    }),
  });
}

// login: touch last_login_at
export async function touchLogin(email) {
  return sync(`app_users?email=eq.${encodeURIComponent(String(email).toLowerCase())}`, {
    method: 'PATCH',
    body: JSON.stringify({ last_login_at: new Date().toISOString() }),
  });
}

// onboarding complete: the profile lands with the account
export async function syncOnboarded(email, account) {
  return sync(`app_users?email=eq.${encodeURIComponent(String(email).toLowerCase())}`, {
    method: 'PATCH',
    body: JSON.stringify({
      name: account.profile?.name || '',
      college: account.profile?.college || '',
      onboarded: true,
    }),
  });
}
