# VolunteerAI — Crisis Response Coordination Platform

A full-stack crisis-response coordination platform for NGO coordinators, built on the Replit pnpm monorepo template. Deep midnight-teal command-center aesthetic with amber emergency accents.

## Architecture

- **Frontend** (`artifacts/volunteer-ai/`): React + Vite, wouter routing, Tailwind, shadcn/ui, Recharts, Lucide icons, generated TanStack Query hooks from `@workspace/api-client-react`.
- **API server** (`artifacts/api-server/`): Express 5 + Drizzle + Postgres. Routes mounted under `/api`; AI routes under `/api/ai`.
- **Shared libs**:
  - `lib/db` — Drizzle schema (volunteers, needs, incidents, organizations, resources, neighborhoods, communityReports, donors, debriefs, activity).
  - `lib/api-spec` — OpenAPI source of truth (`openapi.yaml`).
  - `lib/api-zod` — Zod schemas codegen'd from OpenAPI.
  - `lib/api-client-react` — TanStack Query hooks codegen'd from OpenAPI.
  - `lib/integrations-gemini-ai` — Gemini integration via Replit AI proxy.
- **Scripts** (`scripts/src/seed.ts`): Seeds Postgres with realistic Lisbon-region demo data.

## Pages (18)

Live Ops: Dashboard, Dispatch (interactive SVG map), Needs board, Volunteers roster, Volunteer-new form.
Intelligence: Forecast (7-day AI prediction), Burnout (AI-assessed risk), Resources (gap prediction), Vulnerability (heat map).
Programs: Simulation (AI-generated training scenarios), Onboarding (multilingual chat in 8 languages), Community triage portal, Debriefs (AI-generated lessons learned).
Network: Organizations (federation graph), Donors (AI-personalized pipeline), SDG Impact, Skills Passport, Offline/SMS demo.

## AI features (Gemini 2.5 Flash via `lib/integrations-gemini-ai`)

All AI calls go through `artifacts/api-server/src/lib/ai.ts`:
- `rankVolunteerMatches` — POST `/api/ai/match`
- `generateForecast` — GET `/api/ai/forecast`
- `generateSimulation` — POST `/api/ai/simulate`
- `assessBurnout` — GET `/api/ai/burnout`
- `multilingualOnboard` — POST `/api/ai/onboard`
- `predictResourceGaps` — GET `/api/ai/resource-gap`
- `sdgImpact` — GET `/api/ai/sdg-impact`
- `donorNudge` — POST `/api/ai/donor-nudge`
- `triageReport` — invoked on community report creation
- `generateDebrief` — invoked on debrief creation

Each helper has a deterministic fallback so the UI keeps working if the model is unavailable.

## Data flow conventions

- Frontend imports hooks from `@workspace/api-client-react` only.
- Mutations call `queryClient.invalidateQueries({ queryKey: ... })` after success.
- Lat/lng are stored as `real` columns; UI normalizes them to a viewport box for stylized maps (no Google Maps).

## Run / verify

- API server: workflow `artifacts/api-server: API Server` (port 8080).
- Web: workflow `artifacts/volunteer-ai: web` (preview path `/`).
- Reseed: `pnpm --filter @workspace/scripts run seed`.
- Push schema: `pnpm --filter @workspace/db run push`.
