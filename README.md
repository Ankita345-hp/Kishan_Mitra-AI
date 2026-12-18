# KisanMitra AI

**Your Intelligent Farming Assistance Agent**  
*"Smart Guidance. Better Farming. Stronger Communities."*

Built for **Theme 12: Agents for Social Good**, KisanMitra AI is a multi-agent agricultural assistance platform designed for small-scale farmers in India, with an initial pilot focus on **Odisha**.

Unlike a generic chatbot or static FAQ site, KisanMitra AI uses a **LangGraph StateGraph multi-agent architecture** that autonomously understands farmer goals in **English, Hindi, and Odia**, checks for missing details, creates a dynamic execution plan, calls real external APIs (Open-Meteo Weather, ICAR/OUAT/Wikipedia agricultural retrieval, Supabase PostgreSQL, and Google Gemini Multimodal Vision), streams a **live backend-connected Agent Execution Trace** to the UI, verifies safety and grounding, and requires explicit farmer approval before saving official records.

---

## 1. Problem Statement & Target Community

Small-scale farmers in India (particularly small and marginal cultivators in Odisha) face:
- Difficulty identifying crop diseases early without local agronomist access.
- Language barriers when browsing scattered technical portals.
- Unpredictable rainfall, humidity-driven fungal outbreaks, and heat stress.
- Low awareness of eligible Central and Odisha government schemes (PM-KISAN, CM-KISAN / KALIA, PMFBY, Soil Health Card).
- Confusion over safe, reliable next steps when crops show symptoms.

---

## 2. Main Features

- **Autonomous LangGraph Multi-Agent Assistant (`/assistant`)**: Goal-based workflow (Steps 1–9) with follow-up clarification when crop/location is missing, dynamic supervisor routing, and real-time Server-Sent Events (SSE) execution tracing.
- **Visible Agent Execution Trace**: Live step-by-step panel displaying Step Name, Agent Responsible, Tool Called, Status (`Pending`, `Running`, `Completed`, `Failed`, `Requires user input`), Actual Observations, and Errors.
- **Multimodal Crop Health Analysis (`/crop-health`)**: Analyses uploaded crop photographs via Google Gemini Vision, reports visible symptoms, lists possibilities with explicit uncertainty, checks image clarity, and never claims a 100% diagnosis.
- **Live Weather Intelligence (`/weather`)**: Fetches real-time weather and 5-day rainfall/temperature forecasts via Open-Meteo API and derives crop-specific agricultural risk alerts.
- **Government Scheme Finder (`/schemes`)**: Searchable, state- and category-filtered directory of verified Indian and Odisha schemes with eligibility, benefits, required documents, application steps, and official `.gov.in` links.
- **Multilingual Support**: English (`en`), हिन्दी (`hi`), and ଓଡ଼ିଆ (`or`) across UI and AI responses.
- **Farmer Dashboard & History (`/dashboard`, `/history`)**: Persistent profiles, past queries, crop analyses, execution traces, and farmer-approved 9-part personalized action plans.
- **Hackathon Demo Mode**: One-click Odisha Tomato Leaf Spot scenario running the real agent graph, real weather API, real knowledge search, and a real sample leaf PNG image.

---

## 3. Technology Stack

- **Frontend**: React 19, Vite 6, React Router 7, Tailwind CSS 4, Axios, Lucide Icons
- **Backend**: Node.js (ESM), Express.js, LangGraph (`@langchain/langgraph`), Zod, Multer, bcryptjs, JWT, Helmet, CORS
- **AI & Vision**: Google Gemini (`@google/genai`)
- **External APIs**: Open-Meteo Weather & Geocoding API, Wikipedia/MediaWiki Live Agri Search + Verified ICAR/OUAT Directory
- **Database**: Supabase PostgreSQL (`pg` + `@supabase/supabase-js`) with SQL migrations & RLS policies (plus built-in `node:sqlite` dev fallback when Supabase credentials are omitted locally)

---

## 4. Agent Architecture

See [docs/AGENT_ARCHITECTURE.md](./docs/AGENT_ARCHITECTURE.md) for the complete LangGraph workflow diagram and node breakdown.

- **Farmer Understanding Agent**: Extracts crop, location, symptoms, and intent in EN/HI/OR; checks farmer profile; stops cleanly with `Requires user input` if critical details are missing.
- **Supervisor / Orchestrator Agent**: Selects only the specialized agents required by the farmer's goal.
- **Crop Health Agent**: Calls Google Gemini Multimodal Vision with strict uncertainty & non-prescriptive safety rules.
- **Weather Intelligence Agent**: Calls Open-Meteo API for live weather + 5-day forecast and computes agricultural disease/heat/rain risks.
- **Government Scheme Agent**: Filters verified Central & Odisha agricultural schemes.
- **Action Planner & Safety Verifier**: Synthesizes all observations into a 9-part farmer-friendly plan and verifies grounding, disclaimer inclusion, and absence of unverified pesticide dosages.

---

## 5. Installation & Local Setup

### Prerequisites
- Node.js `>= 22.0.0` (verified on Node v24.22.1)
- npm `>= 10`
- (Recommended for full AI Vision & Postgres) Google Gemini API key and Supabase project

### Step 1: Install Dependencies
```bash
npm run install:all
```

### Step 2: Configure Environment Variables
Copy `.env.example` to `backend/.env` and `frontend/.env`:

**`backend/.env`**:
```env
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
JWT_SECRET=replace_with_a_strong_random_secret
JWT_EXPIRES_IN=7d

# Google Gemini API (required for AI Vision & multilingual synthesis)
GEMINI_API_KEY=your_google_gemini_api_key_here
GEMINI_MODEL=gemini-2.5-flash

# Supabase PostgreSQL (leave blank locally to use automatic node:sqlite dev fallback)
DATABASE_URL=
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
ALLOW_LOCAL_SQLITE_FALLBACK=true
```

**`frontend/.env`**:
```env
VITE_API_BASE_URL=http://localhost:5000/api
```

### Step 3: Supabase Database Setup
1. Create a Supabase project at https://supabase.com.
2. Open the Supabase **SQL Editor** and run [`supabase/migrations/001_initial_schema.sql`](./supabase/migrations/001_initial_schema.sql).
3. Copy your Supabase Postgres `DATABASE_URL` (or `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY`) into `backend/.env`.
*(For quick local testing without Supabase credentials, `ALLOW_LOCAL_SQLITE_FALLBACK=true` automatically initializes `backend/data/kisanmitra.sqlite` and clearly reports `Local SQLite Dev Fallback` in `/api/health`.)*

### Step 4: Run Backend & Frontend
Terminal 1 (Backend):
```bash
npm run dev:backend
```
Terminal 2 (Frontend):
```bash
npm run dev:frontend
```
Open `http://localhost:5173`.

---

## 6. API Documentation & Deployment

- API Reference: [docs/API.md](./docs/API.md)
- Agent Architecture & Diagram: [docs/AGENT_ARCHITECTURE.md](./docs/AGENT_ARCHITECTURE.md)
- Production Deployment Guide (Vercel + Render/Railway + Supabase): [docs/DEPLOYMENT.md](./docs/DEPLOYMENT.md)

---

## 7. Safety & Disclaimer

> *KisanMitra AI provides informational agricultural assistance and is not a substitute for professional agricultural advice. Verify important crop-treatment decisions with a qualified agricultural expert or local KVK.*
