-- Add webhook columns to customers table
ALTER TABLE public.customers 
ADD COLUMN webhook_url TEXT,
ADD COLUMN webhook_alerts_enabled BOOLEAN DEFAULT false;

-- Drop and recreate customers_public view with new columns
DROP VIEW IF EXISTS public.customers_public;

CREATE VIEW public.customers_public AS
SELECT 
  user_id,
  plan_tier,
  monthly_limit,
  webhook_url,
  webhook_alerts_enabled
FROM public.customers;

-- Enable RLS on the view (if not already enabled)
ALTER VIEW public.customers_public SET (security_invoker = off);

-- Grant access to anon role to read from the view
GRANT SELECT ON public.customers_public TO anon;
GRANT SELECT ON public.customers_public TO authenticated;