-- Create read-only public view for n8n integration
CREATE OR REPLACE VIEW public.customers_public AS
SELECT 
  user_id,
  plan_tier,
  monthly_limit
FROM public.customers;

-- Grant SELECT permission to anon role (VITE_SUPABASE_PUBLISHABLE_KEY)
GRANT SELECT ON public.customers_public TO anon;
GRANT SELECT ON public.customers_public TO authenticated;