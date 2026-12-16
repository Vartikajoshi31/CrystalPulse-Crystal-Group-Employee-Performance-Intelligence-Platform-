-- CrystalPulse Database Schema for Supabase PostgreSQL
-- Run this in your Supabase SQL Editor

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Employees Table
CREATE TABLE IF NOT EXISTS employees (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  employee_code VARCHAR(20) UNIQUE NOT NULL,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(180) UNIQUE NOT NULL,
  department VARCHAR(80) NOT NULL,
  designation VARCHAR(120) NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'employee' CHECK (role IN ('employee', 'manager')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Reviews Table (supports drafts and submitted reviews)
CREATE TABLE IF NOT EXISTS reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  manager_id UUID NOT NULL REFERENCES employees(id) ON DELETE RESTRICT,
  review_month DATE NOT NULL, -- First day of month (e.g., 2026-12-01)
  output_quality SMALLINT NOT NULL CHECK (output_quality BETWEEN 1 AND 5),
  attendance SMALLINT NOT NULL CHECK (attendance BETWEEN 1 AND 5),
  teamwork SMALLINT NOT NULL CHECK (teamwork BETWEEN 1 AND 5),
  overall_score NUMERIC(3, 2) GENERATED ALWAYS AS (
    ROUND((output_quality + attendance + teamwork)::NUMERIC / 3.0, 2)
  ) STORED,
  comment TEXT NOT NULL DEFAULT '',
  ai_summary TEXT,
  ai_strengths JSONB DEFAULT '[]'::jsonb,
  ai_improvements JSONB DEFAULT '[]'::jsonb,
  ai_goals JSONB DEFAULT '[]'::jsonb,
  status VARCHAR(20) NOT NULL DEFAULT 'submitted' CHECK (status IN ('draft', 'submitted')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Prevent duplicate submitted reviews for the same employee and month
CREATE UNIQUE INDEX IF NOT EXISTS unique_submitted_employee_review_month
  ON reviews(employee_id, review_month)
  WHERE status = 'submitted';

-- 3. Development Goals Table
CREATE TABLE IF NOT EXISTS development_goals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  manager_id UUID NOT NULL REFERENCES employees(id) ON DELETE RESTRICT,
  review_id UUID REFERENCES reviews(id) ON DELETE SET NULL,
  title VARCHAR(180) NOT NULL,
  description TEXT NOT NULL,
  dimension VARCHAR(40) NOT NULL CHECK (dimension IN ('Output Quality', 'Attendance', 'Teamwork')),
  target_month DATE NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'Not Started' CHECK (status IN ('Not Started', 'In Progress', 'Completed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Notifications Table
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  recipient_id UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  title VARCHAR(160) NOT NULL,
  message TEXT NOT NULL,
  type VARCHAR(40) NOT NULL DEFAULT 'review_submitted',
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Indexes
CREATE INDEX IF NOT EXISTS idx_employees_department ON employees(department);
CREATE INDEX IF NOT EXISTS idx_employees_role ON employees(role);
CREATE INDEX IF NOT EXISTS idx_reviews_employee_id ON reviews(employee_id);
CREATE INDEX IF NOT EXISTS idx_reviews_review_month ON reviews(review_month DESC);
CREATE INDEX IF NOT EXISTS idx_reviews_status ON reviews(status);
CREATE INDEX IF NOT EXISTS idx_goals_employee_id ON development_goals(employee_id);
CREATE INDEX IF NOT EXISTS idx_notifications_recipient ON notifications(recipient_id, is_read);

-- 6. Auto-update updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_reviews_updated_at ON reviews;
CREATE TRIGGER trigger_reviews_updated_at
  BEFORE UPDATE ON reviews
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS trigger_goals_updated_at ON development_goals;
CREATE TRIGGER trigger_goals_updated_at
  BEFORE UPDATE ON development_goals
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- 7. Row Level Security (RLS)
ALTER TABLE employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE development_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Employees can view own profile or managers view all"
  ON employees FOR SELECT
  USING (
    email = (auth.jwt() ->> 'email')
    OR EXISTS (SELECT 1 FROM employees e WHERE e.email = (auth.jwt() ->> 'email') AND e.role = 'manager')
  );

CREATE POLICY "Employees view own published reviews; managers view all"
  ON reviews FOR SELECT
  USING (
    (status = 'submitted' AND employee_id IN (SELECT id FROM employees WHERE email = (auth.jwt() ->> 'email')))
    OR EXISTS (SELECT 1 FROM employees e WHERE e.email = (auth.jwt() ->> 'email') AND e.role = 'manager')
  );

CREATE POLICY "Managers can insert and update reviews"
  ON reviews FOR ALL
  USING (EXISTS (SELECT 1 FROM employees e WHERE e.email = (auth.jwt() ->> 'email') AND e.role = 'manager'));

CREATE POLICY "Employees view own goals; managers view all"
  ON development_goals FOR SELECT
  USING (
    employee_id IN (SELECT id FROM employees WHERE email = (auth.jwt() ->> 'email'))
    OR EXISTS (SELECT 1 FROM employees e WHERE e.email = (auth.jwt() ->> 'email') AND e.role = 'manager')
  );

CREATE POLICY "Employees can update own goal status"
  ON development_goals FOR UPDATE
  USING (employee_id IN (SELECT id FROM employees WHERE email = (auth.jwt() ->> 'email')));

CREATE POLICY "Managers can manage goals"
  ON development_goals FOR ALL
  USING (EXISTS (SELECT 1 FROM employees e WHERE e.email = (auth.jwt() ->> 'email') AND e.role = 'manager'));

CREATE POLICY "Users view and update own notifications"
  ON notifications FOR ALL
  USING (recipient_id IN (SELECT id FROM employees WHERE email = (auth.jwt() ->> 'email')));
