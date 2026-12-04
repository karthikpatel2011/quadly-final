// PM2 process config — one API process serving the built frontend.
// dotenv loads backend/.env inside the app, so secrets never touch pm2.
// Run from the repo root:  pm2 start ecosystem.config.cjs
module.exports = {
  apps: [
    {
      name: 'quadly-api',
      cwd: __dirname + '/backend',
      script: 'server.js',
      instances: 1,           // file-backed stores: exactly one process
      exec_mode: 'fork',
      autorestart: true,
      max_memory_restart: '400M',
      env: {
        NODE_ENV: 'production',
      },
    },
  ],
};
