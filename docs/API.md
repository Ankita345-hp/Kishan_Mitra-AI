# KisanMitra AI — REST API Documentation

Base URL: `http://localhost:5000/api` (or deployed backend `/api`)

## Health
- `GET /health` — Returns backend status, active database adapter (`postgres` / `supabase-rest` / `sqlite`), and integration readiness.

## Authentication
- `POST /auth/signup` — Body: `{ fullName, email, password, state?, district?, preferredLanguage? }`. Returns `{ user, profile, token }`.
- `POST /auth/login` — Body: `{ email, password }`. Returns `{ user, profile, token }`.
- `GET /auth/me` *(Auth)* — Returns current authenticated user and farmer profile.

## Farmer Profile
- `GET /profile` *(Auth)* — Fetch farmer profile.
- `PUT /profile` *(Auth)* — Update location, primary crops, farm size, category, or preferred language.

## AI Farming Assistant (LangGraph)
- `POST /assistant/query` *(Auth, multipart/form-data)* — Fields: `question`, `cropName?`, `location?`, `language?`, `image?`. Returns full JSON result + trace.
- `POST /assistant/query/stream` *(Auth, multipart/form-data)* — Same fields, streams real-time SSE events (`init`, `trace`, `requires_input`, `complete`, `error`).
- `POST /assistant/demo/stream` *(Auth, JSON)* — Body: `{ language? }`. Runs the Odisha Tomato Leaf Spot scenario with live SSE trace.

## Crop Health Analysis
- `POST /crop-analysis/analyze` *(Auth, multipart/form-data)* — Fields: `image` (required), `cropName`, `symptomDescription?`, `language?`.
- `GET /crop-analysis` *(Auth)* — List farmer's saved crop analyses.

## Weather Intelligence
- `GET /weather?location=Cuttack,Odisha&cropName=Tomato` — Live Open-Meteo weather, 5-day forecast, and agricultural risk analysis.

## Agricultural Knowledge Retrieval
- `GET /knowledge/search?q=leaf+spots&crop=Tomato&location=Odisha` — Searches verified ICAR/OUAT guides and live agricultural references.

## Government Schemes
- `GET /schemes?state=Odisha&category=small_marginal&search=` — Search and filter verified government schemes.
- `GET /schemes/saved` *(Auth)* — List farmer's bookmarked schemes.
- `POST /schemes/save` *(Auth)* — Save/bookmark a scheme to farmer profile.
- `DELETE /schemes/saved/:schemeId` *(Auth)* — Remove saved scheme.

## Farmer History & Approvals
- `GET /history` *(Auth)* — Returns `queries`, `analyses`, `executions`, and `actionPlans`.
- `GET /history/executions/:runId` *(Auth)* — Retrieve stored trace for a specific run.
- `POST /history/action-plans/:id/approve` *(Auth)* — Farmer explicitly approves and finalizes an action plan.
