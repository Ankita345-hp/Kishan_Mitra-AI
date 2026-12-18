# Deployment Guide — KisanMitra AI

## 1. Database: Supabase PostgreSQL
1. Create a new project in [Supabase](https://supabase.com/).
2. Run the migration SQL in `supabase/migrations/001_initial_schema.sql` using the Supabase SQL Editor.
3. Obtain your Postgres `DATABASE_URL` (Transaction or Session Pooler connection string) and optionally `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY`.

## 2. Backend: Vercel, Render, or Railway
1. Connect the `kisanmitra-ai` GitHub repository and set **Root Directory** to `backend`.
2. For Vercel, the backend includes a serverless function entry point and `vercel.json` routing. Use Node.js 22.x.
3. For Render or Railway, use Build Command `npm install` and Start Command `npm start`.
4. Set environment variables:
   - `NODE_ENV=production`
   - `PORT=5000`
   - `ALLOW_LOCAL_SQLITE_FALLBACK=false`
   - `JWT_SECRET=<strong-64-char-random-string>`
   - `DEMO_LOGIN_ENABLED=true` to enable the shared demo account
   - `DEMO_EMAIL=<demo-account-email>`
   - `DEMO_PASSWORD=<long-random-demo-password>`
   - `FRONTEND_URL=https://frontend-woad-delta-d6ezqa1zlc.vercel.app`
   - `GEMINI_API_KEY=<your-gemini-api-key>`
   - `GEMINI_MODEL=gemini-2.5-flash`
   - `DATABASE_URL=<your-supabase-postgres-connection-string>`
5. Verify `/api/health` returns `"status": "ok"` and `"isSupabase": true`.

> **Note on Ephemeral File Storage**: Render/Railway containers have ephemeral local filesystems. Uploaded images are stored in `backend/uploads/` during active processing; for long-term image retention across restarts, mount a persistent disk at `/opt/render/project/src/backend/uploads` or connect Supabase Storage.

## 3. Frontend: Vercel
1. Import the repository in [Vercel](https://vercel.com/) with **Root Directory** set to `frontend`.
2. Framework Preset: `Vite`.
3. Build Command: `npm run build` (`dist` output directory).
4. The production API defaults to `https://backend2-one-chi.vercel.app/api`. You may also set `VITE_API_BASE_URL` to that value in Vercel.
5. Set `VITE_DEMO_LOGIN_ENABLED=true` to show the demo login button. Demo login is shared by all visitors, so use a separate account with non-sensitive sample data.
6. `frontend/vercel.json` is preconfigured for React Router SPA rewrites.
