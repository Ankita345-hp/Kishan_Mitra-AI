import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import pg from 'pg';
import { createClient } from '@supabase/supabase-js';
import { env } from '../config/env.js';

const { Pool } = pg;

let mode = 'uninitialized'; // 'postgres' | 'supabase-rest' | 'sqlite'
let pgPool = null;
let supabaseClient = null;
let sqliteDb = null;
let fallbackReason = null;

const SQLITE_SCHEMA = `
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'farmer',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS farmer_profiles (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  phone TEXT,
  state TEXT NOT NULL DEFAULT 'Odisha',
  district TEXT NOT NULL DEFAULT 'Cuttack',
  village_or_block TEXT,
  primary_crops TEXT NOT NULL DEFAULT '["Rice","Tomato"]',
  farm_size_acres REAL,
  farmer_category TEXT NOT NULL DEFAULT 'small_marginal',
  preferred_language TEXT NOT NULL DEFAULT 'en',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS crop_queries (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  question TEXT NOT NULL,
  crop_name TEXT,
  location TEXT,
  language TEXT NOT NULL DEFAULT 'en',
  image_path TEXT,
  image_original_name TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  missing_fields TEXT DEFAULT '[]',
  follow_up_question TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS crop_analyses (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  query_id TEXT REFERENCES crop_queries(id) ON DELETE SET NULL,
  crop_name TEXT NOT NULL,
  symptom_description TEXT,
  image_path TEXT NOT NULL,
  image_original_name TEXT,
  visible_symptoms TEXT NOT NULL DEFAULT '[]',
  possible_issues TEXT NOT NULL DEFAULT '[]',
  confidence_level TEXT,
  uncertainty_explanation TEXT,
  safe_next_steps TEXT NOT NULL DEFAULT '[]',
  when_to_contact_expert TEXT,
  ai_provider_status TEXT NOT NULL DEFAULT 'ok',
  raw_disclaimer TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS agent_executions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  query_id TEXT REFERENCES crop_queries(id) ON DELETE CASCADE,
  run_id TEXT NOT NULL UNIQUE,
  execution_plan TEXT NOT NULL DEFAULT '[]',
  trace_steps TEXT NOT NULL DEFAULT '[]',
  tools_used TEXT NOT NULL DEFAULT '[]',
  overall_status TEXT NOT NULL DEFAULT 'pending',
  error_summary TEXT,
  duration_ms INTEGER,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS action_plans (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  query_id TEXT REFERENCES crop_queries(id) ON DELETE SET NULL,
  execution_id TEXT REFERENCES agent_executions(id) ON DELETE SET NULL,
  crop_name TEXT,
  location TEXT,
  language TEXT NOT NULL DEFAULT 'en',
  problem_identified TEXT NOT NULL,
  information_collected TEXT NOT NULL DEFAULT '{}',
  possible_explanation TEXT NOT NULL,
  weather_observations TEXT DEFAULT '{}',
  verified_agricultural_info TEXT NOT NULL DEFAULT '[]',
  immediate_steps TEXT NOT NULL DEFAULT '[]',
  later_precautions TEXT NOT NULL DEFAULT '[]',
  when_to_contact_kvk TEXT NOT NULL,
  sources_used TEXT NOT NULL DEFAULT '[]',
  uncertainty_note TEXT,
  user_approved INTEGER NOT NULL DEFAULT 0,
  approved_at TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS saved_schemes (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  scheme_id TEXT NOT NULL,
  scheme_name TEXT NOT NULL,
  state TEXT NOT NULL,
  category TEXT,
  official_url TEXT NOT NULL,
  notes TEXT,
  created_at TEXT NOT NULL,
  UNIQUE(user_id, scheme_id)
);
`;

export async function initDatabase() {
  if (mode !== 'uninitialized') return getDbStatus();

  if (env.databaseUrl) {
    try {
      pgPool = new Pool({
        connectionString: env.databaseUrl,
        ssl: env.databaseUrl.includes('localhost') ? false : { rejectUnauthorized: false },
      });
      await pgPool.query('SELECT 1');
      mode = 'postgres';
      fallbackReason = null;
      console.log('[Database] Connected to Supabase PostgreSQL via pg Pool.');
      return getDbStatus();
    } catch (err) {
      if (!env.allowLocalSqliteFallback) throw err;
      fallbackReason = `Postgres connection failed (${err.message}); apply 001_initial_schema.sql or check DATABASE_URL.`;
      console.warn(`[Database] ${fallbackReason}`);
      pgPool = null;
    }
  }

  if (env.supabaseUrl && env.supabaseServiceRoleKey) {
    try {
      supabaseClient = createClient(env.supabaseUrl, env.supabaseServiceRoleKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      });
      const { error } = await supabaseClient.from('users').select('id').limit(1);
      if (error) {
        throw new Error(
          `Supabase REST connection failed: ${error.message}. Ensure 001_initial_schema.sql has been applied.`
        );
      }
      mode = 'supabase-rest';
      fallbackReason = null;
      console.log('[Database] Connected to Supabase PostgreSQL via Supabase REST client.');
      return getDbStatus();
    } catch (err) {
      if (!env.allowLocalSqliteFallback) throw err;
      fallbackReason = err.message;
      console.warn(`[Database] ${fallbackReason} Falling back to local SQLite for development.`);
      supabaseClient = null;
    }
  }

  if (env.allowLocalSqliteFallback) {
    fs.mkdirSync(env.dataDir, { recursive: true });
    const dbPath = path.join(env.dataDir, 'kisanmitra.sqlite');
    sqliteDb = new DatabaseSync(dbPath);
    sqliteDb.exec(SQLITE_SCHEMA);
    mode = 'sqlite';
    console.log(`[Database] Using local SQLite fallback at ${dbPath} (configure Supabase for production).`);
    return getDbStatus();
  }

  throw new Error(
    'No database configured. Provide DATABASE_URL or SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY.'
  );
}

export function getDbStatus() {
  return {
    mode,
    provider:
      mode === 'postgres'
        ? 'Supabase PostgreSQL (pg)'
        : mode === 'supabase-rest'
          ? 'Supabase PostgreSQL (REST)'
          : mode === 'sqlite'
            ? 'Local SQLite Dev Fallback'
            : 'Not initialized',
    isSupabase: mode === 'postgres' || mode === 'supabase-rest',
    ...(fallbackReason ? { fallbackReason } : {}),
  };
}

export function parseJson(val, fallback) {
  if (val === null || val === undefined) return fallback;
  if (typeof val !== 'string') return val;
  try {
    return JSON.parse(val);
  } catch {
    return fallback;
  }
}

export function getAdapter() {
  if (mode === 'uninitialized') {
    throw new Error('Database not initialized. Call initDatabase() first.');
  }
  return { mode, pgPool, supabaseClient, sqliteDb };
}

export async function closeDatabase() {
  if (pgPool) {
    await pgPool.end();
    pgPool = null;
  }
  if (sqliteDb) {
    sqliteDb.close();
    sqliteDb = null;
  }
  supabaseClient = null;
  mode = 'uninitialized';
}
