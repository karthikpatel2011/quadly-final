import { Router } from 'express';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'quadly-backend',
    // The frontend boots on this: true = waitlist-only pre-launch mode.
    waitlistOnly: process.env.WAITLIST_ONLY !== 'false',
    time: new Date().toISOString(),
  });
});

export default router;
