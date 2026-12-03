import express from 'express';
import cors from 'cors';
import healthRoutes from './routes/health.js';
import authRoutes from './routes/auth.js';
import onboardingRoutes from './routes/onboarding.js';
import pathRoutes from './routes/path.js';
import benchesRoutes from './routes/benches.js';
import adminRoutes from './routes/admin.js';
import ambassadorProgramRoutes from './routes/ambassador-program.js';
import careersRoutes from './routes/careers.js';
import dashboardRoutes from './routes/dashboard.js';
import intelRoutes from './routes/intel.js';
import practiceRoutes from './routes/practice.js';
// Practice — the incident room, daily drill, and postmortem/defend engine
// under /api/practice (state and scores live server-side).
import skillsRoutes from './routes/skills.js';
import driveRoutes from './routes/drive.js';
import squadRoutes from './routes/squad.js';
import interviewRoutes from './routes/interview.js';
import projectsRoutes from './routes/projects.js';
import syllabusRoutes from './routes/syllabus.js';
import launchpadRoutes from './routes/launchpad.js';
import notificationsRoutes from './routes/notifications.js';
// Interview sessions — the stateful AI interview simulator under /api/interviews.
import interviewSessionsRoutes from './routes/interview-sessions.js';
// Home front page owns /home, /profile/*, /avatars/:file under the /api
// prefix (see src/routes/home.js).
import homeRoutes from './routes/home.js';
import personalizeRoutes from './routes/personalize.js';
import opportunitiesRoutes from './routes/opportunities.js';
import waitlistRoutes from './routes/waitlist.js';

// Pre-launch switch (backend/.env): WAITLIST_ONLY defaults to TRUE, so a
// missing setting keeps the platform locked to the waitlist. When true only
// /api/health and /api/waitlist/* exist — auth, signup, dashboard and every
// other product endpoint fall through to the /api 404 below. Set it to
// "false" to bring the full platform back.
const WAITLIST_ONLY = process.env.WAITLIST_ONLY !== 'false';

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  if (WAITLIST_ONLY) {
    app.use('/api', healthRoutes);
    app.use('/api/waitlist', waitlistRoutes);
  } else {
  app.use('/api', healthRoutes);
  app.use('/api/auth', authRoutes);
  app.use('/api/onboarding', onboardingRoutes);
  app.use('/api/path', pathRoutes);
  app.use('/api/benches', benchesRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/ambassadors', ambassadorProgramRoutes);
  app.use('/api/careers', careersRoutes);
  app.use('/api/dashboard', dashboardRoutes);
  app.use('/api/intel', intelRoutes);
  app.use('/api/practice', practiceRoutes);
  app.use('/api/skills', skillsRoutes);
  app.use('/api/drive', driveRoutes);
  app.use('/api/squads', squadRoutes); // Squad v2 (shareable codes, shared streak)
  app.use('/api/interview', interviewRoutes);
  app.use('/api/interviews', interviewSessionsRoutes);
  app.use('/api/projects', projectsRoutes);
  app.use('/api/syllabus', syllabusRoutes);
  app.use('/api/launchpad', launchpadRoutes);
  app.use('/api/notifications', notificationsRoutes);
  app.use('/api', homeRoutes);
  app.use('/api/personalize', personalizeRoutes);
  app.use('/api/opportunities', opportunitiesRoutes);
  }

  // Any /api path no route handled answers as JSON, never an HTML error page
  app.use('/api', (req, res) => {
    res.status(404).json({ error: `No route for ${req.method} ${req.originalUrl}` });
  });

  return app;
}
