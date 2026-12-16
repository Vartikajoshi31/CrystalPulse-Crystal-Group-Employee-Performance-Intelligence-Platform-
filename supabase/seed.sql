-- CrystalPulse Seed Data: 20 Crystal Group Employees + Multi-Month Reviews
-- Run after schema.sql in Supabase SQL Editor

-- Insert Manager (and 19 team members = 20 employees total)
INSERT INTO employees (id, employee_code, full_name, email, department, designation, role) VALUES
  ('10000000-0000-0000-0000-000000000001', 'CG-001', 'Vikram Mehta', 'manager@crystalgroup.com', 'Operations', 'Director of Operations', 'manager'),
  ('10000000-0000-0000-0000-000000000002', 'CG-002', 'Aarav Sharma', 'employee@crystalgroup.com', 'Engineering', 'Senior Full-Stack Engineer', 'employee'),
  ('10000000-0000-0000-0000-000000000003', 'CG-003', 'Priya Nair', 'priya.nair@crystalgroup.com', 'Engineering', 'Backend Systems Engineer', 'employee'),
  ('10000000-0000-0000-0000-000000000004', 'CG-004', 'Rohan Kapoor', 'rohan.kapoor@crystalgroup.com', 'Engineering', 'Frontend Architect', 'employee'),
  ('10000000-0000-0000-0000-000000000005', 'CG-005', 'Ananya Iyer', 'ananya.iyer@crystalgroup.com', 'Engineering', 'QA Automation Lead', 'employee'),
  ('10000000-0000-0000-0000-000000000006', 'CG-006', 'Kabir Malhotra', 'kabir.malhotra@crystalgroup.com', 'Engineering', 'DevOps Engineer', 'employee'),
  ('10000000-0000-0000-0000-000000000007', 'CG-007', 'Sneha Reddy', 'sneha.reddy@crystalgroup.com', 'Human Resources', 'People Operations Partner', 'employee'),
  ('10000000-0000-0000-0000-000000000008', 'CG-008', 'Devika Joshi', 'devika.joshi@crystalgroup.com', 'Human Resources', 'Talent Acquisition Specialist', 'employee'),
  ('10000000-0000-0000-0000-000000000009', 'CG-009', 'Siddharth Rao', 'siddharth.rao@crystalgroup.com', 'Finance', 'Financial Controller', 'employee'),
  ('10000000-0000-0000-0000-000000000010', 'CG-010', 'Meera Kulkarni', 'meera.kulkarni@crystalgroup.com', 'Finance', 'Senior FP&A Analyst', 'employee'),
  ('10000000-0000-0000-0000-000000000011', 'CG-011', 'Arjun Verma', 'arjun.verma@crystalgroup.com', 'Finance', 'Accounts & Compliance Lead', 'employee'),
  ('10000000-0000-0000-0000-000000000012', 'CG-012', 'Neha Gupta', 'neha.gupta@crystalgroup.com', 'Marketing', 'Brand Strategy Manager', 'employee'),
  ('10000000-0000-0000-0000-000000000013', 'CG-013', 'Karan Oberoi', 'karan.oberoi@crystalgroup.com', 'Marketing', 'Growth Marketing Specialist', 'employee'),
  ('10000000-0000-0000-0000-000000000014', 'CG-014', 'Ishita Banerjee', 'ishita.banerjee@crystalgroup.com', 'Marketing', 'Content & Communications Lead', 'employee'),
  ('10000000-0000-0000-0000-000000000015', 'CG-015', 'Rahul Deshmukh', 'rahul.deshmukh@crystalgroup.com', 'Operations', 'Cold Chain Logistics Manager', 'employee'),
  ('10000000-0000-0000-0000-000000000016', 'CG-016', 'Pooja Menon', 'pooja.menon@crystalgroup.com', 'Operations', 'Supply Chain Coordinator', 'employee'),
  ('10000000-0000-0000-0000-000000000017', 'CG-017', 'Nikhil Bhatia', 'nikhil.bhatia@crystalgroup.com', 'Operations', 'Fleet & Dispatch Supervisor', 'employee'),
  ('10000000-0000-0000-0000-000000000018', 'CG-018', 'Tanvi Saxena', 'tanvi.saxena@crystalgroup.com', 'Sales', 'Enterprise Account Executive', 'employee'),
  ('10000000-0000-0000-0000-000000000019', 'CG-019', 'Aditya Kulkarni', 'aditya.kulkarni@crystalgroup.com', 'Sales', 'Regional Sales Manager', 'employee'),
  ('10000000-0000-0000-0000-000000000020', 'CG-020', 'Riya Chatterjee', 'riya.chatterjee@crystalgroup.com', 'Sales', 'Client Success Partner', 'employee')
