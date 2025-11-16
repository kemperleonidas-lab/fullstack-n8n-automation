-- Fix security definer issue by recreating view with security invoker enabled
DROP VIEW IF EXISTS public.customers_public;

CREATE VIEW public.customers_public WITH (security_invoker = on) AS
SELECT 
  user_id,
  plan_tier,
  monthly_limit,
  webhook_url,
  webhook_alerts_enabled
FROM public.customers;

-- Grant access to anon role to read from the view
GRANT SELECT ON public.customers_public TO anon;
GRANT SELECT ON public.customers_public TO authenticated;