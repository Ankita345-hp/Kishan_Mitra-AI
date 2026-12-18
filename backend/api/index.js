import { createApp } from '../src/app.js';
import { validateStartupEnv } from '../src/config/env.js';
import { initDatabase } from '../src/database/db.js';

validateStartupEnv();

const app = createApp();
let databaseInitialization;

export default async function handler(req, res) {
  databaseInitialization ??= initDatabase();
  await databaseInitialization;
  return app(req, res);
}