ON CONFLICT (employee_code) DO NOTHING;

-- Insert Sample Monthly Reviews (Sep 2026 - Dec 2026)
INSERT INTO reviews (employee_id, manager_id, review_month, output_quality, attendance, teamwork, comment, ai_summary, ai_strengths, ai_improvements, ai_goals) VALUES
  -- Aarav Sharma (employee@crystalgroup.com) - Improving trajectory
  ('10000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000001', '2026-09-01', 4, 3, 4,
   'Aarav delivered the cold-chain telemetry API ahead of schedule with clean test coverage. Morning standup attendance had two late arrivals.',
   'Strong technical delivery with minor punctuality gaps in morning syncs.',
   '["High code quality and API reliability", "Proactive collaboration with QA"]'::jsonb,
   '["Improve punctuality for 9:30 AM standups"]'::jsonb,
   '["Maintain 100% on-time standup attendance", "Document API rate-limiting patterns"]'::jsonb),

  ('10000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000001', '2026-10-01', 4, 4, 4,
   'Consistent sprint velocity and zero production regressions. Punctuality improved noticeably this month.',
   'Balanced, reliable month with improved attendance and steady engineering output.',
   '["Zero production regressions", "Consistent sprint velocity", "Improved standup punctuality"]'::jsonb,
   '["Share architectural decisions earlier in design reviews"]'::jsonb,
   '["Lead one cross-team architecture review", "Mentor junior backend engineer on caching"]'::jsonb),

  ('10000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000001', '2026-11-01', 5, 4, 5,
   'Led the database migration with zero downtime and mentored two teammates during the release crunch. Outstanding ownership.',
   'Exceptional technical leadership and cross-functional teamwork during a critical migration.',
   '["Zero-downtime database migration", "Active mentorship of teammates", "Clear release communication"]'::jsonb,
   '["Continue balancing deep-work blocks with team support"]'::jsonb,
   '["Finalize Q4 observability dashboard", "Present post-migration learnings to Engineering"]'::jsonb),

  -- Priya Nair
  ('10000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000001', '2026-11-01', 5, 5, 4,
   'Priya optimized our batch ingestion pipeline, cutting runtime by 40%. Always reliable and thorough.',
   'High-impact backend optimization with exemplary reliability.',
   '["40% pipeline performance gain", "100% attendance and reliability"]'::jsonb,
   '["Increase visibility of backend metrics in weekly demos"]'::jsonb,
   '["Automate pipeline alerting", "Pair with Frontend on latency budgets"]'::jsonb),

  ('10000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000001', '2026-12-01', 5, 5, 5,
   'Delivered the December compliance audit export flawlessly and supported Operations during peak dispatch.',
   'Outstanding all-around performance across quality, attendance, and teamwork.',
   '["Flawless compliance export delivery", "Cross-team support during peak load"]'::jsonb,
   '["None noted this cycle; sustain current pace"]'::jsonb,
   '["Lead Q1 data archival design", "Onboard new backend hire"]'::jsonb),

  -- Rohan Kapoor
  ('10000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000001', '2026-12-01', 4, 4, 4,
   'Shipped the new design system tokens cleanly. Good collaboration with product designers.',
   'Solid frontend execution and smooth design-engineering handoff.',
   '["Clean design system implementation", "Constructive design reviews"]'::jsonb,
   '["Reduce PR turnaround time on smaller UI fixes"]'::jsonb,
   '["Audit accessibility across core forms", "Document component usage guidelines"]'::jsonb),

  -- Ananya Iyer
  ('10000000-0000-0000-0000-000000000005', '10000000-0000-0000-0000-000000000001', '2026-11-01', 4, 5, 4,
   'Expanded end-to-end test coverage to 85% and caught two critical edge cases before release.',
   'Strong QA rigor and dependable attendance.',
   '["85% E2E coverage milestone", "Early detection of release blockers"]'::jsonb,
   '["Streamline flaky test triage in CI"]'::jsonb,
   '["Reduce CI test runtime by 20%", "Run bug-bash session for December release"]'::jsonb),

  -- Kabir Malhotra
  ('10000000-0000-0000-0000-000000000006', '10000000-0000-0000-0000-000000000001', '2026-12-01', 3, 3, 4,
   'Maintained staging environments well, though incident response documentation was delayed twice.',
   'Steady infrastructure support with room to improve documentation timeliness.',
   '["Reliable staging uptime", "Helpful during deployment windows"]'::jsonb,
   '["Complete incident post-mortems within 48 hours"]'::jsonb,
   '["Automate SSL cert renewal alerts", "Standardize runbook templates"]'::jsonb),

  -- Sneha Reddy
  ('10000000-0000-0000-0000-000000000007', '10000000-0000-0000-0000-000000000001', '2026-12-01', 5, 5, 5,
   'Executed the Q4 onboarding cohort seamlessly and received 98% positive feedback from new hires.',
   'Exemplary people operations execution and stakeholder care.',
   '["98% new-hire satisfaction", "Proactive policy communication"]'::jsonb,
   '["Delegate routine scheduling to free up strategic bandwidth"]'::jsonb,
   '["Launch Q1 manager enablement workshop", "Update onboarding checklist"]'::jsonb),

  -- Siddharth Rao
  ('10000000-0000-0000-0000-000000000009', '10000000-0000-0000-0000-000000000001', '2026-12-01', 4, 5, 4,
   'Closed monthly books two days ahead of schedule with zero audit discrepancies.',
   'Accurate, punctual financial close and strong compliance discipline.',
   '["Early monthly close", "Zero audit discrepancies"]'::jsonb,
   '["Provide earlier budget variance summaries to department heads"]'::jsonb,
   '["Automate variance report distribution", "Prepare Q1 forecast model"]'::jsonb),

  -- Karan Oberoi
  ('10000000-0000-0000-0000-000000000013', '10000000-0000-0000-0000-000000000001', '2026-11-01', 2, 3, 3,
   'Campaign launch slipped by four days due to incomplete creative briefs. Needs tighter timeline tracking.',
   'Below-expectation delivery timeliness on campaign execution.',
   '["Willingness to iterate on ad copy"]'::jsonb,
   '["Submit creative briefs 5 days before launch", "Improve milestone tracking"]'::jsonb,
   '["Use weekly campaign checklist", "Hit 100% on-time launch for December"]'::jsonb),

  ('10000000-0000-0000-0000-000000000013', '10000000-0000-0000-0000-000000000001', '2026-12-01', 4, 4, 4,
   'Strong turnaround in December: launched all three holiday campaigns on time with 18% better CTR.',
   'Significant rebound in execution discipline and campaign performance.',
   '["On-time December campaign launches", "18% CTR improvement"]'::jsonb,
   '["Continue documenting A/B test learnings"]'::jsonb,
   '["Build Q1 paid acquisition playbook", "Present December campaign retrospective"]'::jsonb),

  -- Rahul Deshmukh
  ('10000000-0000-0000-0000-000000000015', '10000000-0000-0000-0000-000000000001', '2026-12-01', 5, 4, 5,
   'Managed cold-chain fleet routing during peak winter demand with 99.4% on-time delivery.',
   'Outstanding operational leadership under peak seasonal volume.',
   '["99.4% on-time cold-chain delivery", "Strong coordination with dispatch"]'::jsonb,
   '["Cross-train backup coordinators for weekend shifts"]'::jsonb,
   '["Implement predictive route alerts", "Complete Q1 fleet maintenance audit"]'::jsonb),

  -- Tanvi Saxena
  ('10000000-0000-0000-0000-000000000018', '10000000-0000-0000-0000-000000000001', '2026-12-01', 4, 5, 4,
   'Closed two enterprise accounts and maintained accurate CRM hygiene throughout the month.',
   'Consistent enterprise sales execution and reliable CRM reporting.',
   '["Two enterprise deals closed", "Accurate CRM pipeline hygiene"]'::jsonb,
   '["Involve Solutions Engineering earlier in technical demos"]'::jsonb,
   '["Build Q1 enterprise target list", "Shadow senior renewal negotiation"]'::jsonb)
ON CONFLICT (employee_id, review_month) DO NOTHING;
