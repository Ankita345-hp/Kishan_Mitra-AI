-- ============================================================
-- KisanMitra AI - Supabase PostgreSQL Initial Schema
-- Migration: 001_initial_schema.sql
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Users table (custom JWT + bcrypt authentication)
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'farmer',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Farmer Profiles
CREATE TABLE IF NOT EXISTS public.farmer_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES public.users(id) ON DELETE CASCADE,
  phone TEXT,
  state TEXT NOT NULL DEFAULT 'Odisha',
  district TEXT NOT NULL DEFAULT 'Cuttack',
  village_or_block TEXT,
  primary_crops JSONB NOT NULL DEFAULT '["Rice", "Tomato"]'::jsonb,
  farm_size_acres NUMERIC(8,2),
  farmer_category TEXT NOT NULL DEFAULT 'small_marginal',
  preferred_language TEXT NOT NULL DEFAULT 'en' CHECK (preferred_language IN ('en', 'hi', 'or')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Crop Queries
CREATE TABLE IF NOT EXISTS public.crop_queries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  question TEXT NOT NULL,
  crop_name TEXT,
  location TEXT,
  language TEXT NOT NULL DEFAULT 'en' CHECK (language IN ('en', 'hi', 'or')),
  image_path TEXT,
  image_original_name TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'running', 'requires_user_input', 'completed', 'failed')),
  missing_fields JSONB DEFAULT '[]'::jsonb,
  follow_up_question TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Crop Analyses (Multimodal AI Vision results & references)
CREATE TABLE IF NOT EXISTS public.crop_analyses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  query_id UUID REFERENCES public.crop_queries(id) ON DELETE SET NULL,
  crop_name TEXT NOT NULL,
  symptom_description TEXT,
  image_path TEXT NOT NULL,
  image_original_name TEXT,
  visible_symptoms JSONB NOT NULL DEFAULT '[]'::jsonb,
  possible_issues JSONB NOT NULL DEFAULT '[]'::jsonb,
  confidence_level TEXT,
  uncertainty_explanation TEXT,
  safe_next_steps JSONB NOT NULL DEFAULT '[]'::jsonb,
  when_to_contact_expert TEXT,
  ai_provider_status TEXT NOT NULL DEFAULT 'ok',
  raw_disclaimer TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Agent Executions (Visible execution trace records)
CREATE TABLE IF NOT EXISTS public.agent_executions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  query_id UUID REFERENCES public.crop_queries(id) ON DELETE CASCADE,
  run_id TEXT NOT NULL UNIQUE,
  execution_plan JSONB NOT NULL DEFAULT '[]'::jsonb,
  trace_steps JSONB NOT NULL DEFAULT '[]'::jsonb,
  tools_used JSONB NOT NULL DEFAULT '[]'::jsonb,
  overall_status TEXT NOT NULL DEFAULT 'pending' CHECK (overall_status IN ('pending', 'running', 'requires_user_input', 'completed', 'failed')),
  error_summary TEXT,
  duration_ms INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Action Plans (Personalized 9-part guidance + user approval flag)
CREATE TABLE IF NOT EXISTS public.action_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  query_id UUID REFERENCES public.crop_queries(id) ON DELETE SET NULL,
  execution_id UUID REFERENCES public.agent_executions(id) ON DELETE SET NULL,
  crop_name TEXT,
  location TEXT,
  language TEXT NOT NULL DEFAULT 'en',
  problem_identified TEXT NOT NULL,
  information_collected JSONB NOT NULL DEFAULT '{}'::jsonb,
  possible_explanation TEXT NOT NULL,
  weather_observations JSONB DEFAULT '{}'::jsonb,
  verified_agricultural_info JSONB NOT NULL DEFAULT '[]'::jsonb,
  immediate_steps JSONB NOT NULL DEFAULT '[]'::jsonb,
  later_precautions JSONB NOT NULL DEFAULT '[]'::jsonb,
  when_to_contact_kvk TEXT NOT NULL,
  sources_used JSONB NOT NULL DEFAULT '[]'::jsonb,
  uncertainty_note TEXT,
  user_approved BOOLEAN NOT NULL DEFAULT FALSE,
  approved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Saved Government Schemes
CREATE TABLE IF NOT EXISTS public.saved_schemes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  scheme_id TEXT NOT NULL,
  scheme_name TEXT NOT NULL,
  state TEXT NOT NULL,
  category TEXT,
  official_url TEXT NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, scheme_id)
);

-- Indexes for fast farmer history & agent trace lookup
CREATE INDEX IF NOT EXISTS idx_crop_queries_user_created ON public.crop_queries(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_crop_analyses_user_created ON public.crop_analyses(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_agent_executions_user_created ON public.agent_executions(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_action_plans_user_created ON public.action_plans(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_saved_schemes_user ON public.saved_schemes(user_id);

-- ============================================================
-- Row Level Security (RLS) Policies for Supabase
-- Backend service_role bypasses RLS when authenticating via API;
-- Direct Supabase client access is strictly scoped per user.
-- ============================================================
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.farmer_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crop_queries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crop_analyses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agent_executions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.action_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_schemes ENABLE ROW LEVEL SECURITY;

-- Policies when auth.uid() matches user_id (if using Supabase Auth JWT)
CREATE POLICY "Users can view own user row" ON public.users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Farmers manage own profile" ON public.farmer_profiles
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Farmers manage own crop queries" ON public.crop_queries
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Farmers manage own crop analyses" ON public.crop_analyses
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Farmers view own agent executions" ON public.agent_executions
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Farmers manage own action plans" ON public.action_plans
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Farmers manage own saved schemes" ON public.saved_schemes
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
