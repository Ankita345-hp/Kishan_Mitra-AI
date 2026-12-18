import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const isProduction = process.env.NODE_ENV === 'production';

export const env = {
  port: Number(process.env.PORT || 5000),
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction,
  frontendUrl:
    process.env.FRONTEND_URL ||
    (isProduction
      ? 'https://frontend-woad-delta-d6ezqa1zlc.vercel.app'
      : 'http://localhost:5173'),
  jwtSecret:
    process.env.JWT_SECRET ||
    (isProduction ? '' : 'kisanmitra-dev-secret-change-in-production-min-32-chars'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  geminiApiKey: (process.env.GEMINI_API_KEY || '').trim(),
  geminiModel: (process.env.GEMINI_MODEL || 'gemini-2.5-flash').trim(),
  supabaseUrl: (process.env.SUPABASE_URL || '').trim(),
  supabaseServiceRoleKey: (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim(),
  databaseUrl: (process.env.DATABASE_URL || '').trim(),
  demoLoginEnabled: process.env.DEMO_LOGIN_ENABLED === 'true',
  demoEmail: (process.env.DEMO_EMAIL || '').trim().toLowerCase(),
  demoPassword: process.env.DEMO_PASSWORD || '',
  allowLocalSqliteFallback:
    process.env.ALLOW_LOCAL_SQLITE_FALLBACK === 'true' || !isProduction,
  uploadsDir: process.env.VERCEL
    ? '/tmp/kisanmitra-uploads'
    : path.resolve(__dirname, '../../uploads'),
  dataDir: path.resolve(__dirname, '../../data'),
};

export function validateStartupEnv() {
  if (env.isProduction && !env.jwtSecret) {
    throw new Error('JWT_SECRET must be set in production.');
  }
  if (!env.geminiApiKey || env.geminiApiKey === 'your_google_gemini_api_key_here') {
    env.geminiApiKey = '';
    console.warn(
      '[Config] GEMINI_API_KEY is not configured. AI Vision and LLM reasoning will report unavailable status honestly and fall back where safe.'
    );
  }
  if (
    env.supabaseUrl === 'https://your-project-ref.supabase.co' ||
    env.supabaseServiceRoleKey === 'your_supabase_service_role_key_here'
  ) {
    env.supabaseUrl = '';
    env.supabaseServiceRoleKey = '';
  }
  if (
    env.databaseUrl.includes('your_password') ||
    env.databaseUrl.includes('your-project-ref')
  ) {
    env.databaseUrl = '';
  }
}
