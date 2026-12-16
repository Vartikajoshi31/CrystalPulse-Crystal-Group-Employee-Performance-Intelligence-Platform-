# CrystalPulse — Employee Performance Intelligence Platform

**CrystalPulse** is an internal monthly employee performance management platform built for **Crystal Group** (20-member team prototype).

## Features
- **Role-Based Workspaces**: Dedicated Manager and Employee experiences with route protection.
- **Manager Dashboard**: Team KPIs, monthly performance & distribution charts, searchable/filterable 20-employee directory, and detailed employee history.
- **Monthly Performance Review**: 1–5 scoring across Output Quality, Attendance, and Teamwork, duplicate-month prevention, preview modal, and Supabase persistence.
- **Crystal AI**:
  - *Manager*: Converts rough notes + scores into structured, evidence-grounded feedback, strengths, improvement areas, and next-month goals.
  - *Employee*: Analyzes personal historical reviews for dimension trends and next-month actions.
- **Employee Dashboard & Timeline**: Personal score cards, trend chart, and expandable vertical timeline sorted newest-to-oldest.

## Tech Stack
- **Frontend**: Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Lucide React, Recharts
- **Database**: Supabase PostgreSQL (`@supabase/supabase-js`) with automatic Demo Mode fallback
- **AI**: Google Gemini API (`gemini-2.0-flash`) via server-side Next.js API routes

## Setup Instructions
1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and fill in your Supabase and Gemini credentials:
   ```bash
   cp .env.example .env.local
   ```
3. In your Supabase SQL Editor, run `supabase/schema.sql` followed by `supabase/seed.sql`.
4. Start the development server:
   ```bash
   npm run dev
   ```

## Demo Credentials
- **Manager**: `manager@crystalgroup.com` / `manager123`
- **Employee**: `employee@crystalgroup.com` / `employee123`

## Deployment (Vercel)
1. Push this repository to GitHub.
2. Import the project in Vercel.
3. Add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY`, and `GEMINI_MODEL` in Vercel Environment Variables.
4. Deploy.
