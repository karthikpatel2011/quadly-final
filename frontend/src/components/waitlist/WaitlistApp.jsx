import WaitlistPage from './WaitlistPage.jsx';
import WaitlistAdminPage from './WaitlistAdminPage.jsx';

// The pre-launch shell: every URL shows the waitlist page — deep links and
// all — except the secret admin route. The old app (login, signup,
// dashboard, marketing pages) stays on disk, unreachable, until
// WAITLIST_ONLY flips to false in backend/.env.
export default function WaitlistApp() {
  const path = window.location.pathname.replace(/\/+$/, '').replace(/^\//, '');
  if (path === 'quadly-admin') {
    return <WaitlistAdminPage />;
  }
  return <WaitlistPage />;
}
