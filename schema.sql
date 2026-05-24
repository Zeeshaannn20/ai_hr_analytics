-- Run this SQL in the Supabase SQL Editor (Dashboard > SQL Editor > New Query)
-- Or execute via: supabase db execute

-- Job Descriptions
CREATE TABLE IF NOT EXISTS job_descriptions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT,
  description TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Candidates
CREATE TABLE IF NOT EXISTS candidates (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT,
  email TEXT,
  resume_text TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Analysis Results
CREATE TABLE IF NOT EXISTS analyses (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  candidate_id UUID REFERENCES candidates(id) ON DELETE CASCADE,
  jd_id UUID REFERENCES job_descriptions(id) ON DELETE CASCADE,
  match_score NUMERIC NOT NULL,
  decision TEXT NOT NULL,
  reason TEXT,
  ai_feedback TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable Row Level Security (optional, can be configured later)
ALTER TABLE job_descriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE candidates ENABLE ROW LEVEL SECURITY;
ALTER TABLE analyses ENABLE ROW LEVEL SECURITY;

-- Allow public read/write for now (tighten in production)
CREATE POLICY "Allow all on job_descriptions" ON job_descriptions FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on candidates" ON candidates FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on analyses" ON analyses FOR ALL USING (true) WITH CHECK (true);

-- ==========================================
-- PHASE 2 SCHEMA UPDATES
-- Run these to update existing tables
-- ==========================================

-- Add status tracking to analyses
ALTER TABLE analyses ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'pending';
-- Values: 'pending', 'shortlisted', 'rejected', 'interview'

-- Add interview stage tracking
ALTER TABLE analyses ADD COLUMN IF NOT EXISTS interview_stage TEXT;
-- Values: NULL, 'technical', 'hr', 'final', 'offered'

-- Add rejection reason
ALTER TABLE analyses ADD COLUMN IF NOT EXISTS rejection_reason TEXT;

-- Job postings get a unique shareable slug
ALTER TABLE job_descriptions ADD COLUMN IF NOT EXISTS slug TEXT UNIQUE;
ALTER TABLE job_descriptions ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'active';

-- ==========================================
-- PHASE 3 SCHEMA UPDATES: Candidate Auth
-- ==========================================

-- Link candidates to authenticated users
ALTER TABLE candidates ADD COLUMN IF NOT EXISTS auth_id UUID REFERENCES auth.users(id);

-- Enforce one profile per auth user (optional, but good practice if 1 user = 1 profile)
ALTER TABLE candidates ADD CONSTRAINT unique_auth_id UNIQUE (auth_id);

-- ==========================================
-- PHASE 4 SCHEMA UPDATES: Elite AI Engine
-- ==========================================
ALTER TABLE analyses ADD COLUMN IF NOT EXISTS elite_evaluation JSONB;
