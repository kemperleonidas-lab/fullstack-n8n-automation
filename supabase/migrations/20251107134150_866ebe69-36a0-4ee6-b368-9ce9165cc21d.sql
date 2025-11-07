-- Drop existing analyzed_leads table and recreate with new schema
DROP TABLE IF EXISTS public.analyzed_leads CASCADE;

-- Create analyzed_leads table matching CSV schema
CREATE TABLE public.analyzed_leads (
  id UUID PRIMARY KEY,
  lead_email TEXT NOT NULL,
  lead_name TEXT,
  lead_company TEXT,
  lead_message TEXT,
  confidence_score INTEGER,
  is_likely_fake BOOLEAN DEFAULT false,
  detection_flags TEXT,
  analyzed_at TIMESTAMP WITHOUT TIME ZONE,
  lead_surname TEXT,
  lead_domain TEXT,
  verdict TEXT,
  action TEXT,
  color TEXT,
  lead_tier TEXT,
  lead_priority TEXT,
  flags JSONB DEFAULT '[]'::jsonb,
  flag_count INTEGER DEFAULT 0,
  verdict_explanation TEXT,
  detailed_explanation TEXT,
  email_score INTEGER,
  domain_age_score INTEGER,
  ai_detection_score INTEGER,
  business_verification_score INTEGER,
  domain_age_days INTEGER,
  domain_age_years NUMERIC,
  is_ai_generated BOOLEAN DEFAULT false,
  ai_confidence INTEGER,
  is_personal_email BOOLEAN DEFAULT false,
  breakdown TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  user_id UUID NOT NULL
);

-- Enable Row Level Security
ALTER TABLE public.analyzed_leads ENABLE ROW LEVEL SECURITY;

-- Create RLS policy for users to view their own leads
CREATE POLICY "Users can view their own analyzed leads"
ON public.analyzed_leads
FOR SELECT
USING (auth.uid() = user_id);

-- Create RLS policy for users to insert their own leads
CREATE POLICY "Users can insert their own analyzed leads"
ON public.analyzed_leads
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Create index on user_id for faster queries
CREATE INDEX idx_analyzed_leads_user_id ON public.analyzed_leads(user_id);

-- Create index on created_at for sorting
CREATE INDEX idx_analyzed_leads_created_at ON public.analyzed_leads(created_at DESC);