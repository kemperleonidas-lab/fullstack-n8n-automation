
-- Migration: 20251020194924
-- Create customers table
CREATE TABLE public.customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  company_name TEXT NOT NULL,
  plan_tier TEXT NOT NULL DEFAULT 'starter' CHECK (plan_tier IN ('starter', 'pro', 'enterprise')),
  webhook_secret TEXT NOT NULL DEFAULT gen_random_uuid()::TEXT,
  monthly_limit INTEGER NOT NULL DEFAULT 500,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id)
);

-- Create analyzed_leads table
CREATE TABLE public.analyzed_leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID REFERENCES public.customers(id) ON DELETE CASCADE NOT NULL,
  lead_email TEXT NOT NULL,
  lead_name TEXT,
  lead_company TEXT,
  lead_message TEXT,
  confidence_score INTEGER NOT NULL CHECK (confidence_score >= 0 AND confidence_score <= 100),
  is_likely_fake BOOLEAN NOT NULL DEFAULT false,
  detection_flags JSONB DEFAULT '{}'::jsonb,
  analyzed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analyzed_leads ENABLE ROW LEVEL SECURITY;

-- RLS Policies for customers
CREATE POLICY "Users can view their own customer record"
  ON public.customers FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own customer record"
  ON public.customers FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own customer record"
  ON public.customers FOR UPDATE
  USING (auth.uid() = user_id);

-- RLS Policies for analyzed_leads
CREATE POLICY "Users can view their own analyzed leads"
  ON public.analyzed_leads FOR SELECT
  USING (
    customer_id IN (
      SELECT id FROM public.customers WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert analyzed leads"
  ON public.analyzed_leads FOR INSERT
  WITH CHECK (
    customer_id IN (
      SELECT id FROM public.customers WHERE user_id = auth.uid()
    )
  );

-- Create function to initialize customer record on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.customers (user_id, company_name)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data->>'company_name', 'My Company')
  );
  RETURN new;
END;
$$;

-- Trigger to create customer record on user signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Create indexes for better performance
CREATE INDEX idx_analyzed_leads_customer_id ON public.analyzed_leads(customer_id);
CREATE INDEX idx_analyzed_leads_analyzed_at ON public.analyzed_leads(analyzed_at DESC);
CREATE INDEX idx_analyzed_leads_confidence_score ON public.analyzed_leads(confidence_score);
CREATE INDEX idx_customers_user_id ON public.customers(user_id);
