# CrystalPulse — One-Page Technical Document

## 1. Architecture
CrystalPulse is built on **Next.js 14 (App Router)** with **TypeScript** and **Tailwind CSS**.
- **Client Layer**: Role-scoped pages (`/manager/*` and `/employee/*`) wrapped in `AppShell` for navigation and route guarding.
- **Data Layer (`src/lib/data-service.ts`)**: Abstracts Supabase PostgreSQL queries and automatically falls back to a seeded Demo Mode (`src/lib/demo-data.ts` + `localStorage`) when Supabase environment variables are not yet configured.
- **Server-Side AI Layer (`/api/ai/*`)**: All Google Gemini API calls execute exclusively in Next.js Route Handlers so `GEMINI_API_KEY` is never exposed to the browser.

## 2. Database Design (`supabase/schema.sql`)
- **`employees`**: Stores `id` (UUID PK), `employee_code` (unique), `full_name`, `email` (unique), `department`, `designation`, `role` (`manager` | `employee`), and `created_at`.
- **`reviews`**: Stores `id` (UUID PK), `employee_id` (FK → `employees`), `manager_id` (FK → `employees`), `review_month` (`DATE`), `output_quality` (1–5), `attendance` (1–5), `teamwork` (1–5), `overall_score` (generated column), `comment`, `ai_summary`, `ai_strengths` (JSONB), `ai_improvements` (JSONB), `ai_goals` (JSONB), `created_at`, and `updated_at`.
- **Integrity**: `CHECK` constraints enforce 1–5 ratings; `UNIQUE (employee_id, review_month)` prevents duplicate monthly reviews.

## 3. AI Integration & Grounding
- **Manager**: `/api/ai/review-feedback` takes scores + rough notes and returns structured JSON (`summary`, `strengths`, `improvements`, `goals`, `employeeFeedback`). Prompting strictly forbids inventing achievements or altering scores, and flags insufficient evidence.
- **Employee**: `/api/ai/growth-insights` analyzes only the logged-in employee's historical reviews.
- **Resilience**: Both routes include a deterministic fallback if `GEMINI_API_KEY` is missing or rate-limited.

## 4. Security Decisions
- Secret keys (`GEMINI_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`) are server-only.
- Supabase Row Level Security (RLS) policies restrict employees to reading only their own profile and reviews, while managers can manage team reviews.
- Client-side route guards redirect unauthorized roles immediately.
