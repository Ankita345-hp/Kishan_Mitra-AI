import { env, validateStartupEnv } from './config/env.js';
import { initDatabase } from './database/db.js';
import { createApp } from './app.js';

async function start() {
  validateStartupEnv();
  await initDatabase();

  const app = createApp();
  app.listen(env.port, () => {
    console.log(`[KisanMitra AI] Backend server listening on http://localhost:${env.port}`);
  });
}

start().catch((err) => {
  console.error('[Fatal Startup Error]', err);
  process.exit(1);
});
